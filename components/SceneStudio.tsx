"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ALBUM_ROOMS, isDate, newId, today, type Memory, type RoomId } from "@/lib/album";
import { SCENE_COLORS, type LifeScene, type SceneObject } from "@/lib/world";
import { AlbumDialog } from "./Album";
import { BlobImage } from "./WorldEffects";
import MemoryLinkPicker from "./MemoryLinkPicker";
import ResizeHandles from "./ResizeHandles";
import DateField from "./DateField";
import ElasticStudio from "./ElasticStudio";

export function SceneStage({ scene, memories, editing = false, selected, onSelect, onMove, onResize, onOpen }: { scene: LifeScene; memories: Memory[]; editing?: boolean; selected?: string; onSelect?: (id: string) => void; onMove?: (id: string, x: number, y: number) => void; onResize?: (id: string, values: Pick<SceneObject, "x" | "y" | "scale">) => void; onOpen?: (memory: Memory) => void }) {
  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; pointer: number; button: HTMLButtonElement; x: number; y: number; originalX: number; originalY: number; moved: boolean } | null>(null);
  const move = useRef(onMove); move.current = onMove;
  const cancelDrag = () => { const d = drag.current; if (!d) return; drag.current = null; delete d.button.dataset.sceneDragging; move.current?.(d.id, d.originalX, d.originalY); if (d.button.hasPointerCapture(d.pointer)) d.button.releasePointerCapture(d.pointer); };
  useEffect(() => { window.addEventListener("blur", cancelDrag); window.addEventListener("unfold-cancel-gesture", cancelDrag); return () => { window.removeEventListener("blur", cancelDrag); window.removeEventListener("unfold-cancel-gesture", cancelDrag); }; }, []);
  const reference = memories.find(memory => memory.id === scene.referenceMemoryId && !memory.deletedAt);
  return <div className={`life-scene-stage ${editing ? "scene-is-editing" : ""}`} ref={board} style={{ "--scene-wall": scene.wall, "--scene-floor": scene.floor } as CSSProperties}>
    {scene.room === "cinema" || scene.room === "walk" ? <img className="scene-architecture scene-place-art" src={`/places/${scene.room}.webp`} alt={scene.room === "cinema" ? "并排座椅与银幕的折纸电影院" : "长椅、路灯和街角小店的折纸小路"}/> : <svg viewBox="0 0 600 480" className="scene-architecture" aria-hidden="true"><ellipse cx="300" cy="421" rx="218" ry="25" fill="#635242" opacity=".08"/><path d="M65 135 298 34 535 136v241L300 470 65 373Z" fill="var(--scene-wall)"/><path d="m65 373 233-96 237 100-235 93Z" fill="var(--scene-floor)"/><path d="M65 373V135L298 34l237 102v241L300 470ZM298 34v243M65 373l233-96 237 100" stroke="#716174" strokeWidth="2" fill="none"/><path d="m92 161 113-48v116L92 278ZM148 138v116m-55-40 112-48" fill="#edf1eb" stroke="#948887" strokeWidth="2"/><path d="m352 132 105 43v64l-105-44Z" fill="#fffaf1" stroke="#948887"/><path d="m359 147 89 36m-89-15 66 28" stroke="#bcaaa0"/><path d="m104 385 201-82m-144 104 203-82m-145 103 203-82m-144 103 202-81" stroke="#a3927a" strokeWidth="1" opacity=".24"/></svg>}
    {reference?.photos[0] && (editing
      ? <div className="scene-reference"><BlobImage photo={reference.photos[0]} alt="场景参考照片" /></div>
      : <button type="button" className="scene-reference" data-scene-trigger="reference" aria-label={`打开参考照片「${reference.title}」`} onClick={() => onOpen?.(reference)}><BlobImage photo={reference.photos[0]} alt="" /></button>)}
    {scene.objects.map(object => {
      const linked = memories.find(memory => memory.id === object.memoryId && !memory.deletedAt);
      const icon = object.kind === "plant" ? <svg viewBox="0 0 80 100" aria-hidden="true"><path d="M25 65h32l-7 29H32Z" fill="#d4a787" stroke="#79615b"/><path d="M40 66V14m0 27C8 36 14 5 38 28m2 22C70 48 75 16 43 36" fill="#b3c4a1" stroke="#796b60" strokeWidth="2"/></svg> : object.kind === "rose" ? <svg viewBox="0 0 80 100" aria-hidden="true"><path d="M40 94V40m0 35C15 74 15 50 38 62" stroke="#70815d" strokeWidth="2" fill="#b4c39e"/><path d="M40 45C9 40 15 12 31 16 34 0 53 4 55 19 79 17 67 49 40 45Z" fill="#c48d91" stroke="#9d656e"/><path d="M40 36C22 29 36 14 48 24c9 10-8 18-12 6" fill="none" stroke="#9d656e"/></svg> : object.kind === "lamp" ? <svg viewBox="0 0 80 100" aria-hidden="true"><path d="M40 85V42M20 92h40L48 82H32Z" fill="#debb86" stroke="#8f785d"/><path d="m19 46 9-36h25l10 36Z" fill="#f2d797" stroke="#8f785d"/></svg> : object.kind === "letter" ? <span className="scene-envelope"><span>♡</span></span> : <BlobImage photo={linked?.photos[0]} alt="" />;
      return <div className={`scene-object object-${object.kind} ${selected === object.id ? "object-selected" : ""}`} key={object.id} style={{ left: `${object.x * 100}%`, top: `${object.y * 100}%`, width: `${object.scale * 16}%` }}><button type="button" className="scene-object-hit" data-scene-trigger={`object-${object.id}`} disabled={!editing && !linked} aria-label={editing ? `选择${object.kind === "photo" ? "相框" : object.kind === "letter" ? "信封" : object.kind === "plant" ? "绿植" : object.kind === "rose" ? "玫瑰" : "台灯"}` : linked ? `打开${linked.title}` : "场景摆件"} onPointerDown={event => {
        if (!editing || !event.isPrimary || event.button !== 0) return;
        event.preventDefault(); event.stopPropagation(); onSelect?.(object.id);
        drag.current = { id: object.id, pointer: event.pointerId, button: event.currentTarget, x: event.clientX, y: event.clientY, originalX: object.x, originalY: object.y, moved: false };
        event.currentTarget.dataset.sceneDragging = "true";
        event.currentTarget.focus({ preventScroll: true });
        event.currentTarget.setPointerCapture(event.pointerId);
      }} onPointerMove={event => {
        if (!drag.current || event.pointerId !== drag.current.pointer || !board.current) return;
        const bounds = board.current.getBoundingClientRect(); const d = drag.current;
        d.moved ||= Math.hypot(event.clientX - d.x, event.clientY - d.y) > 5;
        onMove?.(d.id, Math.max(.05, Math.min(.95, d.originalX + (event.clientX - d.x) / bounds.width)), Math.max(.05, Math.min(.95, d.originalY + (event.clientY - d.y) / bounds.height)));
      }} onPointerUp={event => { const d = drag.current; if (d && event.pointerId === d.pointer) { event.stopPropagation(); drag.current = null; delete event.currentTarget.dataset.sceneDragging; if (event.currentTarget.hasPointerCapture(d.pointer)) event.currentTarget.releasePointerCapture(d.pointer); } }} onPointerCancel={cancelDrag} onLostPointerCapture={() => { if (drag.current) cancelDrag(); }} onClick={event => { event.stopPropagation(); if (editing) onSelect?.(object.id); else if (linked) onOpen?.(linked); }}>{icon}</button>{editing && selected === object.id && <ResizeHandles object={object} onChange={values => onResize?.(object.id, values)}/>}</div>;
    })}
    <span className="scene-stage-label">{scene.name}<small>{scene.place || "属于我们的地方"}</small></span>
  </div>;
}

