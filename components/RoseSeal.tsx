"use client";

import { useEffect, useRef, useState } from "react";
import type { Memory } from "@/lib/album";
import type { MotionController } from "./leibox/pixel/motion-runtime";

export default function RoseSeal({ memory, onRead }: { memory: Memory; onRead: () => void }) {
  const host = useRef<HTMLDivElement>(null), read = useRef(onRead);
  const [failed, setFailed] = useState(false);
  const [fallbackLit, setFallbackLit] = useState(false);
  read.current = onRead;
  useEffect(() => {
    let disposed = false, instance: MotionController | undefined;
    void import("./leibox/rose/RoseSealEngine.js").then(({ mountRoseSeal }) => {
      if (disposed || !host.current) return;
      try { instance = mountRoseSeal(host.current, { title: memory.title, author: memory.author, recipient: memory.recipient, holdDuration: 1.1, onRead: () => read.current() }); }
      catch { host.current.replaceChildren(); setFailed(true); }
    }).catch(() => { if (!disposed) setFailed(true); });
    return () => { disposed = true; instance?.destroy(); };
  }, [memory.title, memory.author, memory.recipient]);
  return <div className="rose-seal-reader">
    {failed ? <div className="rose-seal-fallback">
      <span aria-hidden="true">🌹</span>
      <p>{memory.author} 写给 {memory.recipient || "你"}</p>
      <button type="button" className="album-button" data-sound="letter" onClick={fallbackLit ? onRead : () => setFallbackLit(true)}>
        {fallbackLit ? "展开这封信 ↗" : "点亮玫瑰封印"}
      </button>
    </div> : <div ref={host} className="rose-seal-host"/>}
  </div>;
}
