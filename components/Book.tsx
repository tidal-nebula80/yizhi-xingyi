"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { useFrame, useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import type { Line2 } from "three-stdlib";
import { H, L, dirOf, floorApex, focusAngle, focusOf, normalOf, pageAngles, roomOpenness, smooth } from "@/lib/fold";
import { makePaperMaterial, INK } from "@/lib/paperMaterial";
import { ROOMS as originalRooms } from "@/lib/rooms";
import { book } from "@/lib/store";
import { advanceSpring } from "@/lib/spring";
import { roomTextures, type BookTextures } from "@/lib/textures";

import { bake } from "@/lib/sketch";
import { furnitureIds, wallPapers, type PaperOffsets } from "@/lib/dateRooms";
import { pairOffsets } from "@/lib/album";
import { paperRaycast, readPaperOffsets, usePaperDrag } from "@/lib/usePaperDrag";

import EditionPaper from "./EditionPaper";
import { type Edition, type DatePage } from "@/lib/dateEditions";
import { editionRoom } from "@/lib/editionRooms";

const PAGE_GAP = 0.014; // thickness between pages when the book is shut
const INK_HEX = `#${INK.getHexString()}`;

/** Hand-wobbled closed outline in a page's local XY plane. */
function wobbleRect(seed: number): THREE.Vector3[] {
  const corners = [
    [0, 0],
    [L, 0],
    [L, H],
    [0, H],
    [0, 0],
  ];
  const out: THREE.Vector3[] = [];
  for (let s = 0; s < 4; s++) {
    const [x1, y1] = corners[s];
    const [x2, y2] = corners[s + 1];
    const nx = -(y2 - y1);
    const ny = x2 - x1;
    for (let j = 0; j < 16; j++) {
      const t = j / 16;
      const o = 0.004 * (Math.sin(seed * 3.1 + (s * 16 + j) * 0.7) * 0.6 + Math.sin(seed * 1.7 + (s * 16 + j) * 1.9) * 0.4);
      out.push(new THREE.Vector3(x1 + (x2 - x1) * t + nx * o, y1 + (y2 - y1) * t + ny * o, 0));
    }
  }
  out.push(out[0].clone());
  return out;
}

const EDGE_STEPS = 12;
/** Writes a wobbly segment a→b into arr at offset (EDGE_STEPS+1 points). */
function writeEdge(arr: Float32Array, offset: number, a: number[], b: number[], seed: number) {
  const dx = b[0] - a[0];
  const dz = b[2] - a[2];
  const len = Math.hypot(dx, dz) || 1;
  const px = -dz / len;
  const pz = dx / len;
  for (let j = 0; j <= EDGE_STEPS; j++) {
    const t = j / EDGE_STEPS;
    const o = 0.005 * (Math.sin(seed + j * 0.9) * 0.6 + Math.sin(seed * 2.3 + j * 2.1) * 0.4);
    const i = (offset + j) * 3;
    arr[i] = a[0] + (b[0] - a[0]) * t + px * o;
    arr[i + 1] = a[1] + (b[1] - a[1]) * t + 0.002;
    arr[i + 2] = a[2] + (b[2] - a[2]) * t + pz * o;
  }
}

type Rect = [number, number, number, number];
type Hot = { spot: string; pos: [number, number, number]; w: number; h: number };

function LanternGlow({ size }: { size: number }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 96;
    const ctx = canvas.getContext("2d")!;
    const wash = ctx.createRadialGradient(48,48,0,48,48,48);
    wash.addColorStop(0, "#ffefbedd");
    wash.addColorStop(.4, "#ffe6a894");
    wash.addColorStop(1, "#ffdc8800");
    ctx.fillStyle = wash;
    ctx.fillRect(0,0,96,96);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return <mesh position={[0,0,.003]} raycast={() => {}}>
    <planeGeometry args={[size * 3.4,size * 3.4]}/>
    <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false}/>
  </mesh>;
}

