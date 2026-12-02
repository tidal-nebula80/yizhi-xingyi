"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ALBUM_ROOMS, hasRoseSeal, MAX_PHOTOS, isDate, newId, preparePhotos, today, type AlbumPhoto, type AlbumProfile, type Memory, type RoomId } from "@/lib/album";
import { RoomPicker, AuthorPicker } from "./MemoryChoices";
import { changeView } from "@/lib/viewMotion";
import { sceneIncludesMemory, type LifeScene } from "@/lib/world";
import { PhotoDust, BuildCelebration, HeartSelection } from "./WorldEffects";
import PhotoBack from "./PhotoBack";
import DateField from "./DateField";
import LetterReader from "./LetterReader";
import PeelCorner from "./PeelCorner";
import PhotoBrowser from "./PhotoBrowser";
import SharePanel from "./SharePanel";
import MorphText from "./MorphText";
import PhotoImportFeedback, { type PhotoImportBatch } from "./PhotoImportFeedback";

export function LocalImage({ photo, alt, className = "", shared = false }: { photo: AlbumPhoto; alt: string; className?: string; shared?: boolean }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const value = URL.createObjectURL(photo.blob);
    setUrl(value);
    return () => URL.revokeObjectURL(value);
  }, [photo.blob]);
  const name = shared ? `album-photo-${Array.from(photo.id).map(c => c.codePointAt(0)!.toString(16)).join("-")}` : undefined;
  return url ? <img className={className} src={url} alt={alt} draggable={false} style={{ viewTransitionName: name }} /> : <span className={`photo-placeholder ${className}`} />;
}

export function AlbumDialog({ title, eyebrow, children, onClose, wide = true, backLabel }: { title: string; eyebrow: string; children: ReactNode; onClose: () => void; wide?: boolean; backLabel?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    let previous = document.activeElement as HTMLElement | null;
    while (previous?.shadowRoot?.activeElement instanceof HTMLElement) previous = previous.shadowRoot.activeElement;
    const sheet = root.current;
    let keyboardIntent = true;
    const onPointer = () => { keyboardIntent = false; };
    root.current?.focus();
    const onFocus = (event: FocusEvent) => {
      const target = (event.composedPath()[0] ?? event.target) as HTMLElement;
      if (!keyboardIntent || !sheet || target === sheet || target.closest(".album-dialog-head, .editor-save-bar, .discard-overlay")) return;
      const bounds = target.getBoundingClientRect();
      const header = sheet.querySelector(".album-dialog-head")?.getBoundingClientRect();
      const saveBar = sheet.querySelector(".editor-save-bar, .contact-footer")?.getBoundingClientRect();
      const safeBottom = Math.min(sheet.getBoundingClientRect().bottom, saveBar?.top ?? Infinity) - 12;
      if (bounds.top < (header?.bottom ?? 0) + 12 || bounds.bottom > safeBottom) { const reading = target.closest<HTMLElement>(".letter-scroll"); (reading ?? target).scrollIntoView({ block: reading ? "start" : "center", inline: "nearest" }); }
    };
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector(".paper-calendar[open]")) return;
      if (e.key === "Tab" || e.key.startsWith("Arrow")) keyboardIntent = true;
      if (e.key === "Escape") {
        if (root.current?.querySelector(".calendar-options")) return;
        if (root.current?.querySelector('[data-resizing="true"], [data-panel-dragging="true"], [data-scene-dragging="true"], [data-peeling="true"]')) { e.preventDefault(); e.stopImmediatePropagation(); window.dispatchEvent(new Event("unfold-cancel-gesture")); return; }
        const liquid = root.current?.querySelector(".liquid-scene-menu [data-motion-surface]")?.shadowRoot;
        if (liquid?.querySelector('[aria-expanded="true"]')) return;
        if (Array.from(root.current?.querySelectorAll(".glass-photo-folder [data-motion-surface]") ?? []).some(element => element.shadowRoot?.querySelector(".gf-root[data-open]"))) { e.preventDefault(); e.stopImmediatePropagation(); window.dispatchEvent(new Event("unfold-dismiss-popover")); return; }
        e.preventDefault(); e.stopImmediatePropagation(); closeRef.current();
      }
      if (e.key !== "Tab") return;
      const scope = root.current?.querySelector(".discard-overlay") ?? root.current;
      const focusable: HTMLElement[] = [];
      const collect = (parent: ParentNode) => { for (const element of Array.from(parent.children)) { if (!(element instanceof HTMLElement)) continue; if (element.hidden || element.inert || element.getAttribute("aria-hidden") === "true") continue; if (element.matches('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]') && element.getClientRects().length) focusable.push(element); if (element.shadowRoot) collect(element.shadowRoot); collect(element); } };
      if (scope) collect(scope);
      let active = document.activeElement; while (active instanceof HTMLElement && active.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first) { e.preventDefault(); return; }
      if (e.shiftKey && (active === first || active === scope || !focusable.includes(active as HTMLElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (active === last || active === scope || !focusable.includes(active as HTMLElement))) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onPointer, true);
    sheet?.addEventListener("focusin", onFocus);
    return () => { window.removeEventListener("keydown", onKey, true); window.removeEventListener("pointerdown", onPointer, true); sheet?.removeEventListener("focusin", onFocus); if (previous?.isConnected) previous.focus({ preventScroll: true }); };
  }, []);
  useEffect(() => { root.current?.focus(); }, [title]);
  return <div className="album-backdrop">
    <section ref={root} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={titleId} className={`album-dialog ${wide ? "" : "album-dialog-small"}`}>
      <header className="album-dialog-head">
        <div><span className="album-eyebrow">{eyebrow}</span><h1 id={titleId}><MorphText text={title}/></h1></div>
        <button className={backLabel ? "album-back-button" : "album-icon-button"} aria-label={backLabel ?? "关闭窗口"} onClick={onClose}>{backLabel ? <><span aria-hidden="true">←</span>{backLabel}</> : "×"}</button>
      </header>
      {children}
    </section>
  </div>;
}

