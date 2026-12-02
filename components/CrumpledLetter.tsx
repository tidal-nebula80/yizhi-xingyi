"use client";

import { useEffect, useRef, useState } from "react";
import type { Memory } from "@/lib/album";
import { mountCrumpledPaper } from "./leibox/paper/CrumpledPaperEngine.js";

/** The mesh receives a private, locally painted preview; full text stays in the DOM reader. */
function letterPreview(memory: Memory) {
  const canvas = document.createElement("canvas"); canvas.width = 1200; canvas.height = 1500;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff8e9"; ctx.fillRect(0, 0, 1200, 1500);
  ctx.strokeStyle = "#d8c6b344"; ctx.lineWidth = 1;
  for (let y = 290; y < 1320; y += 66) { ctx.beginPath(); ctx.moveTo(100, y); ctx.lineTo(1100, y); ctx.stroke(); }
  ctx.fillStyle = "#735b50"; ctx.font = '42px "KaiTi", "STKaiti", "Microsoft YaHei", serif';
  ctx.fillText(`亲爱的${memory.recipient || "你"}：`, 105, 190, 990);
  const text = memory.story.replace(/\r/g, "");
  let line = "", row = 0, clipped = false;
  const maxRows = 13;
  for (const char of Array.from(text)) {
    if (char === "\n" || ctx.measureText(line + char).width > 970) {
      ctx.fillText(line, 112, 280 + row * 66); line = ""; row++;
      if (row >= maxRows) { clipped = true; break; }
      if (char === "\n") continue;
    }
    line += char;
  }
  if (line && row < maxRows) ctx.fillText(line, 112, 280 + row * 66);
  if (clipped) { ctx.font = '30px "Microsoft YaHei",sans-serif'; ctx.fillStyle = "#a18473"; ctx.fillText("……展开阅读，继续听我说。", 112, 1240); }
  ctx.textAlign = "right"; ctx.fillStyle = "#846456"; ctx.font = '34px "KaiTi","Microsoft YaHei",serif';
  ctx.fillText(`${memory.author} · ${memory.date.replaceAll("-", ".")}`, 1080, 1385, 980);
  ctx.font = '64px serif'; ctx.fillStyle = "#bc7e8b"; ctx.fillText("♡", 1080, 1455);
  return canvas.toDataURL("image/png");
}

export default function CrumpledLetter({ memory, open, onToggle }: { memory: Memory; open: boolean; onToggle: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const controller = useRef<ReturnType<typeof mountCrumpledPaper> | null>(null);
  const callback = useRef(onToggle); callback.current = onToggle;
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!root.current) return;
    setReady(false); setFailed(false);
    let alive = true;
    // Give the browser a paint before preparing the single paper's relief and mesh.
    const frame = requestAnimationFrame(() => {
      if (!alive || !root.current) return;
      try { controller.current = mountCrumpledPaper(root.current, { src: letterPreview(memory), open, onToggle: () => callback.current(), onError: () => { if (alive) setFailed(true); } }); setReady(true); }
      catch { root.current.replaceChildren(); setFailed(true); setReady(true); }
    });
    return () => { alive = false; cancelAnimationFrame(frame); controller.current?.destroy(); controller.current = null; };
    // The content texture only changes when the saved letter changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memory.id, memory.updatedAt]);
  useEffect(() => { controller.current?.update({ open }); }, [open]);
  return <div className={`crumpled-letter ${open ? "paper-is-unfolded" : ""}`} data-paper-ready={ready} data-sound={open ? "turn" : "letter"}>
    <div ref={root} className="crumpled-letter-mesh" aria-label="这封信的揉纸预览"/>
    {failed && <div className="paper-simple-fallback" aria-hidden="true"><span>♡</span><p>{memory.story.slice(0, 120)}</p></div>}
    {!ready && <span className="paper-loading" role="status">正在展开一张有温度的纸…</span>}
    <div className="paper-opening-caption"><span className="album-eyebrow">A LITTLE LETTER, A LOT OF LOVE</span><h3>{open ? "那些皱褶里，都是想对你说的话" : `一张揉起来的信，写给${memory.recipient || "你"}`}</h3><button type="button" className="album-button secondary" aria-expanded={open} onClick={onToggle}>{open ? "轻轻揉回纸团" : "把这封信慢慢展开"}</button><p>{open ? "往下读完整信件，文字和照片都在。" : "点一下纸团或按钮，让心事舒展开。"}</p></div>
  </div>;
}
