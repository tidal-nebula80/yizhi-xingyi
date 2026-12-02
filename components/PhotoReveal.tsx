"use client";

import { useEffect, useRef, useState } from "react";
import type { MotionController } from "./leibox/pixel/motion-runtime";

export default function PhotoReveal({ src, alt, aspect }: { src: string; alt: string; aspect?: number }) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let disposed = false, instance: MotionController | undefined;
    setFailed(false);
    void import("./leibox/reveal/PhotoRevealEngine.js").then(({ mountImageDustDisintegration }) => {
      if (disposed || !host.current) return;
      try { instance = mountImageDustDisintegration(host.current, { src, alt, aspect }); }
      catch { host.current.replaceChildren(); setFailed(true); }
    }).catch(() => { if (!disposed) setFailed(true); });
    return () => { disposed = true; instance?.destroy(); };
  }, [src, alt, aspect]);
  return <div className="photo-reveal" role="img" aria-label={alt} data-photo-effect="reveal">{failed ? <img src={src} alt="" className="memory-main-photo"/> : <div ref={host} aria-hidden="true" inert/>}</div>;
}