function PhotoSketch() {
  return <svg viewBox="0 0 160 130" className="album-empty-drawing" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M28 24 126 16 134 109 36 116Z" fill="#fffdf6"/><path d="m36 19 3-12 39 3-2 17" fill="#e5dfd0" strokeWidth="1"/>
    <path d="m42 37 71-6 5 58-71 5Z" fill="#f0d9ce"/><path d="m47 86 21-27 18 15 13-22 18 30"/><circle cx="64" cy="49" r="6"/>
    <path d="M11 65 4 59m13-5-2-9m123 83 9-4m-6-11 10 3M69 104l29-2" strokeLinecap="round"/>
  </svg>;
}

type PanelProps = {
  memories: Memory[];
  profile: AlbumProfile;
  initialRoom: RoomId | "all";
  startNew?: boolean;
  initialMemoryId?: string | null;
  initialKind?: "photo" | "letter";
  initialSceneId?: string;
  scenes?: LifeScene[];
  detailBackLabel?: string;
  refresh: () => Promise<void>;
  initialPhotoId?: string;
  onGoScene?: (id: string) => void;
  onClose: () => void;
  onSave: (memory: Memory) => Promise<void>;
  onNotes: (room: RoomId) => void;
};

function freshMemory(room: RoomId | "all", profile: AlbumProfile): Memory {
  return { id: newId(), room: room === "all" ? "bedroom" : room, title: "", date: today(), place: "", author: profile.names[0], story: "", photos: [], createdAt: Date.now(), updatedAt: Date.now() };
}

