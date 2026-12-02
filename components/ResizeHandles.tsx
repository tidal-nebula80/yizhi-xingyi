"use client";

import { useEffect, useRef, useState } from "react";
import { advanceSpring } from "@/lib/spring";
import { resizeHandlePath, resizeSceneObject, type ResizeDirection } from "@/lib/sceneGestures";
import type { SceneObject } from "@/lib/world";

const handles = [["nw", "左上", 45], ["n", "上边", 90], ["ne", "右上", -45], ["w", "左边", 0], ["e", "右边", 0], ["sw", "左下", -45], ["s", "下边", 90], ["se", "右下", 45]] as const;
function HandleGlyph({ active, angle }: { active: boolean; angle: number }) {
  const path = useRef<SVGPathElement>(null), value = useRef({ position: 0, velocity: 0 });
  useEffect(() => {
    let frame = 0, last = 0;
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const tick = (time: number) => { const dt = last ? Math.min(.04, (time - last) / 1000) : 1 / 60; last = time; value.current = query.matches ? { position: Number(active), velocity: 0 } : advanceSpring(value.current.position, value.current.velocity, Number(active), dt, 24); path.current?.setAttribute("d", resizeHandlePath(value.current.position)); if (value.current.position !== Number(active)) frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame);
  }, [active]);
  return <svg viewBox="-18 -18 36 36" aria-hidden="true"><g transform={`rotate(${angle})`}><path ref={path} d={resizeHandlePath(0)}/></g></svg>;
}

export default function ResizeHandles({ object, onChange }: { object: SceneObject; onChange: (values: Pick<SceneObject, "x" | "y" | "scale">) => void }) {
  const drag = useRef<{ pointer: number; direction: ResizeDirection; start: SceneObject; x: number; y: number; board: DOMRect; width: number; height: number; button: HTMLButtonElement } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState("");
  const [dragging, setDragging] = useState(false);
  const callback = useRef(onChange); callback.current = onChange;
  const cancel = () => { const d = drag.current; if (!d) return; drag.current = null; callback.current({ x: d.start.x, y: d.start.y, scale: d.start.scale }); setDragging(false); if (d.button.hasPointerCapture(d.pointer)) d.button.releasePointerCapture(d.pointer); };
  useEffect(() => { window.addEventListener("blur", cancel); window.addEventListener("unfold-cancel-gesture", cancel); return () => { window.removeEventListener("blur", cancel); window.removeEventListener("unfold-cancel-gesture", cancel); }; }, []);
  return <div ref={root} className="object-resize-handles" data-resizing={dragging}>
    <span className="resize-object-label" aria-hidden="true">{Math.round(object.scale * 100)}%</span>
    {handles.map(([direction, label, angle]) => <button key={direction} type="button" className={`resize-handle handle-${direction} ${direction.length === 1 ? "edge-handle" : "corner-handle"}`} aria-label={`${label}缩放，当前 ${Math.round(object.scale * 100)}%`} title="拖动缩放；方向键微调，Home 还原尺寸" onPointerEnter={() => setActive(direction)} onPointerLeave={() => { if (!drag.current) setActive(""); }} onFocus={() => setActive(direction)} onBlur={() => { if (!drag.current) setActive(""); }} onPointerDown={event => {
      if (!event.isPrimary || event.button !== 0) return; event.preventDefault(); event.stopPropagation();
      const element = root.current!.parentElement!, board = element.closest(".life-scene-stage")!.getBoundingClientRect();
      drag.current = { pointer: event.pointerId, direction, start: { ...object }, x: event.clientX, y: event.clientY, board, width: element.offsetWidth / board.width, height: element.offsetHeight / board.height, button: event.currentTarget };
      event.currentTarget.setPointerCapture(event.pointerId); event.currentTarget.focus({ preventScroll: true }); setDragging(true); setActive(direction);
    }} onPointerMove={event => {
      const d = drag.current; if (!d || d.pointer !== event.pointerId) return; event.preventDefault(); event.stopPropagation(); callback.current(resizeSceneObject(d.start, d.direction, (event.clientX - d.x) / d.board.width, (event.clientY - d.y) / d.board.height, d.width, d.height));
    }} onPointerUp={event => { const d = drag.current; if (!d || event.pointerId !== d.pointer) return; event.stopPropagation(); drag.current = null; setDragging(false); if (event.currentTarget.hasPointerCapture(d.pointer)) event.currentTarget.releasePointerCapture(d.pointer); }} onPointerCancel={cancel} onLostPointerCapture={() => { if (drag.current) cancel(); }} onClick={event => event.stopPropagation()} onKeyDown={event => {
      if (!["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return; event.preventDefault(); event.stopPropagation(); const delta = event.shiftKey ? .25 : .05; const scale = event.key === "Home" ? 1 : event.key === "End" ? 2 : Math.max(.5, Math.min(2, object.scale + (["ArrowRight", "ArrowUp"].includes(event.key) ? delta : -delta))); callback.current({ x: object.x, y: object.y, scale });
    }}><HandleGlyph active={active === direction} angle={angle}/></button>)}
  </div>;
}
