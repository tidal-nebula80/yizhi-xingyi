import { useEffect, useRef } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { book } from "./store";
import { focusOf } from "./fold";
import { wallPapers, type PaperOffsets } from "./dateRooms";
import { editPairOffsets } from "./album";
import { houseStorageKey } from "./house-storage";

export const paperPointerStarts = new WeakSet<PointerEvent>();
const key = () => houseStorageKey("unfold.date-paper-positions.v1");
const zero: [number, number] = [0, 0];
const anchors: Record<string, [number, number]> = {
  seat8: [.54,.31], seat9: [.54,.62], corn: [.40,.473],
  tree: [.16,.20], bench: [.60,.34], scarf: [.65,.40], lamp: [.83,.61],
};
export function readPaperOffsets(): PaperOffsets {
  try {
    const entries = Object.entries(JSON.parse(localStorage.getItem(key()) || "{}"));
    return Object.fromEntries(entries.filter(([id, v]) => (id in anchors || id in wallPapers) &&
      Array.isArray(v) && v.length === 2 && v.every(n => Number.isFinite(n) && Math.abs(n) < 1))) as PaperOffsets;
  } catch { return {}; }
}

// Only printed pixels catch a finger. Empty corners of the square card remain available for page turns.
export function paperRaycast(texture: THREE.Texture): THREE.Mesh["raycast"] {
  return function (this: THREE.Mesh, ray, intersections) {
    for (let obj: THREE.Object3D | null = this; obj; obj = obj.parent) if (!obj.visible) return;
    const hits: THREE.Intersection[] = [];
    THREE.Mesh.prototype.raycast.call(this, ray, hits);
    const { data, width, height } = texture.image as {data: Uint8Array; width: number; height: number};
    for (const hit of hits) {
      if (!hit.uv) continue;
      const x = Math.min(width - 1, Math.floor(hit.uv.x * width));
      const y = Math.min(height - 1, Math.floor(hit.uv.y * height));
      if (data[4 * (y * width + x) + 3] >= 128) intersections.push(hit);
    }
  };
}

export function usePaperDrag(offsets: PaperOffsets, updateWall: (physicalRoom: number) => void) {
  const cleanup = useRef<(() => void) | null>(null);
  useEffect(() => () => cleanup.current?.(), [offsets]);
  return (event: ThreeEvent<PointerEvent>, room: number, id: string) => {
    const native = event.nativeEvent;
    if (!native.isPrimary || native.button !== 0 || book.open < .99 ||
      book.zoomTarget || focusOf(room, book.f) < .995 || cleanup.current) return;
    event.stopPropagation();
    paperPointerStarts.add(native);
    const canvas = native.target as HTMLElement;
    canvas.setPointerCapture(native.pointerId);
    const start = offsets[id] ?? zero;
    const bench = offsets.bench ?? zero;
    const scarf = offsets.scarf ?? bench;
    const attached = scarf[0] === bench[0] && scarf[1] === bench[1];
    const from = id === "scarf" ? scarf : start;
    const zoom = (event.camera as THREE.OrthographicCamera).zoom;
    const pitch = 32 * Math.PI / 180;
    const wall = wallPapers[id];
    let moved = false;
    const move = (e: PointerEvent) => {
      if (e.pointerId !== native.pointerId) return;
      const dx = e.clientX - native.clientX, dy = e.clientY - native.clientY;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true;
      const ax = dx / zoom, ay = dy / zoom;
      if (wall) {
        const [x,y,w,h] = wall;
        const u = ax * Math.SQRT2;
        offsets[id] = [
          THREE.MathUtils.clamp(from[0] + u, .01-x, .99-w-x),
          THREE.MathUtils.clamp(from[1] + (ay - ax*Math.sin(pitch))/Math.cos(pitch), .01-y, .99-h-y),
        ];
        updateWall(room);
      } else {
        const [x,y] = anchors[id];
        const forward = ay / Math.sin(pitch);
        offsets[id] = [
          THREE.MathUtils.clamp(from[0]+(forward+ax)*Math.SQRT1_2, .09-x, .91-x),
          THREE.MathUtils.clamp(from[1]+(forward-ax)*Math.SQRT1_2, .09-y, .91-y),
        ];
        if (id === "bench" && attached) offsets.scarf = [...offsets.bench];
      }
    };
    function clear() {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      window.removeEventListener("blur", clear);
      canvas.removeEventListener("lostpointercapture", end);
      cleanup.current = null;
      if (canvas.hasPointerCapture(native.pointerId)) canvas.releasePointerCapture(native.pointerId);
      if (!moved) return;
      if (id === "scarf" && Math.hypot(offsets.scarf[0]-bench[0], offsets.scarf[1]-bench[1]) < .09)
        offsets.scarf = [...bench];
      if(document.querySelector("[data-pair-room]")){
        const changes:PaperOffsets={[id]:offsets[id]};if(id==="bench"&&attached)changes.scarf=offsets.scarf;
        void editPairOffsets(changes).catch(()=>window.dispatchEvent(new Event("pair-offset-error")));
      }else try { localStorage.setItem(key(), JSON.stringify(offsets)); } catch { /* The current arrangement remains playable. */ }
    }
    function end(e: Event) { if ((e as PointerEvent).pointerId === native.pointerId) clear(); }
    cleanup.current = clear;
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    canvas.addEventListener("lostpointercapture", end);
    window.addEventListener("blur", clear);
  };
}
