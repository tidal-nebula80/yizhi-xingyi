"use client";

import { useEffect, useRef, useState } from "react";
import type { AlbumPhoto } from "@/lib/album";
import { createPhotoDust } from "./leibox/reveal/PhotoDustEngine.js";
import { mountSelectionHearts } from "./leibox/hearts/HeartSelectionEngine";

export function BlobImage({ photo, alt, className = "" }: { photo?: AlbumPhoto; alt: string; className?: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!photo) { setUrl(""); return; }
    const url = URL.createObjectURL(photo.blob); setUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);
  return url ? <img src={url} alt={alt} className={className} draggable={false} /> : <span className={`image-fallback ${className}`} aria-hidden="true">♡</span>;
}

export { default as GlassFolder } from "./GlassPhotoFolder";

/** Samples real image colours. Rendering never commits deletion: state changes first, animation is disposable. */
export function PhotoDust({ blob, rect, onDone }: { blob: Blob; rect: { x: number; y: number; width: number; height: number }; onDone: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const done = useRef(onDone); done.current = onDone;
  useEffect(() => {
    let alive = true, stop: (() => void) | undefined;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { done.current(); return; }
    const timer = window.setTimeout(() => done.current(), 3100);
    void createImageBitmap(blob).then(bitmap => {
      if (!alive || !canvas.current) { bitmap.close(); return; }
      try { stop = createPhotoDust(canvas.current, bitmap, rect, () => done.current()); }
      finally { bitmap.close(); }
    }).catch(() => done.current());
    return () => { alive = false; stop?.(); clearTimeout(timer); };
  }, [blob, rect]);
  return <canvas ref={canvas} className="photo-dust-canvas" aria-hidden="true" />;
}

export function BuildCelebration({ title }: { title: string }) {
  const cursor = <svg viewBox="0 0 24 30" fill="currentColor" stroke="var(--life-card)" strokeWidth="1.3"><path d="M2 2v23l6-6 5 10 4-2-5-10h9Z"/></svg>;
  return <div className="build-celebration" role="status"><span className="builder-cursor cursor-one" aria-hidden="true">{cursor}</span><span className="builder-cursor cursor-two" aria-hidden="true">{cursor}</span><span className="builder-frame" aria-hidden="true"/><div className="builder-elements" aria-hidden="true"><i className="builder-window"><span/><span/></i><i className="builder-photo"><svg viewBox="0 0 40 40" fill="none"><circle cx="29" cy="10" r="5" fill="#e5c69b"/><path d="m0 34 12-14 11 9 8-7 9 12" fill="#a3b3a5"/></svg></i><i className="builder-letter"><svg viewBox="0 0 46 34" fill="none" stroke="#b3888c"><path d="m1 1 22 17L45 1M1 33l15-13m29 13L30 20"/><path d="M23 24c-14-8-7-17 0-10 7-7 14 2 0 10Z" fill="#c3939c" stroke="none"/></svg></i></div><strong>{title}</strong><span>已经保存在这台设备，回忆又完整了一点。</span></div>;
}

export function HeartSelection({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => root.current ? mountSelectionHearts(root.current) : undefined, []);
  return <div ref={root} className="heart-selection">{children}</div>;
}
