"use client";

import { useEffect, useRef } from "react";
import { createInlineTorph } from "./leibox/morph/TorphEngine.js";

export default function MorphText({ text, className = "" }: { text: string; className?: string }) {
  const host = useRef<HTMLSpanElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const initial = useRef(text);
  const latest = useRef(text); latest.current = text;
  const morph = useRef<InstanceType<ReturnType<typeof createInlineTorph>["MorphController"]> | null>(null);
  useEffect(() => {
    const node = label.current, parent = host.current; if (!node || !parent) return;
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const animations = new Set<Animation>();
    const localDocument = new Proxy(document, { get(target, key) { if (key === "head") return parent; const value = Reflect.get(target, key, target); return typeof value === "function" ? value.bind(target) : value; } });
    try {
      const { MorphController } = createInlineTorph(localDocument, window, (element, frames, options) => { const animation = element.animate(frames, options); animations.add(animation); animation.addEventListener("finish", () => animations.delete(animation), { once: true }); animation.addEventListener("cancel", () => animations.delete(animation), { once: true }); return animation; });
      morph.current = new MorphController();
    } catch { node.textContent = latest.current; }
    const sync = () => {
      const options = { locale: "zh-CN", duration: 320, ease: "cubic-bezier(.19,1,.22,1)", respectReducedMotion: false, disabled: query.matches };
      try { if (morph.current?.needsRecreate(options)) morph.current.attach(node, options); morph.current?.update(latest.current); }
      catch { node.textContent = latest.current; }
    };
    sync(); query.addEventListener("change", sync);
    return () => { query.removeEventListener("change", sync); morph.current?.destroy(); morph.current = null; animations.forEach(animation => animation.cancel()); parent.querySelectorAll("style").forEach(style => style.remove()); };
  }, []);
  useEffect(() => { try { morph.current?.update(text); } catch { if (label.current) label.current.textContent = text; } }, [text]);
  return <span ref={host} className={`morph-text ${className}`}><span ref={label}>{initial.current}</span></span>;
}
