"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AlbumDialog } from "./Album";

type Note = { kind: "message" | "inspiration"; message: string; url: string; email: string; name: string; savedAt?: string };
const EMPTY: Note = { kind: "message", message: "", url: "", email: "", name: "" };
import { houseStorageKey } from "@/lib/house-storage";
const KEY = "unfold.contact-draft.v1";

export default function ContactPanel({ onClose }: { onClose: () => void }) {
  const [note, setNote] = useState<Note>(EMPTY);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [dirty, setDirty] = useState(false);
  const [discard, setDiscard] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const uid = useId();
  useEffect(() => {
    try {
      const raw = localStorage.getItem(houseStorageKey(KEY));
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!["message", "inspiration"].includes(data.kind) || !["message", "url", "email", "name"].every(key => typeof data[key] === "string")) throw new Error();
      setNote(data); setSaved(true);
    } catch { setError("暂时无法读取本机留言，你仍可以填写后导出。"); }
  }, []);
  useEffect(() => { if (discard) document.querySelector<HTMLElement>(".discard-overlay button")?.focus(); }, [discard]);
  const patch = (value: Partial<Note>) => { setNote(n => ({ ...n, ...value, savedAt: undefined })); setSaved(false); setDirty(true); setError(""); setStatus(""); };
  const close = () => { if (discard) setDiscard(false); else if (dirty) setDiscard(true); else onClose(); };
  const validate = () => {
    if (!note.message.trim()) { setError(note.kind === "message" ? "写一点想对小屋说的话吧。" : "说说你喜欢的设计，以及想用在哪里。" ); document.getElementById(`${uid}-message`)?.focus(); return false; }
    return true;
  };
  const exportNote = () => {
    if (!validate()) return;
    const text = [`${note.kind === "message" ? "给小屋的留言" : "推荐一份灵感"}`, "", note.message.trim(), "", note.url && `参考链接：${note.url}`, note.email && `回复邮箱：${note.email}`, note.name && `称呼：${note.name}`, "", `整理于 ${new Date().toLocaleString("zh-CN")}`, "来自 Unfold · 此文件由用户在本机导出，尚未发送。"].join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = `Unfold-${note.kind === "message" ? "留言" : "灵感"}.txt`; anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000); setStatus("已发起下载，保存文件后可自行分享给对方。");
  };
  return <AlbumDialog title="联系与投稿" eyebrow="LITTLE NOTES, NEW IDEAS" wide={false} onClose={close}>
    <form className="contact-form" onSubmit={event => {
      event.preventDefault(); if (!validate()) return;
      try { const value = { ...note, message: note.message.trim(), savedAt: new Date().toISOString() }; localStorage.setItem(houseStorageKey(KEY), JSON.stringify(value)); setNote(value); setSaved(true); setDirty(false); setError(""); setStatus("已保存到当前浏览器，还没有发送给任何人。"); }
      catch { setError("保存失败，浏览器可能限制了存储。可以先导出留言。" ); }
    }}>
      <div className="contact-content">
        <div className="contact-tabs" role="tablist" aria-label="留言类型">{([['message', '给小屋留言'], ['inspiration', '推荐灵感']] as const).map(([kind, label], index) => <button key={kind} ref={el => { tabs.current[index] = el; }} id={`${uid}-tab-${kind}`} type="button" role="tab" aria-selected={note.kind === kind} aria-controls={`${uid}-panel`} tabIndex={note.kind === kind ? 0 : -1} onClick={() => { if (note.kind !== kind) patch({ kind }); }} onKeyDown={e => { if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) { e.preventDefault(); const next = e.key === "Home" ? 0 : e.key === "End" ? 1 : 1 - index; patch({ kind: next ? "inspiration" : "message" }); tabs.current[next]?.focus(); } }}>{label}</button>)}</div>
        <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${note.kind}`} className="memory-fields">
          <p className="contact-intro" key={note.kind}>{note.kind === "message" ? "小小的建议，也能让小屋更像我们。" : "把让你心动的设计，留作下次搭建的灵感。"}</p>
          <label htmlFor={`${uid}-message`}>{note.kind === "message" ? "留言内容" : "想推荐的灵感"}<textarea id={`${uid}-message`} rows={4} maxLength={5000} required value={note.message} onChange={e => patch({ message: e.target.value })} placeholder={note.kind === "message" ? "希望小屋以后能……" : "我喜欢这个效果，想用在……"} /><small className="contact-count">{note.message.length} / 5000</small></label>
          <label><span className="field-label-line">参考链接 <small className="field-optional">选填</small></span><input type="url" maxLength={2000} placeholder="https://" value={note.url} onChange={e => patch({ url: e.target.value })} /></label>
          <div className="field-row"><label><span className="field-label-line">回复邮箱 <small className="field-optional">选填</small></span><input type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" value={note.email} onChange={e => patch({ email: e.target.value })} /></label><label><span className="field-label-line">称呼 <small className="field-optional">选填</small></span><input autoComplete="nickname" maxLength={40} placeholder="怎么称呼你" value={note.name} onChange={e => patch({ name: e.target.value })} /></label></div>
        </div>
        <p className="contact-local"><span aria-hidden="true">♡</span> 离线小屋 · 留言保存在本机，可导出后分享。重新保存会更新这份留言。</p>
        {error && <p className="album-error" role="alert">{error}</p>}{status && <p className="contact-status" role="status">{status}</p>}
      </div>
      <footer className="contact-footer"><button className="album-text-button" type="button" onClick={exportNote}>导出留言 <span aria-hidden="true">↗</span></button><button className={`album-button ${saved ? "contact-saved" : ""}`} type="submit">{saved ? "✓ 已保存到本机" : "保存到本机"}</button></footer>
    </form>
    {discard && <div className="discard-overlay"><div role="alertdialog" aria-label="留言还没保存"><h2>还有几句话没收好</h2><p>保存后，下次回来还能接着写。</p><div className="album-actions"><button className="album-button secondary" onClick={() => setDiscard(false)}>继续写</button><button className="album-button" onClick={onClose}>放弃修改</button></div></div></div>}
  </AlbumDialog>;
}