export default function SceneStudio({ initial, memories, onSave, onClose }: { initial?: LifeScene; memories: Memory[]; onSave: (scene: LifeScene) => Promise<void>; onClose: () => void }) {
  const [draft, setDraft] = useState<LifeScene>(() => initial ? structuredClone(initial) : { id: newId(), name: "我们的生活一角", room: "bedroom", date: today(), place: "", story: "", wall: SCENE_COLORS[0], floor: "#e5d6bd", objects: [{ id: newId(), kind: "plant", x: .32, y: .68, scale: 1 }, { id: newId(), kind: "rose", x: .7, y: .66, scale: .8 }], updatedAt: Date.now() });
  const [selected, setSelected] = useState<string | undefined>(draft.objects[0]?.id);
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false); const [compact, setCompact] = useState(false);
  const [invalid, setInvalid] = useState<"name" | "date" | null>(null);
  useEffect(() => { if (invalid && !compact) document.querySelector<HTMLElement>('.scene-controls [aria-invalid="true"]')?.focus(); }, [invalid, compact]);
  const [dirty, setDirty] = useState(false); const [discard, setDiscard] = useState(false);
  const cleanDraft = useRef(JSON.stringify(draft));
  const hasChanges = dirty && JSON.stringify(draft) !== cleanDraft.current;
  useEffect(() => { if (discard) document.querySelector<HTMLElement>(".discard-overlay button")?.focus(); }, [discard]);
  const object = draft.objects.find(item => item.id === selected);
  const patch = (values: Partial<LifeScene>) => { setDraft(d => ({ ...d, ...values })); setDirty(true); if (values.name !== undefined || values.date !== undefined) { setInvalid(null); setError(""); } };
  const changeObject = (values: Partial<SceneObject>) => patch({ objects: draft.objects.map(item => item.id === selected ? { ...item, ...values } : item) });
  const close = () => { if (busy) return; if (hasChanges && !discard) { setDiscard(true); return; } setDiscard(false); if (!hasChanges) onClose(); };
  return <AlbumDialog title={initial ? "再布置一下我们的地方" : "搭一个生活过的场景"} eyebrow="BUILD A PLACE OF US" onClose={close}>
    <ElasticStudio compact={compact}>
      <div className="scene-preview" inert={busy}><SceneStage scene={draft} memories={memories} editing selected={selected} onSelect={setSelected} onMove={(id, x, y) => { setDraft(d => ({ ...d, objects: d.objects.map(item => item.id === id ? { ...item, x, y } : item) })); setDirty(true); }} onResize={(id, values) => { setDraft(d => ({ ...d, objects: d.objects.map(item => item.id === id ? { ...item, ...values } : item) })); setDirty(true); }}/><p>拖动摆件布置 · 拖纸角缩放 · 也可用位置和尺寸滑块</p></div>
      <form noValidate className="scene-controls memory-fields" onSubmit={async event => { event.preventDefault(); if (busy) return; if (!draft.name.trim() || !isDate(draft.date)) { setInvalid(!draft.name.trim() ? "name" : "date"); setCompact(false); setError(!draft.name.trim() ? "给这个地方起个名字吧。" : "选一个有效的场景日期。"); return; } setBusy(true); try { await onSave({ ...draft, name: draft.name.trim(), updatedAt: Date.now() }); } catch (error) { setError(error instanceof Error ? error.message : "场景没有保存，请重试。"); } finally { setBusy(false); } }}>
        <button type="button" className="panel-collapse" aria-expanded={!compact} onClick={() => setCompact(!compact)}>{compact ? "展开布置面板 ⌃" : "收起布置面板 ⌄"}</button>
        <fieldset disabled={busy} className="scene-control-body" aria-label="场景布置选项" hidden={compact}><label>这个地方的名字<input value={draft.name} maxLength={60} required aria-invalid={invalid === "name"} onChange={e => patch({ name: e.target.value })} placeholder="比如：我们租住的第一间房" /></label><div className="field-row"><DateField label="哪一天" value={draft.date} invalid={invalid === "date"} onChange={date => patch({ date })} /><label>在哪里<input value={draft.place} maxLength={60} onChange={e => patch({ place: e.target.value })} /></label></div>
          <fieldset className="memory-choice-group"><legend>场景的主题</legend><div className="scene-template-options">{ALBUM_ROOMS.map(room => <button key={room.id} type="button" aria-pressed={draft.room === room.id} onClick={() => patch({ room: room.id as RoomId })}>{room.name}</button>)}</div></fieldset>
          {draft.room !== "cinema" && draft.room !== "walk" && <><fieldset className="memory-choice-group"><legend>墙纸颜色</legend><div className="scene-swatches">{SCENE_COLORS.map((color, i) => <button type="button" key={color} aria-label={`墙纸配色 ${i + 1}`} aria-pressed={draft.wall === color} style={{ background: color }} onClick={() => patch({ wall: color })}>{draft.wall === color && "✓"}</button>)}</div></fieldset>
          <fieldset className="memory-choice-group"><legend>地板颜色</legend><div className="scene-swatches">{SCENE_COLORS.map((color, i) => <button type="button" key={color} aria-label={`地板配色 ${i + 1}`} aria-pressed={draft.floor === color} style={{ background: color }} onClick={() => patch({ floor: color })}>{draft.floor === color && "✓"}</button>)}</div></fieldset></>}
          <div className="scene-add-objects"><span>放一件小物</span>{([['photo','相框'],['letter','信封'],['plant','绿植'],['rose','玫瑰'],['lamp','台灯']] as const).map(([kind, name]) => <button key={kind} type="button" disabled={draft.objects.length >= 30} onClick={() => { const item: SceneObject = { id: newId(), kind, x: .5, y: .6, scale: 1 }; patch({ objects: [...draft.objects, item] }); setSelected(item.id); }}>＋ {name}</button>)}</div>
          {object && <div className="object-inspector"><strong>布置选中的小物</strong><label>横向位置<input type="range" min=".05" max=".95" step=".01" value={object.x} onChange={e => changeObject({ x: +e.target.value })} /></label><label>纵向位置<input type="range" min=".05" max=".95" step=".01" value={object.y} onChange={e => changeObject({ y: +e.target.value })} /></label><label>物件尺寸<input type="range" min=".5" max="2" step=".05" value={object.scale} onChange={e => changeObject({ scale: +e.target.value })} /></label>
            {(object.kind === "photo" || object.kind === "letter") && <MemoryLinkPicker label={`关联一段${object.kind === "letter" ? "手写信" : "照片回忆"}`} value={object.memoryId} memories={memories.filter(m => !m.deletedAt && (object.kind === "letter" ? m.kind === "letter" : m.photos.length > 0))} onChange={memoryId => changeObject({ memoryId })}/>}
            <button type="button" className="album-text-button" onClick={() => { patch({ objects: draft.objects.filter(item => item.id !== selected) }); setSelected(undefined); }}>收起这个摆件</button></div>}
          <MemoryLinkPicker label="参考一段真实生活的照片" value={draft.referenceMemoryId} memories={memories.filter(m => !m.deletedAt && m.photos.length > 0)} onChange={referenceMemoryId => patch({ referenceMemoryId })}/><p className="album-help">先用真实照片留住场景，再手动布置成手绘小屋。</p>
          <label>关于这个地方<textarea rows={3} value={draft.story} maxLength={10000} onChange={e => patch({ story: e.target.value })} placeholder="那扇窗、那盏灯，和住在这里的我们。" /></label></fieldset>
        {error && <p role="alert" className="album-error">{error}</p>}<button className="album-button" disabled={busy} type="submit">{busy ? "正在搭好…" : "保存这个场景"}</button>
      </form>
    </ElasticStudio>
    {discard && <div className="discard-overlay"><div role="alertdialog" aria-label="场景还没保存"><h2>场景还没保存</h2><p>要继续布置，还是放下这次修改？</p><div className="album-actions"><button className="album-button secondary" onClick={() => setDiscard(false)}>继续布置</button><button className="album-button" onClick={onClose}>放弃修改</button></div></div></div>}
  </AlbumDialog>;
}
