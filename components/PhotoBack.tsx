"use client";
import { useState } from "react";
import { savePhotoNote, type AlbumPhoto, type AlbumProfile } from "@/lib/album";
import { AlbumDialog } from "./Album";
import { BlobImage } from "./WorldEffects";

export default function PhotoBack({ memoryId, title, photo, names, refresh, close }: {
  memoryId: string; title: string; photo: AlbumPhoto; names: AlbumProfile["names"];
  refresh: () => Promise<void>; close: () => void;
}) {
  const existing = (slot: number) => photo.notes?.find(note => note.slot === slot)?.text ?? "";
  const [drafts, setDrafts] = useState(() => [existing(0), existing(1)]);
  const [base, setBase] = useState(() => [existing(0), existing(1)]);
  const [slot, setSlot] = useState<0 | 1>(() => existing(0) && !existing(1) ? 1 : 0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [discard, setDiscard] = useState(false);
  const leave = () => {
    if (busy) return;
    if (discard) { setDiscard(false); return; }
    if (drafts.some((text,i) => text !== base[i])) setDiscard(true);
    else close();
  };
  async function save() {
    setBusy(true); setMessage("");
    try {
      const clean = drafts[slot].trim();
      await savePhotoNote(memoryId, photo.id, slot, clean, base[slot]);
      setBase(values => values.map((value,i) => i === slot ? clean : value));
      setDrafts(values => values.map((value,i) => i === slot ? clean : value));
      await refresh();
      setMessage("留言已写在照片背面。");
    } catch (err) { setMessage(err instanceof Error ? err.message : "留言保存失败，请重试。"); }
    finally { setBusy(false); }
  }
  return <AlbumDialog title="照片背面" eyebrow={title} onClose={leave} backLabel="翻回正面" wide={false}>
    <div className="postcard-back">
      <div className="postcard-stamp"><BlobImage photo={photo} alt={title}/></div>
      <div className="postcard-lines">{photo.notes?.length ? photo.notes.map(note =>
        <blockquote key={note.slot}>{note.text}<cite>— {note.name}</cite></blockquote>
      ) : <p>这张照片背面还空着，给对方留第一句话吧。</p>}</div>
      <fieldset disabled={busy || discard}><legend>用谁的名字落款</legend>
        <div className="postcard-authors">{([0,1] as const).map(i => <button key={i} type="button" aria-pressed={slot === i} onClick={() => { setSlot(i); setMessage(""); }}>{names[i]}</button>)}</div>
        <label>想留的话<textarea rows={3} maxLength={200} value={drafts[slot]} onChange={e => { setDrafts(drafts.map((text,i) => i === slot ? e.target.value : text)); setMessage(""); }}/></label>
        <button className="album-button" disabled={!drafts[slot].trim() || drafts[slot].trim() === base[slot]} onClick={save}>{busy ? "正在保存…" : "写在背面"}</button>
      </fieldset>
      <p role="status">{message}</p>
      {discard && <div role="alert" className="postcard-discard">这句留言还没保存。<button className="album-text-button" onClick={() => setDiscard(false)}>继续写</button><button className="album-text-button" onClick={close}>放弃修改</button></div>}
    </div>
  </AlbumDialog>;
}

