"use client";

import { useEffect, useRef, useState } from "react";
import type { Memory } from "@/lib/album";
import { mountGlassFolder } from "./leibox/folder/GlassFolderEngine.js";

export default function GlassPhotoFolder({ title, subtitle, memories, open, onToggle, onAdd, onPick, onBrowse }: { title: string; subtitle: string; memories: Memory[]; open: boolean; onToggle: () => void; onBrowse: () => void; onAdd: () => void; onPick: (memory: Memory) => void }) {
  const host = useRef<HTMLDivElement>(null), controller = useRef<ReturnType<typeof mountGlassFolder> | null>(null);
  const latest = useRef({ memories, open, onToggle, onAdd, onPick }); latest.current = { memories, open, onToggle, onAdd, onPick };
  const [failed, setFailed] = useState(false);
  const signature = memories.slice(0, 4).map(m => `${m.id}:${m.updatedAt}:${m.photos[0]?.id}`).join("|");
  useEffect(() => {
    if (!host.current) return;
    const urls: string[] = [];
    const files = latest.current.memories.slice(0, 4).reverse().map(memory => { const uri = memory.photos[0] ? URL.createObjectURL(memory.photos[0].blob) : undefined; if (uri) urls.push(uri); return { id: memory.id, name: memory.title, meta: memory.date.replaceAll("-", "."), uri }; });
    try {
      const instance = mountGlassFolder(host.current, { label: title, subtitle, files, open: latest.current.open, onOpenChange: value => { if (value !== latest.current.open) latest.current.onToggle(); }, onAdd: () => latest.current.onAdd(), onPick: id => { const memory = latest.current.memories.find(m => m.id === id); if (memory) latest.current.onPick(memory); } });
      controller.current = instance;
    } catch { host.current.replaceChildren(); setFailed(true); }
    return () => { controller.current?.destroy(); controller.current = null; urls.forEach(url => URL.revokeObjectURL(url)); };
  }, [signature, title, subtitle]);
  useEffect(() => { controller.current?.update({ open }); }, [open]);
  return <div className="glass-photo-folder">{failed ? <button className="folder-basic-fallback" onClick={onAdd}>{title}<small>{subtitle}</small><span>＋ 收藏照片</span></button> : <div ref={host}/>}
    {(memories.length > 4 || (failed && memories.length > 0)) && <button type="button" className="album-text-button folder-browse" onClick={onBrowse}>查看{title}的全部 {memories.length} 段回忆 ↗</button>}
  </div>;
}
