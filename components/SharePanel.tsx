"use client";

import { useRef, useState } from "react";
import { AlbumDialog } from "./Album";
import { createShareFile, downloadFile, type AlbumProfile, type Memory } from "@/lib/album";
import type { WorldSettings } from "@/lib/world";
import { BlobImage } from "./WorldEffects";
import MorphText from "./MorphText";

export default function SharePanel({ profile, memories, world, initial, onClose }: { profile: AlbumProfile; memories: Memory[]; world: WorldSettings; initial?: { kind: "scene" | "memory"; id: string }; onClose: () => void }) {
  const [selection, setSelection] = useState<{ kind: "all" } | { kind: "scene" | "memory"; id: string }>(initial ?? { kind: "all" });
  const [expanded, setExpanded] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [saved, setSaved] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const kept = memories.filter(m => !m.deletedAt);
  const chosen = selection.kind === "memory" ? kept.find(m => m.id === selection.id) : undefined;
  const scene = selection.kind === "scene" ? world.scenes.find(s => s.id === selection.id) : undefined;
  const title = chosen?.title || scene?.name || "我们的小世界";
  const records = kept.filter(m => selection.kind === "all" || selection.kind === "memory" && m.id === selection.id || scene && (m.sceneId === scene.id || scene.referenceMemoryId === m.id || scene.objects.some(o => o.memoryId === m.id)));
  const setScope = (value: typeof selection) => { setSelection(value); setError(""); setStatus(""); setSaved(false); };
  return <AlbumDialog title="把回忆，带到你身边" eyebrow="A LITTLE WORLD TO TAKE WITH YOU" onClose={() => { if (!busy) onClose(); }} wide={false}>
    <div className="share-local-body">
      <div className={`share-memory-card ${expanded ? "share-is-expanded" : ""}`} ref={card}>
        <button className="share-title-pill" aria-expanded={expanded} aria-controls="share-memory-content" onClick={() => setExpanded(!expanded)}><span className="share-mini-avatars" aria-hidden="true">{profile.names.map((name, i) => <i key={i}>{name.slice(0, 1)}</i>)}</span><MorphText text={title}/><span aria-hidden="true">{expanded ? "−" : "＋"}</span></button>
        <div id="share-memory-content" inert={!expanded} aria-hidden={!expanded} className="share-memory-content">
          <p>把一段时光装好，交给你想一起珍藏的人。</p>
          <div className="share-people">{profile.names.map((name, i) => <div key={i}><span className={`share-avatar avatar-${i}`}>{name.slice(0, 1)}</span><span>{name}<small>{i ? "想一起珍藏的人" : "把回忆收好的人"}</small></span><span aria-hidden="true">♡</span></div>)}</div>
          <fieldset className="memory-choice-group"><legend>这次带走哪些回忆</legend><div className="share-scope-choices"><button aria-pressed={selection.kind === "all"} onClick={() => setScope({ kind: "all" })}>整个小世界<small>{kept.length} 段回忆 · {world.scenes.length} 个场景</small></button>{initial && <button aria-pressed={selection.kind === initial.kind && selection.id === initial.id} onClick={() => setScope(initial)}>{initial.kind === "scene" ? "只带这个场景" : "只带这段回忆"}<small>{initial.kind === "scene" ? world.scenes.find(s => s.id === initial.id)?.name : kept.find(m => m.id === initial.id)?.title}</small></button>}</div></fieldset>
          {!initial && world.scenes.length > 0 && <div className="share-scene-choices" aria-label="按生活场景选择">{world.scenes.map(s => <button key={s.id} aria-pressed={selection.kind === "scene" && selection.id === s.id} onClick={() => setScope({ kind: "scene", id: s.id })}>{s.name}</button>)}</div>}
          <div className="share-photo-fan" aria-hidden="true">{records.filter(m => m.photos.length).slice(0, 3).map((m, i) => <span key={m.id} style={{ rotate: `${(i - 1) * 9}deg` }}><BlobImage photo={m.photos[0]} alt=""/></span>)}{!records.some(m => m.photos.length) && <span className="share-letter-mark">♡</span>}</div>
          <p className="share-includes">{records.reduce((n, m) => n + m.photos.length, 0)} 张照片 · {records.filter(m => m.kind === "letter").length} 封信 · 包含所选文字、场景和署名</p>
          <div className="share-local-caption"><span aria-hidden="true">↗</span><p>导出后，把文件交给对方。<small>对方在小屋菜单「备份与导入」中导入，就能打开。导出的文件保留当时的内容。</small></p></div>
        </div>
      </div>
      {error && <p className="album-error" role="alert">{error}</p>}{status && <p className="share-status" role="status">{status}</p>}
      <div className="share-local-actions"><button className="album-text-button" disabled={busy} onClick={async () => { try { await navigator.clipboard.writeText("这是一份给你的 Unfold 小屋回忆文件。请在本地小屋的「··· → 备份与导入」选择文件导入。照片、场景和信保存在你的浏览器里，记得留一份备份。想一起更新同一本书，可以在小屋菜单里使用「双人小屋」。"); setStatus("已复制导入说明，可以和回忆文件一起交给对方。"); } catch { setError("浏览器暂时不能复制。可以告诉对方：在小屋菜单的「备份与导入」选择这个文件。" ); } }}>复制打开说明</button><button className="album-button" disabled={busy} onClick={async () => { setBusy(true); setError(""); setStatus(""); try { const file = await createShareFile(memories, profile, world, selection); downloadFile(file); setSaved(true); setStatus("已发起回忆文件下载。保存后可自行分享给对方，当前没有向任何人发送。" ); } catch (error) { setError(error instanceof Error ? error.message : "这份回忆没有导出，请重试。" ); } finally { setBusy(false); } }}>{busy ? "正在把时光装好…" : saved ? "✓ 再导出一份" : "导出给你的回忆"}</button></div>
      <p className="album-help">回收站内容不会放进分享文件。清理网站数据前，仍请通过「备份与导入」保存完整备份。</p>
    </div>
  </AlbumDialog>;
}
