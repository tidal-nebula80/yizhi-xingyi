"use client";

import { useId, useState } from "react";
import type { Memory } from "@/lib/album";
import { BlobImage } from "./WorldEffects";

export default function MemoryLinkPicker({ label, value, memories, onChange }: { label: string; value?: string; memories: Memory[]; onChange: (id?: string) => void }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const id = useId();
  const selected = memories.find(m => m.id === value);
  const results = memories.filter(m => m.title.includes(search) || m.story.includes(search)).slice(0, 30);
  return <fieldset className="memory-link-picker memory-choice-group"><legend>{label}</legend><button className="memory-link-summary" type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}><BlobImage photo={selected?.photos[0]} alt=""/><span>{selected?.title || "暂时留空"}</span><span aria-hidden="true">{open ? "⌃" : "⌄"}</span></button><div id={id} hidden={!open} className="memory-link-options"><label>查找回忆<input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="输入回忆的名字"/></label><div className="memory-link-results"><button type="button" aria-pressed={!value} onClick={() => { onChange(undefined); setOpen(false); }}>暂时留空</button>{results.map(m => <button key={m.id} type="button" aria-pressed={m.id === value} onClick={() => { onChange(m.id); setOpen(false); }}><BlobImage photo={m.photos[0]} alt=""/><span>{m.title}<small>{m.date}</small></span>{m.id === value && <span aria-hidden="true">✓</span>}</button>)}</div>{!results.length && <p className="album-help">还没有匹配的回忆。可以先去照片或手写信里添加。</p>}{results.length === 30 && <p className="album-help">先展示 30 段回忆，输入名字可以继续查找。</p>}</div></fieldset>;
}
