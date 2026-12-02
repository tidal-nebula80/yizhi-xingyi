"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { advanceSpring } from "@/lib/spring";

/** Elastic Panel Resize: live edge tracking, bending grip and velocity-aware release. */
export default function ElasticStudio({ children, compact }: { children: ReactNode; compact: boolean }) {
  const root = useRef<HTMLDivElement>(null), grip = useRef<HTMLDivElement>(null), path = useRef<SVGPathElement>(null);
  const [mobile, setMobile] = useState(false);
  const [value, setValue] = useState(48);
  const [dragging, setDragging] = useState(false);
  const state = useRef({ position: 48, velocity: 0, target: 48, bend: 0 });
  const drag = useRef<{ pointer: number; start: number; x: number; y: number; size: number; previous: number; time: number; speed: number } | null>(null);
  const frame = useRef(0), last = useRef(0), reduced = useRef(false);
  const bounds = useRef({ min: 30, max: 62, mobile: false });
  const tick = useRef<(time: number) => void>(() => {});
  const wake = () => { if (!frame.current) { last.current = 0; frame.current = requestAnimationFrame(time => tick.current(time)); } };
  const paint = () => { if (!root.current) return; root.current.style.setProperty(bounds.current.mobile ? "--studio-panel-height" : "--studio-panel-width", `${state.current.position}${bounds.current.mobile ? "px" : "%"}`); path.current?.setAttribute("d", `M8 12 Q${8 + state.current.bend} 40 8 68`); };
  tick.current = time => {
    frame.current = 0; const dt = Math.min(.04, last.current ? (time - last.current) / 1000 : 1 / 60); last.current = time;
    const current = state.current;
    if (!drag.current) { const next = reduced.current ? { position: current.target, velocity: 0 } : advanceSpring(current.position, current.velocity, current.target, dt, 20); current.position = next.position; current.velocity = next.velocity; }
    current.bend *= Math.exp(-dt * 18); paint();
    if ((!drag.current && current.position !== current.target) || Math.abs(current.bend) > .01) frame.current = requestAnimationFrame(time => tick.current(time));
  };
  const syncValue = () => { setValue(Math.round(state.current.target)); try { const raw = localStorage.getItem("unfold.studio-layout.v1"); const data = raw ? JSON.parse(raw) : {}; localStorage.setItem("unfold.studio-layout.v1", JSON.stringify({ ...data, [bounds.current.mobile ? "height" : "width"]: state.current.target })); } catch { /* Layout preferences never block content editing. */ } };
  const cancel = () => { if (!drag.current) return; state.current.target = drag.current.start; drag.current = null; if (grip.current) delete grip.current.dataset.panelDragging; setDragging(false); setValue(Math.round(state.current.target)); wake(); };
  useEffect(() => {
    const query = matchMedia("(max-width: 680px)"), motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { cancel(); const isMobile = query.matches; setMobile(isMobile); bounds.current = { min: isMobile ? 180 : 30, max: isMobile ? Math.max(240, Math.min(600, innerHeight - 320)) : 62, mobile: isMobile }; reduced.current = motion.matches; let preference = isMobile ? 360 : 48; try { const raw = JSON.parse(localStorage.getItem("unfold.studio-layout.v1") || "{}"); const candidate = raw[isMobile ? "height" : "width"]; if (typeof candidate === "number" && Number.isFinite(candidate)) preference = candidate; } catch {} const target = Math.max(bounds.current.min, Math.min(bounds.current.max, preference)); Object.assign(state.current, { position: target, target, velocity: 0 }); setValue(Math.round(target)); paint(); };
    sync(); query.addEventListener("change", sync); motion.addEventListener("change", sync); window.addEventListener("resize", sync); window.addEventListener("blur", cancel); window.addEventListener("unfold-cancel-gesture", cancel);
    return () => { query.removeEventListener("change", sync); motion.removeEventListener("change", sync); window.removeEventListener("resize", sync); window.removeEventListener("blur", cancel); window.removeEventListener("unfold-cancel-gesture", cancel); cancelAnimationFrame(frame.current); frame.current = 0; };
  }, []);
  const parts = Children.toArray(children);
  return <div className={`scene-studio elastic-studio ${compact ? "studio-compact" : ""}`} ref={root} data-panel-dragging={dragging}>{parts[0]}<div ref={grip} className="elastic-panel-grip" role="separator" tabIndex={compact ? -1 : 0} aria-label={mobile ? "调整布置面板高度" : "调整布置面板宽度"} aria-orientation={mobile ? "horizontal" : "vertical"} aria-valuemin={bounds.current.min} aria-valuemax={Math.round(bounds.current.max)} aria-valuenow={value} aria-valuetext={`${value}${mobile ? " 像素高" : "% 宽"}`} onPointerDown={event => {
    if (compact || !event.isPrimary || event.button !== 0) return; event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); const rect = root.current!.getBoundingClientRect(); drag.current = { pointer: event.pointerId, start: state.current.position, x: event.clientX, y: event.clientY, size: mobile ? rect.height : rect.width, previous: state.current.position, time: event.timeStamp, speed: 0 }; event.currentTarget.dataset.panelDragging = "true"; setDragging(true); event.currentTarget.focus({ preventScroll: true });
  }} onPointerMove={event => {
    const d = drag.current; if (!d || d.pointer !== event.pointerId) return; event.preventDefault(); const raw = d.start - (mobile ? event.clientY - d.y : (event.clientX - d.x) / d.size * 100); const target = Math.max(bounds.current.min, Math.min(bounds.current.max, raw)), excess = raw - target; state.current.position = target + Math.sign(excess) * (mobile ? 18 : 2) * (1 - Math.exp(-Math.abs(excess) / (mobile ? 50 : 4))); state.current.target = target; state.current.velocity = 0; const speed = event.timeStamp === d.time ? 0 : (state.current.position - d.previous) / ((event.timeStamp - d.time) / 1000); d.previous = state.current.position; d.time = event.timeStamp; d.speed = speed; state.current.bend = reduced.current ? 0 : Math.max(-9, Math.min(9, speed * (mobile ? .008 : .08))); setValue(Math.round(target)); paint(); wake();
  }} onPointerUp={event => { const d = drag.current; if (!d || event.pointerId !== d.pointer) return; drag.current = null; setDragging(false); delete event.currentTarget.dataset.panelDragging; state.current.velocity = reduced.current ? 0 : event.timeStamp - d.time > 100 ? 0 : d.speed; state.current.target = Math.max(bounds.current.min, Math.min(bounds.current.max, state.current.target + Math.max(mobile ? -45 : -3, Math.min(mobile ? 45 : 3, state.current.velocity * .08)))); syncValue(); wake(); }} onPointerCancel={() => { cancel(); if (grip.current) delete grip.current.dataset.panelDragging; }} onLostPointerCapture={() => { if (drag.current) cancel(); if (grip.current) delete grip.current.dataset.panelDragging; }} onKeyDown={event => { if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return; event.preventDefault(); event.stopPropagation(); const step = mobile ? event.shiftKey ? 50 : 20 : event.shiftKey ? 5 : 2; state.current.target = event.key === "Home" ? bounds.current.min : event.key === "End" ? bounds.current.max : Math.max(bounds.current.min, Math.min(bounds.current.max, state.current.target + (["ArrowLeft", "ArrowUp"].includes(event.key) ? step : -step))); syncValue(); wake(); }}><svg viewBox="0 0 16 80" aria-hidden="true"><path ref={path} d="M8 12Q8 40 8 68"/></svg><span className="elastic-grip-hint">{mobile ? "上下拖动" : "左右拖动"}</span></div>{parts.slice(1)}</div>;
}