/** A locally stored photo pinned over the original drawing, moving with its page. */
function RoomPhoto({ blob, hot, room, reversed }: { blob: Blob; hot: Hot; room: number; reversed: boolean }) {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);
  const mesh = useRef<THREE.Mesh>(null);
  useEffect(() => {
    let alive = true;
    let result: THREE.CanvasTexture | undefined;
    void createImageBitmap(blob).then(bitmap => {
      if (!alive) { bitmap.close(); return; }
      const canvas = document.createElement("canvas");
      canvas.width = 512; canvas.height = 600;
      const c = canvas.getContext("2d");
      if (!c) { bitmap.close(); return; }
      c.fillStyle = "#fffdf5"; c.fillRect(0, 0, 512, 600);
      const scale = Math.min(464 / bitmap.width, 464 / bitmap.height);
      const w = bitmap.width * scale; const h = bitmap.height * scale;
      c.fillStyle = "#eee6db"; c.fillRect(24, 24, 464, 464);
      c.drawImage(bitmap, 24 + (464 - w) / 2, 24 + (464 - h) / 2, w, h);
      bitmap.close();
      c.strokeStyle = "#2b1fd6"; c.lineWidth = 4; c.strokeRect(4, 4, 504, 592);
      c.font = "40px Caveat, cursive"; c.fillStyle = "#2b1fd6"; c.textAlign = "center"; c.fillText("a moment of us", 256, 554);
      result = new THREE.CanvasTexture(canvas); result.colorSpace = THREE.SRGBColorSpace;
      setTexture(result);
    }).catch(() => { /* A damaged thumbnail must not interrupt the 3D book. */ });
    return () => { alive = false; result?.dispose(); };
  }, [blob]);
  useFrame(() => {
    if (mesh.current) mesh.current.visible = book.open > 0.97 && focusOf(room, book.f) > 0.85;
  });
  return texture && <mesh ref={mesh} position={[0, 0, reversed ? -0.002 : 0.002]} rotation={[0, reversed ? Math.PI : 0, -0.045]}>
    <planeGeometry args={[hot.w * 0.78, hot.h * 0.8]} />
    <meshBasicMaterial map={texture} toneMapped={false} polygonOffset polygonOffsetFactor={-3} polygonOffsetUnits={-3} />
  </mesh>;
}

/**
 * An invisible, clickable patch over something drawn in a room (the mirror, the diary...).
 * It breathes faintly while its room is in front so it can be found, and tints on hover.
 */
function Hotspot({ hot, room, onPick, photo, reversed = false, offsets, onPaperDown }: { offsets?: PaperOffsets; onPaperDown?: (e: ThreeEvent<PointerEvent>) => void; hot: Hot; room: number; onPick: (spot: string) => void; photo?: Blob; reversed?: boolean }) {
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: INK,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
    [],
  );
  const patch = useRef<THREE.Mesh>(null);
  const [lit, setLit] = useState(false);
  const hover = useRef(false);
  useEffect(() => () => mat.dispose(), [mat]);
  const live = () => book.open > 0.97 && focusOf(room, book.f) > 0.97 && !book.dragging;
  useFrame(({ clock }) => {
    const delta = offsets?.[hot.spot];
    if (patch.current && delta) patch.current.position.set(hot.pos[0]+delta[0]*L, hot.pos[1]-delta[1]*H, hot.pos[2]);
    const on = live();
    const want = !on ? 0 : hover.current ? 0.16 : book.reducedMotion ? 0.04 : 0.035 + 0.035 * Math.sin(clock.elapsedTime * 2.2);
    mat.opacity += (want - mat.opacity) * 0.15;
  });
  const setHover = (v: boolean) => {
    hover.current = v && live();
    document.body.style.cursor = hover.current ? "pointer" : "";
  };
  return (
    <mesh
      ref={patch}
      onPointerDown={onPaperDown}
      position={hot.pos}
      material={mat}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHover(true);
      }}
      onPointerOut={() => setHover(false)}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (!live() || e.delta > 6) return;
        setHover(false);
        if (hot.spot === "lantern") { setLit(value => !value); return; }
        const w = new THREE.Vector3();
        e.object.getWorldPosition(w);
        book.zoomAt = [w.x, w.y, w.z];
        onPick(hot.spot);
      }}
    >
      <planeGeometry args={[hot.w, hot.h]} />
      {hot.spot === "lantern" && lit && <LanternGlow size={hot.w} />}
      {hot.spot !== "lantern" && photo && <RoomPhoto blob={photo} hot={hot} room={room} reversed={reversed} />}
    </mesh>
  );
}

const marksOf = (t: THREE.Texture): Record<string, Rect> => (t.userData.marks as Record<string, Rect>) ?? {};

