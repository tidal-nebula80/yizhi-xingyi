"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { AlbumPhoto } from "@/lib/album";
import { advanceSpring } from "@/lib/spring";
import { mountInkSpreadCarousel } from "./leibox/ink/InkSpreadCarouselEngine.js";
import PhotoReveal from "./PhotoReveal";

type PhotoSource = { src: string; alt: string };
type BrowserProps = { photos: AlbumPhoto[]; title: string; index: number; onIndex: (index: number) => void; onExpand: () => void; frame?: "original" | "square" | "portrait"; mode: Mode; onMode: (mode: Mode) => void };
type Mode = "ink" | "stack" | "reveal" | "plain";

function InkPhotos({ sources, index, onIndex, fit, aspect }: { sources: PhotoSource[]; index: number; onIndex: (index: number) => void; fit: "contain" | "cover"; aspect: number }) {
  const root = useRef<HTMLDivElement>(null);
  const controller = useRef<ReturnType<typeof mountInkSpreadCarousel> | null>(null);
  const callback = useRef(onIndex); callback.current = onIndex;
  const [failed, setFailed] = useState(false);
  const forward = useMemo(() => (value: number) => callback.current(value), []);
  useEffect(() => {
    if (!root.current || !sources.length) return;
    setFailed(false);
    try { controller.current = mountInkSpreadCarousel(root.current, { images: sources, index, onIndexChange: forward, fit, aspect, duration: 780 }); }
    catch { setFailed(true); }
    return () => { controller.current?.destroy(); controller.current = null; };
    // A new source set gets a fresh texture pool; index changes update in place.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sources, fit, aspect, forward]);
  useEffect(() => { controller.current?.update({ index }); }, [index]);
  return <div className="ink-photo-host" data-photo-effect="ink"><div ref={root} />{failed && <><img src={sources[index]?.src} alt={sources[index]?.alt} className="memory-main-photo"/><p className="photo-effect-note">当前环境使用普通照片显示，仍可切换与放大。</p></>}</div>;
}

type Position = { x: number; y: number; angle: number; scale: number; opacity: number; vx: number; vy: number; va: number; vs: number; vo: number; throwing?: number };
const initialPosition = (): Position => ({ x: 0, y: 0, angle: 0, scale: 1, opacity: 1, vx: 0, vy: 0, va: 0, vs: 0, vo: 0 });

/** Card Swap adaptation: real photo count, interruptible springs, sampled release velocity. */
function StackedPhotos({ sources, index, onIndex, title }: { sources: PhotoSource[]; index: number; onIndex: (index: number) => void; title: string }) {
  const board = useRef<HTMLDivElement>(null);
  const nodes = useRef(new Map<number, HTMLButtonElement>());
  const positions = useRef(new Map<number, Position>());
  const frame = useRef(0);
  const lastTime = useRef(0);
  const reduced = useRef(false);
  const current = useRef(index); current.current = index;
  const change = useRef(onIndex); change.current = onIndex;
  const drag = useRef<{ pointer: number; item: number; startX: number; startY: number; x: number; y: number; active: boolean; scale: number; previous: { x: number; y: number; time: number }[] } | null>(null);
  const suppressClick = useRef(false);
  const focusAfterTurn = useRef<number | null>(null);
  const count = sources.length;
  const getPosition = (item: number) => { let value = positions.current.get(item); if (!value) { value = initialPosition(); positions.current.set(item, value); } return value; };
  const tickRef = useRef<(time: number) => void>(() => {});
  const wake = () => { if (!frame.current) { lastTime.current = 0; frame.current = requestAnimationFrame(time => tickRef.current(time)); } };
  tickRef.current = time => {
    frame.current = 0;
    const dt = Math.min(.04, lastTime.current ? (time - lastTime.current) / 1000 : 1 / 60); lastTime.current = time;
    let moving = false;
    for (let item = 0; item < count; item++) {
      const node = nodes.current.get(item); if (!node) continue;
      const rank = (item - current.current + count) % count;
      const pos = getPosition(item), visible = rank < 4;
      let targetX = Math.min(rank, 3) * 13, targetY = -Math.min(rank, 3) * 15, targetAngle = rank === 0 ? -3 : Math.min(rank, 3) * 4 - 3;
      let targetScale = 1 - Math.min(rank, 3) * .045, targetOpacity = visible ? 1 : 0;
      const grabbing = drag.current?.item === item && drag.current.active;
      if (pos.throwing && !reduced.current) { targetX = pos.throwing * 380; targetY = -58; targetAngle = pos.throwing * 24; targetScale = .9; targetOpacity = 0; }
      if (reduced.current) { Object.assign(pos, { x: targetX, y: targetY, angle: targetAngle, scale: targetScale, opacity: targetOpacity, vx: 0, vy: 0, va: 0, vs: 0, vo: 0, throwing: undefined }); }
      else if (!grabbing) {
        for (const [key, velocity, target] of [["x", "vx", targetX], ["y", "vy", targetY], ["angle", "va", targetAngle], ["scale", "vs", targetScale], ["opacity", "vo", targetOpacity]] as const) {
          const next = advanceSpring(pos[key], pos[velocity], target, dt, pos.throwing ? 15 : 18); pos[key] = next.position; pos[velocity] = next.velocity;
          moving ||= pos[key] !== target;
        }
        if (pos.throwing && pos.opacity < .025) { Object.assign(pos, { x: Math.min(rank, 3) * 13, y: -Math.min(rank, 3) * 15, angle: targetAngle, scale: targetScale, vx: 0, vy: 0, va: 0, vs: 0, vo: 0, throwing: undefined }); moving = true; }
      }
      node.style.transform = `translate3d(${pos.x}px,${pos.y}px,0) rotate(${pos.angle}deg) scale(${pos.scale})`;
      node.style.opacity = String(Math.max(0, Math.min(1, pos.opacity)));
      node.style.zIndex = String(pos.throwing || grabbing ? count + 2 : count - rank);
      node.style.visibility = rank < 4 || pos.throwing ? "visible" : "hidden";
    }
    if (moving && !document.hidden) frame.current = requestAnimationFrame(time => tickRef.current(time));
  };
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { reduced.current = query.matches; wake(); };
    const visibility = () => { if (document.hidden) { cancelAnimationFrame(frame.current); frame.current = 0; drag.current = null; } else wake(); };
    sync(); query.addEventListener("change", sync); document.addEventListener("visibilitychange", visibility);
    return () => { cancelAnimationFrame(frame.current); frame.current = 0; lastTime.current = 0; query.removeEventListener("change", sync); document.removeEventListener("visibilitychange", visibility); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { drag.current = null; const p = getPosition(index); p.throwing = undefined; wake(); if (focusAfterTurn.current === index) { nodes.current.get(index)?.focus({ preventScroll: true }); focusAfterTurn.current = null; } }, [index]);
  const turn = (direction = 1) => { if (count < 2) return; const pos = getPosition(current.current), next = (current.current + 1) % count; if (document.activeElement === nodes.current.get(current.current)) focusAfterTurn.current = next; pos.throwing = direction; change.current(next); wake(); };
  const cancel = () => { suppressClick.current = true; drag.current = null; wake(); };
  return <div ref={board} className="photo-card-stack" data-photo-effect="stack" aria-label="叠牌照片浏览">
    {sources.map((source, item) => <button key={source.src} ref={node => { if (node) nodes.current.set(item, node); else nodes.current.delete(item); }} className="stacked-photo-card" data-front={item === index ? "true" : undefined} aria-label={`${item === index ? "轻点或甩动切换照片" : "照片"}：${source.alt}`} aria-hidden={item !== index} tabIndex={item === index ? 0 : -1} style={{ "--photo-order": (item - index + count) % count } as CSSProperties} onPointerDown={event => {
      if (item !== current.current || !event.isPrimary || event.button !== 0 || drag.current || count < 2) return;
      suppressClick.current = false;
      const pos = getPosition(item); pos.throwing = undefined;
      drag.current = { pointer: event.pointerId, item, startX: event.clientX, startY: event.clientY, x: pos.x, y: pos.y, active: false, scale: 1, previous: [{ x: pos.x, y: pos.y, time: event.timeStamp }] };
      event.currentTarget.setPointerCapture(event.pointerId);
    }} onPointerMove={event => {
      const d = drag.current; if (!d || d.pointer !== event.pointerId) return;
      const dx = event.clientX - d.startX, dy = event.clientY - d.startY;
      if (!d.active && Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx) * 1.2) { cancel(); return; }
      if (!d.active && Math.abs(dx) < 8) return;
      d.active = true;
      const pos = getPosition(item); pos.x = d.x + dx / d.scale; pos.y = d.y + dy / d.scale * .45; pos.angle = -3 + dx / d.scale * .06; pos.vx = pos.vy = 0;
      d.previous.push({ x: pos.x, y: pos.y, time: event.timeStamp }); d.previous = d.previous.filter(p => event.timeStamp - p.time < 100); wake();
    }} onPointerUp={event => {
      const d = drag.current; if (!d || d.pointer !== event.pointerId) return;
      drag.current = null;
      suppressClick.current = d.active;
      const pos = getPosition(item), first = d.previous[0], last = d.previous[d.previous.length - 1];
      const velocity = event.timeStamp - last.time > 100 || last.time === first.time ? 0 : (last.x - first.x) / ((last.time - first.time) / 1000);
      pos.vx = Math.max(-1800, Math.min(1800, velocity));
      if (d.active && (Math.abs(pos.x - d.x) > 65 || Math.abs(velocity) > 450)) turn(Math.sign(pos.x - d.x || velocity) || 1); else wake();
    }} onPointerCancel={cancel} onLostPointerCapture={() => { if (drag.current) cancel(); }} onClick={event => {
      if (event.detail === 0) turn();
      else if (item === current.current && !suppressClick.current) turn();
    }}><img src={source.src} alt={source.alt} draggable={false}/><span>{title}<small>{item + 1} / {count}</small></span></button>)}
  </div>;
}

export default function PhotoBrowser({ photos, title, index, onIndex, onExpand, frame = "original", mode, onMode }: BrowserProps) {
  const [sources, setSources] = useState<PhotoSource[]>([]);
  const onIndexRef = useRef(onIndex); onIndexRef.current = onIndex;
  const change = useMemo(() => (next: number) => onIndexRef.current(next), []);
  useEffect(() => {
    const values = photos.map((photo, i) => ({ src: URL.createObjectURL(photo.blob), alt: `${title} · 第 ${i + 1} 张` }));
    setSources(values);
    return () => values.forEach(value => URL.revokeObjectURL(value.src));
  }, [photos, title]);
  const safeIndex = Math.max(0, Math.min(index, photos.length - 1));
  const previous = () => onIndex((safeIndex - 1 + photos.length) % photos.length);
  const next = () => onIndex((safeIndex + 1) % photos.length);
  return <div className={`photo-browser browse-${mode}`} data-current-photo={safeIndex + 1}>
    <div className="photo-mode-tabs" role="group" aria-label="照片浏览方式">{([['ink','水墨'],['stack','叠牌'],['reveal','显影'],['plain','完整照片']] as const).map(([key, label]) => <button key={key} type="button" aria-pressed={key === mode} onClick={() => onMode(key)}>{label}</button>)}</div>
    <div className={`photo-effect-stage frame-${frame}`}>
      {sources.length === photos.length && sources.length > 0 ? mode === "ink" ? <InkPhotos sources={sources} index={safeIndex} onIndex={change} fit={frame === "original" ? "contain" : "cover"} aspect={frame === "square" ? 1 : frame === "portrait" ? .75 : 1040 / 840}/> : mode === "stack" ? <StackedPhotos sources={sources} index={safeIndex} onIndex={change} title={title}/> : mode === "reveal" ? <PhotoReveal src={sources[safeIndex].src} alt={sources[safeIndex].alt} aspect={frame === "square" ? 1 : frame === "portrait" ? .75 : undefined}/> : <button className="photo-expand-button" aria-label="放大查看照片" onClick={onExpand}><img src={sources[safeIndex]?.src} alt={sources[safeIndex]?.alt} className="memory-main-photo" draggable={false}/></button> : <div className="photo-effect-loading" role="status">正在取出照片…</div>}
    </div>
    <div className="photo-browser-controls"><button type="button" aria-label="上一张照片" disabled={photos.length < 2} onClick={previous}>←</button><span role="status" aria-live="polite">{safeIndex + 1} / {photos.length}</span><button type="button" aria-label="下一张照片" disabled={photos.length < 2} onClick={next}>→</button><button type="button" className="photo-view-full" onClick={onExpand}>看大图 ↗</button></div>
    <p className="photo-effect-hint">{photos.length === 1 ? "这一页先珍藏一张，下次再添一些。" : mode === "ink" ? "轻点画面，新照片会从指尖晕开。" : mode === "stack" ? "轻点或向两侧甩动，让下一张靠近你。" : mode === "reveal" ? "让回忆慢慢清晰，也可以随时翻到下一张。" : "用两侧按钮、方向键或缩略图，慢慢看。"}</p>
    {photos.length > 1 && <div className="photo-thumbnails" aria-label="选择照片">{sources.map((source, i) => <button key={source.src} type="button" aria-label={`查看第 ${i + 1} 张照片`} aria-pressed={i === safeIndex} onClick={() => onIndex(i)}><img src={source.src} alt="" draggable={false}/></button>)}</div>}
  </div>;
}