export default function AlbumPanel({ memories, profile, initialRoom, startNew = false, initialMemoryId = null, initialKind, initialSceneId, scenes = [], detailBackLabel, refresh, initialPhotoId, onGoScene, onClose, onSave, onNotes }: PanelProps) {
  const [filter, setFilter] = useState<RoomId | "all">(initialRoom);
  const [trash, setTrash] = useState(false);
  const [selected, setSelected] = useState<string | null>(initialMemoryId);
  const partnerSlot=typeof document!=="undefined" && !!document.querySelector('[data-pair-slot="1"]');
  const makeMemory = (room: RoomId | "all") => ({ ...freshMemory(room, profile), author:profile.names[partnerSlot?1:0], kind: initialKind ?? "photo", ...(initialKind === "letter" ? { roseSeal: true } : {}), sceneId: initialSceneId, recipient: initialKind === "letter" ? profile.names[partnerSlot?0:1] : undefined });
  const [draft, setDraft] = useState<Memory | null>(() => startNew ? makeMemory(initialRoom) : null);
  const [dust, setDust] = useState<{ blob: Blob; rect: { x: number; y: number; width: number; height: number } } | null>(null);
  const [removed, setRemoved] = useState<{ photo: AlbumPhoto; index: number } | null>(null);
  useEffect(() => { if (removed) document.querySelector<HTMLButtonElement>(".photo-remove-undo button")?.focus({ preventScroll: true }); }, [removed]);
  const [processing, setProcessing] = useState(false);
  const [importBatch, setImportBatch] = useState<PhotoImportBatch | null>(null);
  const [celebrate, setCelebrate] = useState("");
  useEffect(() => { if (!celebrate) return; const timer = setTimeout(() => setCelebrate(""), 2600); return () => clearTimeout(timer); }, [celebrate]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [discard, setDiscard] = useState(false);
  const [dirty, setDirty] = useState(false);
  const initialPhotos = memories.find(m => m.id === initialMemoryId)?.photos;
  const [slide, setSlide] = useState(() => Math.max(0, initialPhotos?.findIndex(p => p.id === initialPhotoId) ?? 0));
  const [backId, setBackId] = useState<string | undefined>(initialPhotoId);
  const [expanded, setExpanded] = useState(false);
  const [photoMode, setPhotoMode] = useState<"ink" | "stack" | "reveal" | "plain">("ink");
  const [share, setShare] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<"title" | "date" | "story", string>>>({});
  const [notice, setNotice] = useState<{ message: string; undo?: Memory } | null>(null);
  const titleInput = useRef<HTMLInputElement>(null);
  const dateInput = useRef<HTMLButtonElement>(null);
  const storyInput = useRef<HTMLTextAreaElement>(null);
  const formId = useId();
  const galleryScroll = useRef(0);
  const grid = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const room = ALBUM_ROOMS.find(room => room.id === filter);
  const visible = memories.filter(memory => Boolean(memory.deletedAt) === trash && (filter === "all" || memory.room === filter) && (!initialKind || (memory.kind ?? "photo") === initialKind));
  const current = memories.find(memory => memory.id === selected);
  const slideTo = (index: number) => {
    if (!current) return;
    const next = Math.max(0, Math.min(current.photos.length - 1, index));
    if (next !== slide) setSlide(next);
  };
  const backToGallery = () => {
    if (detailBackLabel && current?.id === initialMemoryId) {
      onClose();
      return;
    }
    changeView(() => { setSelected(null); setExpanded(false); setError(""); });
  };
  useEffect(() => {
    if (!selected && !draft && grid.current) grid.current.closest<HTMLElement>(".album-dialog")?.scrollTo({ top: galleryScroll.current });
  }, [selected, draft]);
  useEffect(() => {
    if (selected || draft) document.querySelector<HTMLElement>(".album-dialog")?.scrollTo({ top: 0, behavior: "instant" });
  }, [selected, Boolean(draft), expanded]);
  useEffect(() => {
    if (!notice || notice.undo) return;
    const timer = window.setTimeout(() => setNotice(null), 4500);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    if (!current || draft || discard || share || backId) return;
    const onKey = (event: KeyboardEvent) => {
      const target = (event.composedPath()[0] ?? event.target) as HTMLElement;
      if (event.defaultPrevented || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey || current.kind === "letter" || current.photos.length < 2 || target?.closest("input, textarea, select")) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        slideTo(slide + (event.key === "ArrowRight" ? 1 : -1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, draft, discard, slide, share, backId]);
  useEffect(() => {
    if (discard) document.querySelector<HTMLElement>(".discard-overlay button")?.focus();
  }, [discard]);
  const leave = () => {
    if (busy) return;
    if (discard) { setDiscard(false); return; }
    if (expanded) { changeView(() => setExpanded(false)); return; }
    if (draft && dirty) { setDiscard(true); return; }
    if (draft) { changeView(() => { setDraft(null); setError(""); setFieldErrors({}); }); return; }
    if (selected) { backToGallery(); return; }
    onClose();
  };
  const edit = (memory?: Memory) => {
    changeView(() => {
      setDraft(memory ? { ...memory, photos: [...memory.photos] } : makeMemory(filter));
      setRemoved(null);
      setImportBatch(null);
      setDirty(false); setSlide(0); setExpanded(false); setError(""); setFieldErrors({}); setNotice(null);
    });
  };
  function patch(values: Partial<Memory>) {
    setDraft(value => value ? { ...value, ...values } : value); setDirty(true); setError("");
    setFieldErrors(previous => {
      const next = { ...previous };
      if (values.title !== undefined) delete next.title;
      if (values.date !== undefined) delete next.date;
      if (values.story !== undefined || values.photos?.length) delete next.story;
      return next;
    });
  }

  async function addPhotos(files: File[]) {
    if (!draft || busy || !files.length) return;
    if (draft.photos.length + files.length > MAX_PHOTOS) { setError(`每段回忆最多放 ${MAX_PHOTOS} 张照片，可以另建一段回忆。`); return; }
    setBusy(true); setProcessing(true); setError("");
    const result = preparePhotos(files);
    setImportBatch({ id: newId(), files, result });
    try { const photos = await result; patch({ photos: [...draft.photos, ...photos] }); }
    catch (error) { setError(error instanceof Error ? error.message : "照片处理失败，请重试。"); }
    finally { setBusy(false); setProcessing(false); if (fileInput.current) fileInput.current.value = ""; }
  }

  async function save() {
    if (!draft || busy) return;
    const invalid: typeof fieldErrors = {};
    if (!draft.title.trim()) invalid.title = "给这一页起个名字，方便以后找到它。";
    if (!isDate(draft.date)) invalid.date = "选一个有效的回忆日期。";
    if (!draft.photos.length && !draft.story.trim()) invalid.story = "放一张照片，或者写一句想记住的话。";
    setFieldErrors(invalid);
    if (Object.keys(invalid).length) {
      const field = (invalid.title ? titleInput : invalid.date ? dateInput : storyInput).current;
      field?.focus({ preventScroll: true });
      field?.scrollIntoView({ block: "center", inline: "nearest" });
      return;
    }
    setBusy(true); setError("");
    try {
      await onSave({ ...draft, title: draft.title.trim(), story: draft.story.trim(), place: draft.place.trim(), updatedAt: Date.now() });
      changeView(() => {
        setFilter(draft.room);
        setSelected(draft.id); setSlide(0); setDraft(null); setDirty(false);
        setNotice({ message: `已收进「${ALBUM_ROOMS.find(room => room.id === draft.room)?.name}」，这一刻留住了。` });
        setCelebrate(draft.kind === "letter" ? "这封心事，收好了" : "这一刻，住进我们的世界");
      });
    } catch (error) { setError(error instanceof Error ? error.message : "保存失败。浏览器空间可能已满，请先导出备份。"); }
    finally { setBusy(false); }
  }

  async function moveToTrash(memory: Memory, restore = false) {
    setBusy(true); setError("");
    try {
      await onSave({ ...memory, deletedAt: restore ? undefined : Date.now(), updatedAt: Date.now() });
      if (!restore && memory.photos[0]) {
        const image = document.querySelector(".memory-main-photo, .photo-effect-stage");
        if (image) { const r = image.getBoundingClientRect(); setDust({ blob: memory.photos[Math.min(slide, memory.photos.length - 1)].blob, rect: { x: r.x, y: r.y, width: r.width, height: r.height } }); }
      }
      changeView(() => {
        setSelected(null); setExpanded(false);
        setNotice({ message: restore ? "回忆已经放回相册。" : "这段回忆暂时收起来了。", undo: memory });
      });
    } catch { setError("操作未完成，请重试。"); }
    finally { setBusy(false); }
  }

  async function undoMove() {
    if (!notice?.undo || busy) return;
    setBusy(true);
    try {
      const memory = { ...notice.undo, updatedAt: Date.now() };
      await onSave(memory);
      changeView(() => { setFilter(memory.room); setTrash(Boolean(memory.deletedAt)); setNotice({ message: "已撤销，回忆还在原来的位置。" }); });
    } catch { setError("撤销没有完成，请重试。"); }
    finally { setBusy(false); }
  }

  const errorNode = error && <p className="album-error" role="alert">{error}</p>;
  const backPhoto = current?.photos.find(p => p.id === backId);
  if (backPhoto && current && !current.deletedAt) return <PhotoBack key={backPhoto.id} memoryId={current.id} title={current.title} photo={backPhoto} names={profile.names} refresh={refresh} close={() => setBackId(undefined)}/>;
  if (share && current) return <SharePanel profile={profile} memories={memories} world={{ scenes, night: false }} initial={{ kind: "memory", id: current.id }} onClose={() => setShare(false)}/>;
  return <AlbumDialog title={draft ? draft.kind === "letter" ? "把想说的话，写进信里" : (memories.some(memory => memory.id === draft.id) ? "再写一点我们的故事" : "留住这一刻") : current ? current.title : initialKind === "letter" ? "我们的信笺抽屉" : room ? room.spot : "我们的回忆相册"} eyebrow={draft ? "A MOMENT TO KEEP" : "OUR LITTLE ARCHIVE"} onClose={leave} backLabel={draft ? selected ? "回到回忆" : "回到相册" : expanded ? "收起大图" : current ? detailBackLabel ?? "回到相册" : undefined}>
    {draft ? <form className="memory-editor" noValidate aria-busy={busy} id={formId} onSubmit={event => { event.preventDefault(); void save(); }}>
      <div className="memory-photo-editor">
        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden aria-label="选择回忆照片" onChange={event => void addPhotos(Array.from(event.target.files ?? []))} />
        {draft.photos.length ? <div className="editor-photo-grid">{draft.photos.map((photo, index) => <div key={photo.id} className="editor-photo">
          <LocalImage photo={photo} alt={`回忆照片 ${index + 1}`} />
          <PeelCorner label={`移除照片 ${index + 1}`} disabled={busy} onRemove={element => { const image = element.querySelector("img"); if (image) { const r = image.getBoundingClientRect(); setDust({ blob: photo.blob, rect: { x: r.x, y: r.y, width: r.width, height: r.height } }); } setRemoved({ photo, index }); patch({ photos: draft.photos.filter(value => value.id !== photo.id) }); }} />
          {index === 0 && <span className="photo-cover-tag">房间封面</span>}
          {index > 0 && <button type="button" className="set-cover" disabled={busy} onClick={() => patch({ photos: [photo, ...draft.photos.filter(value => value.id !== photo.id)] })}>设为封面</button>}
        </div>)}</div> : <div className="photo-upload-empty"><PhotoSketch /><p>让照片住进我们的小屋</p><span>也可以只写一段文字，留一张小纸条。</span></div>}
        <button type="button" className="album-button secondary" disabled={busy || draft.photos.length >= MAX_PHOTOS} onClick={() => fileInput.current?.click()}>{busy ? "正在处理…" : "+ 选择照片"}</button>
        {importBatch && <PhotoImportFeedback batch={importBatch} processing={processing}/>}
        {removed && <div className="photo-remove-undo" role="status">照片已从这一页取下。<button type="button" className="album-text-button" disabled={busy || draft.photos.length >= MAX_PHOTOS} onClick={() => { const photos = [...draft.photos]; photos.splice(removed.index, 0, removed.photo); patch({ photos }); setRemoved(null); }}>撤销</button></div>}
        <p className="album-help">JPG / PNG / WebP · 每段最多 12 张<br />照片会缩小到适合相册的尺寸，原文件不受影响。</p>
        <RoomPicker value={draft.room} onChange={room => patch({ room })} disabled={busy} />
      </div>
      <fieldset disabled={busy} className="memory-fields">
        <label>回忆的名字<input ref={titleInput} autoComplete="off" maxLength={60} required aria-invalid={Boolean(fieldErrors.title)} aria-describedby={fieldErrors.title ? `${formId}-title-error` : undefined} value={draft.title} onChange={e => patch({ title: e.target.value })} placeholder={draft.room === "cinema" ? "那天一起看的电影名" : draft.room === "walk" ? "给这次散步起个名字" : "比如：和你一起看过的那场日落"} />{fieldErrors.title && <span id={`${formId}-title-error`} className="field-error">{fieldErrors.title}</span>}</label>
        <div className="field-row"><DateField label="哪一天" buttonRef={dateInput} invalid={Boolean(fieldErrors.date)} error={fieldErrors.date} value={draft.date} onChange={date => patch({ date })} /><label><span className="field-label-line">在哪里 <small className="field-optional">选填</small></span><input maxLength={60} value={draft.place} onChange={e => patch({ place: e.target.value })} placeholder={draft.room === "cinema" ? "哪家影院，几排几座" : draft.room === "walk" ? "一起走过的那条街" : "家里，或世界的某个角落"} /></label></div>
        <AuthorPicker names={profile.names} value={draft.author} onChange={author => patch({ author })} />
        {draft.kind === "letter" && <label>写给谁<input maxLength={30} value={draft.recipient ?? ""} placeholder={profile.names[1]} onChange={e => patch({ recipient: e.target.value })}/></label>}
        <fieldset className="memory-choice-group"><legend>安放在哪个生活场景</legend><div className="scene-link-choices"><button type="button" aria-pressed={!draft.sceneId} onClick={() => patch({ sceneId: undefined })}>先收进抽屉</button>{scenes.map(s => <button type="button" key={s.id} aria-pressed={draft.sceneId === s.id} onClick={() => patch({ sceneId: s.id, room: s.room })}>{s.name}</button>)}</div>{!scenes.length && <p className="album-help">搭建一个生活场景后，就可以把这页回忆安放进去。</p>}</fieldset>
        {draft.photos.length > 0 && <fieldset className="memory-choice-group"><legend>照片的展示画幅</legend><div className="scene-link-choices">{([['original','完整照片'],['square','方形相框'],['portrait','竖幅相框']] as const).map(([value, label]) => <button key={value} type="button" aria-pressed={(draft.photoSize ?? "original") === value} onClick={() => patch({ photoSize: value })}>{label}</button>)}</div><p className="album-help">只调整展示画幅，保留完整照片。</p></fieldset>}
        <label>{draft.kind === "letter" ? "信里的话" : "那天的故事"}<textarea ref={storyInput} rows={draft.kind === "letter" ? 10 : 5} className={draft.kind === "letter" ? "letter-writing" : ""} maxLength={10000} aria-invalid={Boolean(fieldErrors.story)} aria-describedby={fieldErrors.story ? `${formId}-story-error` : undefined} value={draft.story} onChange={e => patch({ story: e.target.value })} placeholder={draft.kind === "letter" ? "亲爱的，今天想和你说……" : "照片之外，还有什么想记住的？"} />{fieldErrors.story && <span id={`${formId}-story-error`} className="field-error">{fieldErrors.story}</span>}</label>
        {draft.kind === "letter" && (
          <label className="rose-seal-option">
            <input type="checkbox" checked={hasRoseSeal(draft)} onChange={event => patch({ roseSeal: event.target.checked })} />
            添加玫瑰封印
          </label>
        )}
        {errorNode}
      </fieldset>
      <div className="editor-save-bar"><span className="editor-save-hint">{dirty ? "这一页还没保存" : "慢慢写，留住你想记住的"}</span><div className="album-actions"><button type="button" className="album-text-button" disabled={busy} onClick={leave}>先不写了</button><button className="album-button" disabled={busy} type="submit">{busy ? "正在收好…" : "保存这段回忆"}</button></div></div>
    </form> : current ? <div className={`memory-detail ${expanded ? "photo-expanded" : ""} photo-frame-${current.photoSize ?? "original"}`}>
      <div className="memory-viewer">
        {current.kind === "letter" ? <LetterReader key={current.id} memory={current}/> : current.photos.length ? expanded ? <>
          <button className="photo-expand-button" aria-label={expanded ? "收起照片大图" : "放大查看照片"} onClick={() => changeView(() => setExpanded(!expanded))}><LocalImage photo={current.photos[Math.min(slide, current.photos.length - 1)]} alt={`${current.title} · 第 ${slide + 1} 张`} className="memory-main-photo" shared /><span className="photo-expand-hint" aria-hidden="true">{expanded ? "↙ 收起" : "↗ 看大图"}</span></button>
          <div className="photo-pagination"><button aria-label="上一张照片" disabled={slide === 0} onClick={() => slideTo(slide - 1)}>←</button><span aria-live="polite">{slide + 1} / {current.photos.length}</span><button aria-label="下一张照片" disabled={slide === current.photos.length - 1} onClick={() => slideTo(slide + 1)}>→</button></div>
          {current.photos.length > 1 && <div className="photo-thumbnails" aria-label="选择照片">{current.photos.map((photo, index) => <button key={photo.id} aria-label={`查看第 ${index + 1} 张照片`} aria-pressed={index === slide} onClick={() => slideTo(index)}><LocalImage photo={photo} alt="" /></button>)}</div>}
        </> : <PhotoBrowser key={current.id} photos={current.photos} title={current.title} index={slide} onIndex={setSlide} onExpand={() => changeView(() => setExpanded(true))} frame={current.photoSize} mode={photoMode} onMode={setPhotoMode}/> : <div className="memory-letter"><span>写给我们的</span><p>{current.story}</p><span>♡</span></div>}
        {current.kind !== "letter" && current.photos.length > 0 && !current.deletedAt && <button className="photo-back-corner" onClick={() => setBackId(current.photos[Math.min(slide, current.photos.length-1)].id)}>翻看照片背面 ↗</button>}
      </div>
      <div className="memory-detail-text" hidden={expanded}><span className="album-eyebrow">{ALBUM_ROOMS.find(room => room.id === current.room)?.name}</span><h2>{current.title}</h2><p className="memory-when">{current.date.replaceAll("-", ".")}{current.place && ` · ${current.place}`}</p>{current.kind !== "letter" && current.photos.length > 0 && <HeartSelection><p className="memory-story">{current.story || "有你在的画面，本身就是故事。"}</p></HeartSelection>}<p className="memory-signature">— {current.author} 记下的</p>
        {onGoScene && scenes.filter(scene => sceneIncludesMemory(scene, current)).map(scene =>
          <button key={scene.id} className="scene-return-link" onClick={() => onGoScene(scene.id)}>去「{scene.name}」 ↗</button>
        )}
        {errorNode}
        <div className="album-actions detail-actions"><button className="album-text-button" onClick={backToGallery}>← {detailBackLabel ?? "回到相册"}</button>{!current.deletedAt && <button className="album-button secondary" disabled={busy} onClick={() => edit(current)}>编辑回忆</button>}</div>
        <button className="album-text-button muted" disabled={busy} onClick={() => void moveToTrash(current, Boolean(current.deletedAt))}>{current.deletedAt ? "放回相册" : "移到回收站"}</button>
        {!current.deletedAt && <button className="share-memory-trigger" onClick={() => setShare(true)}>把这一页带给你 ↗</button>}
      </div>
    </div> : <>
      <div className="album-toolbar"><div className="album-tabs" aria-label="按房间筛选"><button aria-pressed={filter === "all"} onClick={() => changeView(() => setFilter("all"))}>全部</button>{ALBUM_ROOMS.map(room => <button key={room.id} aria-pressed={filter === room.id} onClick={() => changeView(() => setFilter(room.id))}>{room.name}</button>)}</div><button className="album-text-button" onClick={() => changeView(() => setTrash(!trash))}>{trash ? "返回相册" : "回收站"}</button></div>
      <div className="album-summary"><p>{trash ? "暂时收起的回忆，随时可以放回来。" : room?.theme ?? "那些一起走过的日子，都有了安放的地方。"}<span>{visible.length} 段回忆</span></p>{!trash && <button className="album-button" onClick={() => edit()}>{initialKind === "letter" ? "＋ 写一封信" : "＋ 添加回忆"}</button>}</div>
      {errorNode}
      {visible.length ? <div className="album-grid" ref={grid}>{visible.map((memory, index) => <button className="memory-card" key={memory.id} style={{ rotate: `${index % 2 ? 1.2 : -1}deg` }} onClick={event => { galleryScroll.current = event.currentTarget.closest<HTMLElement>(".album-dialog")?.scrollTop ?? 0; changeView(() => { setSelected(memory.id); setSlide(0); setExpanded(false); setError(""); setNotice(null); }); }}>
        <span className="memory-tape" />{hasRoseSeal(memory) ? <span className="memory-card-letter">玫瑰封印 · 待拆</span> : memory.photos[0] ? <LocalImage photo={memory.photos[0]} alt={memory.title} shared /> : <span className="memory-card-letter">{memory.story}</span>}
        <span className="memory-card-date">{memory.date.replaceAll("-", ".")}{memory.photos.length > 1 && <span>{memory.photos.length} 张</span>}</span><strong>{memory.title}</strong><span className="memory-card-meta">{memory.place || ALBUM_ROOMS.find(room => room.id === memory.room)?.name} · {memory.author}</span>
      </button>)}</div> : <div className="album-empty"><PhotoSketch /><h2>{trash ? "每段回忆都好好地收着" : "第一段回忆，从这里开始"}</h2><p>{trash ? "回收站里暂时没有内容。" : "一张合照、一顿晚餐，或者一个想留住的瞬间。"}</p>{!trash && <button className="album-button" onClick={() => edit()}>收藏我们的第一刻</button>}</div>}
      <footer className="album-panel-footer"><span>{typeof document!=="undefined" && document.querySelector("[data-pair-room]") ? "双人小屋 · 自动同步" : "仅保存在当前浏览器 · 记得导出备份"}</span>{filter !== "all" && !trash && <button className="album-text-button" onClick={() => onNotes(filter)}>原来的小纸条 ↗</button>}</footer>
    </>}
    {notice && <div className="album-notice"><p role="status">{notice.message}</p>{notice.undo && <button disabled={busy} onClick={() => void undoMove()}>{busy ? "正在放回…" : "撤销"}</button>}<button className="notice-dismiss" aria-label="关闭提示" onClick={() => setNotice(null)}>×</button></div>}
    {dust && <PhotoDust blob={dust.blob} rect={dust.rect} onDone={() => setDust(null)}/>}
    {celebrate && <BuildCelebration title={celebrate}/>}
    {discard && <div className="discard-overlay"><div role="alertdialog" aria-modal="true" aria-labelledby="discard-title"><h2 id="discard-title">这段回忆还没保存</h2><p>要继续编辑，还是放下这次修改？</p><div className="album-actions"><button className="album-button secondary" onClick={() => setDiscard(false)}>继续编辑</button><button className="album-button" onClick={() => { setDiscard(false); setDraft(null); setDirty(false); setError(""); }}>放弃本次修改</button></div></div></div>}
  </AlbumDialog>;
}

export function AlbumSettings({ profile, onSave, onClose }: { profile: AlbumProfile; onSave: (profile: AlbumProfile) => Promise<void>; onClose: () => void }) {
  const [draft, setDraft] = useState<AlbumProfile>({ ...profile, names: [...profile.names] });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return <AlbumDialog title="给小屋写上我们的名字" eyebrow="MAKE IT OURS" onClose={() => { if (!busy) onClose(); }} wide={false}>
    <form className="settings-form" onSubmit={async event => {
      event.preventDefault(); setBusy(true); setError("");
      try { await onSave({ title: draft.title.trim(), names: [draft.names[0].trim(), draft.names[1].trim()], anniversary: draft.anniversary }); onClose(); }
      catch { setError("设置保存失败，请检查浏览器存储空间后重试。"); }
      finally { setBusy(false); }
    }}><fieldset disabled={busy} className="memory-fields">
      <label>小屋的名字<input value={draft.title} maxLength={30} required pattern=".*\S.*" onChange={e => setDraft({ ...draft, title: e.target.value })} /></label>
      <div className="field-row"><label>你的名字<input maxLength={12} required pattern=".*\S.*" value={draft.names[0]} onChange={e => setDraft({ ...draft, names: [e.target.value, draft.names[1]] })} /></label><label>另一半的名字<input maxLength={12} required pattern=".*\S.*" value={draft.names[1]} onChange={e => setDraft({ ...draft, names: [draft.names[0], e.target.value] })} /></label></div>
      <DateField label="在一起的那一天" max={today()} value={draft.anniversary} onChange={anniversary => setDraft({ ...draft, anniversary })} />
      <p className="album-help">名字会印在封面上，纪念日会变成小屋里的天数。<br />在一起的当天算作第 1 天。</p>
      {error && <p className="album-error" role="alert">{error}</p>}
      <button className="album-button" type="submit">{busy ? "正在保存…" : "把名字写在小屋上"}</button>
    </fieldset></form>
  </AlbumDialog>;
}