export default function Book({ tex:baseTex, onSpot, covers = {}, datePages, onCommit, photos,onNote }: { datePages:DatePage[]; onNote:()=>void; photos:Record<string,Blob|undefined>; onCommit:(p:DatePage,reveal:boolean)=>void; tex: BookTextures; onSpot: (room: number, spot: string) => void; covers?: Record<string, Blob | undefined> }) {
  const { camera, size } = useThree();

  const sequence=datePages.map(p=>p.kind).join(",");
  const extra=useMemo(()=>{
    const kinds=sequence?sequence.split(",") as Edition[]:[];
    const cache=new Map<Edition,ReturnType<typeof roomTextures>>();
    const rooms=kinds.map(editionRoom);
    const textures=kinds.map((kind,i)=>{
      if(!cache.has(kind))cache.set(kind,roomTextures(rooms[i],i+originalRooms.length,baseTex.font,true));
      return cache.get(kind)!;
    });
    return {rooms,textures,cache};
  },[baseTex,sequence]);
  useEffect(()=>()=>{extra.cache.forEach(r=>[r.left,r.right,r.floor,...r.popups].forEach(t=>t.dispose()));},[extra]);
  const ROOMS=useMemo(()=>[...originalRooms,...extra.rooms],[extra]);
  const tex=useMemo(()=>({...baseTex,rooms:[...baseTex.rooms,...extra.textures]}),[baseTex,extra]);
  const N=ROOMS.length;
  const logicalOf=(p:number)=>N-1-p;
  // ---- static pieces ------------------------------------------------------
  const pageGeo = useMemo(() => {
    const front = new THREE.PlaneGeometry(L, H).translate(L / 2, H / 2, 0);
    // back face: rotated so the spine sits at u = 1 (no mirrored drawings)
    const back = new THREE.PlaneGeometry(L, H).rotateY(Math.PI).translate(L / 2, H / 2, 0);
    return { front, back };
  }, []);

  // Page k front = right wall of physical room k (or the front cover for k = N).
  // Page k back  = left wall of physical room k-1 (or the back cover for k = 0).
  const pageMats = useMemo(
    () =>
      Array.from({ length: N + 1 }, (_, k) => ({
        front: makePaperMaterial(k === N ? tex.front : tex.rooms[logicalOf(k)].right, { seed: k * 2, flat: k === N }),
        back: makePaperMaterial(k === 0 ? tex.back : tex.rooms[logicalOf(k - 1)].left, { seed: k * 2 + 1, flat: k === 0 }),
      })),
    [tex],
  );

  const offsets = useMemo(readPaperOffsets, []);
  const dirtyWalls = useMemo(() => new Set<number>(), []);
  const movedWalls = useMemo(() => new Map<number, THREE.Texture>(), [tex]);
  useEffect(()=>{
    if(!document.querySelector("[data-pair-room]"))return;
    let active=true;
    const refresh=()=>void pairOffsets().then(value=>{
      if(!active)return;
      const changedWall=Object.keys(wallPapers).some(k=>String(value[k])!==String(offsets[k]));
      for(const key of Object.keys(offsets))delete offsets[key];
      Object.assign(offsets,value);
      if(changedWall)for(const kind of ["cinema","walk"])dirtyWalls.add(N-1-ROOMS.findIndex(r=>r.name===kind));
    });
    refresh();window.addEventListener("pair-refresh",refresh);
    return ()=>{active=false;window.removeEventListener("pair-refresh",refresh);};
  },[offsets,dirtyWalls,N]);
  const beginPaperDrag = usePaperDrag(offsets, p => dirtyWalls.add(p));
  useEffect(() => {
    if (offsets.ticket8 || offsets.ticket9) dirtyWalls.add(N-1-ROOMS.findIndex(r => r.name === "cinema"));
    if (offsets.streetSign) dirtyWalls.add(N-1-ROOMS.findIndex(r => r.name === "walk"));
    return () => { movedWalls.forEach(texture => texture.dispose()); };
  }, [offsets, dirtyWalls, movedWalls]);
  const floors = useMemo(
    () =>
      Array.from({ length: N }, (_, p) => {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(18), 3));
        geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]), 2));
        const mat = makePaperMaterial(tex.rooms[logicalOf(p)].floor, { side: THREE.DoubleSide, seed: 40 + p });
        return { geo, mat };
      }),
    [tex],
  );

  const popups = useMemo(
    () =>
      Array.from({ length: N }, (_, p) => {
        const li = logicalOf(p);
        return ROOMS[li].popups.map((spec, j) => ({
          spec,
          id: furnitureIds[ROOMS[li].name]?.[j],
          raycast: furnitureIds[ROOMS[li].name] ? paperRaycast(tex.rooms[li].popups[j]) : undefined,
          geo: new THREE.PlaneGeometry(spec.size, spec.size).translate(0, spec.size / 2, 0),
          mat: makePaperMaterial(tex.rooms[li].popups[j], { side: THREE.DoubleSide, blankBack: true, seed: 60 + p * 4 + j, flat: 0.85, transparent: true }),
        }));
      }),
    [tex],
  );

  // Clickable spots: on the right wall (page p front), the left wall (page p+1 back) and pop-up cards.
  const hots = useMemo(() => {
    const front: { room: number; hot: Hot }[][] = Array.from({ length: N + 1 }, () => []);
    const back: { room: number; hot: Hot }[][] = Array.from({ length: N + 1 }, () => []);
    const cards: Hot[][][] = Array.from({ length: N }, () => []);
    for (let p = 0; p < N; p++) {
      const r = tex.rooms[logicalOf(p)];
      for (const [spot, [x0, y0, x1, y1]] of Object.entries(marksOf(r.right)))
        front[p].push({ room: p, hot: { spot, pos: [((x0 + x1) / 2) * L, H * (1 - (y0 + y1) / 2), 0.004], w: (x1 - x0) * L, h: (y1 - y0) * H } });
      for (const [spot, [x0, y0, x1, y1]] of Object.entries(marksOf(r.left)))
        back[p + 1].push({ room: p, hot: { spot, pos: [L * (1 - (x0 + x1) / 2), H * (1 - (y0 + y1) / 2), -0.004], w: (x1 - x0) * L, h: (y1 - y0) * H } });
      cards[p] = r.popups.map((pt, j) => {
        const size = ROOMS[logicalOf(p)].popups[j].size;
        return Object.entries(marksOf(pt)).map(([spot, [x0, y0, x1, y1]]) => ({
          spot,
          pos: [((x0 + x1) / 2 - 0.5) * size, (1 - (y0 + y1) / 2) * size, 0.006] as [number, number, number],
          w: (x1 - x0) * size,
          h: (y1 - y0) * size,
        }));
      });
    }
    return { front, back, cards };
  }, [tex]);
  const pick = (p: number) => (spot: string) => onSpot(logicalOf(p), spot);

  useEffect(() => () => {
    pageGeo.front.dispose(); pageGeo.back.dispose();
  }, [pageGeo]);
  useEffect(() => () => {
    pageMats.forEach(materials => { materials.front.dispose(); materials.back.dispose(); });
    floors.forEach(floor => { floor.geo.dispose(); floor.mat.dispose(); });
    popups.flat().forEach(popup => { popup.geo.dispose(); popup.mat.dispose(); });
  }, [pageMats, floors, popups]);

  const outlines = useMemo(() => Array.from({ length: N + 1 }, (_, k) => wobbleRect(k + 1)), []);
  const floorLinePts = useMemo(() => Array.from({ length: N }, () => Array.from({ length: (EDGE_STEPS + 1) * 3 }, () => new THREE.Vector3())), []);
  const edgeBuf = useMemo(() => new Float32Array((EDGE_STEPS + 1) * 3 * 3), []);

  // ---- refs ---------------------------------------------------------------
  const pageRefs = useRef<(THREE.Group | null)[]>([]);
  const floorLineRefs = useRef<(Line2 | null)[]>([]);
  const outlineRefs = useRef<(Line2 | null)[]>([]);
  const popRefs = useRef<{ outer: THREE.Group | null; hinge: THREE.Group | null }[][]>(Array.from({ length: N }, () => []));
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, dtRaw) => {
    for (const p of dirtyWalls) {
      const li = logicalOf(p);
      const next = bake(1024, 101 + li*10, tex.font, true, s => ROOMS[li].right(s, offsets));
      movedWalls.get(p)?.dispose();
      movedWalls.set(p, next);
      pageMats[p].front.uniforms.uTex.value = next;
    }
    dirtyWalls.clear();
    const dt = Math.min(dtRaw, 1 / 20);
    if (book.reducedMotion) {
      if (!book.dragging) book.f = book.target;
      book.open = book.openTarget;
      book.zoom = book.zoomTarget;
      book.velocity = book.openVelocity = book.zoomVelocity = 0;
    } else {
      if (!book.dragging) {
        const page = advanceSpring(book.f, book.velocity, book.target, dt);
        book.f = Math.max(-0.12, Math.min(N - 1 + 0.12, page.position)); book.velocity = page.velocity;
      }
      const cover = advanceSpring(book.open, book.openVelocity, book.openTarget, dt, 19);
      book.open = Math.max(0, Math.min(1, cover.position)); book.openVelocity = cover.velocity;
      const zoom = advanceSpring(book.zoom, book.zoomVelocity, book.zoomTarget, dt, 18);
      book.zoom = Math.max(0, Math.min(1, zoom.position)); book.zoomVelocity = zoom.velocity;
    }

    const f = book.f;
    const e = smooth(book.open);
    const phi = pageAngles(f, book.open,N);

    // pages
    for (let k = 0; k <= N; k++) {
      const g = pageRefs.current[k];
      if (!g) continue;
      const n = normalOf(phi[k]);
      const off = (k - N / 2) * PAGE_GAP * (1 - e);
      g.rotation.y = -phi[k];
      g.position.set(n[0] * off, 0, n[2] * off);
      const m = pageMats[k];
      const rf = k === N ? 1 : focusOf(k, f) * e;
      const rb = k === 0 ? 1 : focusOf(k - 1, f) * e;
      m.front.uniforms.uReveal.value = rf;
      m.back.uniforms.uReveal.value = rb;
      m.front.uniforms.uInkAmt.value = k === N ? 1 : 0.55 + 0.45 * rf;
      m.back.uniforms.uInkAmt.value = k === 0 ? 1 : 0.55 + 0.45 * rb;
    }

    // floors + pop-ups
    for (let p = 0; p < N; p++) {
      const a = phi[p];
      const b = phi[p + 1];
      const A = dirOf(a).map((v) => v * L);
      const B = dirOf(b).map((v) => v * L);
      const P = floorApex(a, b);
      const O = [0, 0, 0];
      const pos = floors[p].geo.attributes.position as THREE.BufferAttribute;
      const arr = pos.array as Float32Array;
      [O, A, P, O, P, B].forEach((v, i) => {
        arr[i * 3] = v[0];
        arr[i * 3 + 1] = v[1] + 0.0005;
        arr[i * 3 + 2] = v[2];
      });
      pos.needsUpdate = true;
      floors[p].geo.computeVertexNormals();
      floors[p].geo.computeBoundingSphere();
      const fr = focusOf(p, f) * e;
      floors[p].mat.uniforms.uReveal.value = fr;
      floors[p].mat.uniforms.uInkAmt.value = 0.5 + 0.5 * fr;

      const line = floorLineRefs.current[p];
      if (line) {
        writeEdge(edgeBuf, 0, A, P, p * 3 + 1);
        writeEdge(edgeBuf, EDGE_STEPS + 1, P, B, p * 3 + 2);
        writeEdge(edgeBuf, (EDGE_STEPS + 1) * 2, O, P, p * 3 + 3);
        line.geometry.setPositions(edgeBuf);
        line.material.opacity = smooth((book.open - 0.05) / 0.25);
        line.visible = line.material.opacity > 0.01;
      }

      const open = roomOpenness(phi, p);
      // Pop-ups are drawn for the fully open room seen head-on, so they only appear once the
      // room has settled at a right angle and fade out as soon as it starts to fold.
      const rise = smooth((open - 0.965) / 0.035) * smooth((book.open - 0.96) / 0.04);
      const mid = (a + b) / 2;
      const dA = dirOf(a);
      const dB = dirOf(b);
      popups[p].forEach((pu, j) => {
        const r = popRefs.current[p][j];
        if (!r?.outer || !r.hinge) return;
        const vis = smooth((rise - j * 0.3) / (1 - j * 0.3 + 1e-3));
        r.outer.visible = vis > 0.01;
        const shift = offsets[pu.id] ?? (pu.id === "scarf" ? offsets.bench : undefined);
        const s = pu.spec.at[0] + (shift?.[0] ?? 0);
        const t = pu.spec.at[1] + (shift?.[1] ?? 0);
        r.outer.position.set((dA[0] * s + dB[0] * t) * L, 0.001, (dA[2] * s + dB[2] * t) * L);
        r.outer.rotation.y = Math.PI / 2 - mid;
        // fade in one layer after another with a small lift
        r.hinge.scale.y = 0.9 + 0.1 * vis;
        pu.mat.uniforms.uOpacity.value = vis;
        pu.mat.uniforms.uReveal.value = fr;
      });
    }

    // camera: front view of the cover when shut, looking into the focused room when open
    const gF = focusAngle(phi, f);
    const yaw = Math.PI / 2 + (gF - Math.PI / 2) * e;
    const pitch = THREE.MathUtils.degToRad(8 + 24 * e);
    const dF = dirOf(gF);
    target.set(L / 2 + (dF[0] * 0.45 - L / 2) * e, H / 2 + (0.5 - H / 2) * e, dF[2] * 0.45 * e);
    // moving in on a journal spot
    const zm = smooth(book.zoom);
    target.x += (book.zoomAt[0] - target.x) * zm;
    target.y += (book.zoomAt[1] - target.y) * zm;
    target.z += (book.zoomAt[2] - target.z) * zm;
    camera.position.set(target.x + Math.cos(yaw) * Math.cos(pitch) * 10, target.y + Math.sin(pitch) * 10, target.z + Math.sin(yaw) * Math.cos(pitch) * 10);
    camera.lookAt(target);
    // tall enough for the folded page stacks, which rise well above the open room
    const viewH = 1.55 + 0.7 * e;
    const narrow = size.width < 640;
    const viewW = (narrow ? 1.25 : 1.65) + (narrow ? 0.72 : 1.0) * e;
    const ortho = camera as THREE.OrthographicCamera;
    ortho.zoom = Math.min(size.height / viewH, size.width / viewW) * (1 + 2.6 * zm);
    ortho.updateProjectionMatrix();
  });

  return (
    <group>
      {pageMats.map((m, k) => (
        <group key={k} ref={(el) => void (pageRefs.current[k] = el)}>
          <mesh geometry={pageGeo.front} material={m.front} />
          <mesh geometry={pageGeo.back} material={m.back} />
          {hots.front[k].map(({ room, hot }) => (
            <Hotspot key={`f${hot.spot}`} hot={hot} room={room} offsets={offsets}
              onPaperDown={wallPapers[hot.spot] ? e => beginPaperDrag(e, room, hot.spot) : undefined}
              onPick={pick(room)} photo={hot.spot === "ticket9" ? undefined : covers[ROOMS[logicalOf(room)].name]} />
          ))}
          {hots.back[k].map(({ room, hot }) => (
            <Hotspot key={`b${hot.spot}`} hot={hot} room={room} onPick={pick(room)} photo={covers[ROOMS[logicalOf(room)].name]} reversed />
          ))}
          <Line
            ref={(el) => void (outlineRefs.current[k] = el as unknown as Line2 | null)}
            points={outlines[k]}
            color={k<N && logicalOf(k)>=originalRooms.length?"#807267":INK_HEX}
            lineWidth={k<N && logicalOf(k)>=originalRooms.length?1.1:1.7}
            transparent
          />
        </group>
      ))}
      {floors.map((fl, p) => (
        <group key={p}>
          <mesh geometry={fl.geo} material={fl.mat} />
          <Line
            ref={(el) => void (floorLineRefs.current[p] = el as unknown as Line2 | null)}
            points={floorLinePts[p]}
            transparent
            color={logicalOf(p)>=originalRooms.length?"#807267":INK_HEX}
            lineWidth={logicalOf(p)>=originalRooms.length?1.05:1.5}
          />
        </group>
      ))}
      {popups.map((list, p) =>
        list.map((pu, j) => (
          <group
            key={`${p}-${j}`}
            onPointerDown={pu.id ? e => beginPaperDrag(e, p, pu.id) : undefined}
            ref={(el) => {
              popRefs.current[p][j] = { ...(popRefs.current[p][j] ?? { hinge: null }), outer: el };
            }}
          >
            <group
              ref={(el) => {
                popRefs.current[p][j] = { ...(popRefs.current[p][j] ?? { outer: null }), hinge: el };
              }}
            >
              {datePages[logicalOf(p)-originalRooms.length] ? <EditionPaper page={datePages[logicalOf(p)-originalRooms.length]} room={p} onNote={onNote} onSky={t=>{
                for(const mat of [pageMats[p].front,pageMats[p+1].back,floors[p].mat])
                  mat.uniforms.uPaper.value.setRGB(.985-.25*t,.979-.31*t,.958-.06*t);
              }} photo={photos[datePages[logicalOf(p)-originalRooms.length].photoId ?? ""] ?? datePages[logicalOf(p)-originalRooms.length].photos?.[0]?.blob} onCommit={onCommit}/> : <mesh geometry={pu.geo} material={pu.mat} {...(pu.raycast ? {raycast: pu.raycast} : {})} />}
              {hots.cards[p][j]?.map((hot) => <Hotspot key={hot.spot} hot={hot} room={p} onPick={pick(p)} photo={covers[ROOMS[logicalOf(p)].name]} />)}
            </group>
          </group>
        )),
      )}
    </group>
  );
}
