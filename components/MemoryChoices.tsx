"use client";

import { useId, useState } from "react";
import { ALBUM_ROOMS, type RoomId } from "@/lib/album";

/** A paper-room miniature, sharing the book's flat ink and pastel vocabulary. */
function RoomSketch({ room }: { room: RoomId }) {
  if (room === "cinema" || room === "walk") return <img src={`/places/${room}.webp`} alt="" style={{width:"100%", height:"100%", objectFit:"contain"}}/>;
  return <svg viewBox="0 0 100 82" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <path d="M12 26 49 9 87 27v36L49 78 12 61Z" fill="var(--room-wash)" stroke="none" />
    <path d="M12 61V26L49 9l38 18v36L49 78ZM49 10v37M13 61l36-14 37 16" opacity=".5" />
    {room === "bedroom" && <>
      <path d="m27 44 24-10 21 10-25 11Z" fill="#fffaf3"/><path d="M27 44v13l20 10 25-11V44M47 55v12" fill="#dcd4eb"/>
      <path d="m29 47 20-8 10 5-20 9Z" fill="#fffaf3"/><path d="m51 22 11 5v9l-11-5Z" fill="#f4ddc3"/>
      <path d="m22 31 15-7v11l-15 7ZM29 28v11m-6-4 13-6"/>
    </>}
    {room === "bathroom" && <>
      <ellipse cx="64" cy="31" rx="10" ry="14" transform="rotate(-18 64 31)" fill="#e1ebed"/>
      <path d="m53 48 14-6 12 6-15 6Z" fill="#fffaf3"/><path d="M54 49v13l10 5 14-6V49M64 54v13" fill="#deddd0"/>
      <path d="m22 36 14-6v16l-14 6Z" fill="#f0d4ce"/><path d="m27 29 5-2"/>
    </>}
    {room === "kitchen" && <>
      <path d="m22 33 18-8v33l-18 8Z" fill="#e3e8e4"/><path d="m22 45 18-8M35 32v6m0 6v8"/>
      <path d="m50 45 23 10 9-4-24-10Z" fill="#edcfac"/><path d="M50 45v18l23 10 9-4V51M73 55v18" fill="#f5e9d8"/>
      <path d="m61 48 8 3m-13 6 4 2"/><path d="m27 35 7-3v6l-7 3Z" fill="#edc9c3"/>
    </>}
    {room === "balcony" && <>
      <path d="M18 51v12l31 13 32-13V48M18 51l31 13 32-16M49 64v12m-20-8V56m10 16V60m20 12V59m11 9V54"/>
      <path d="m34 46 14-6 13 7v12l-13 6-14-6Z" fill="#e9d3ce"/><path d="m34 46 14 7 13-6M48 53v12"/>
      <path d="m66 40 11 4-3 10-6-2Z" fill="#eac9aa"/><path d="M71 43V29m0 9c-11 0-11-10-3-5m3 0c10 0 12-12 4-7" fill="#d9e4c8"/>
      <path d="M54 18v8m-4-4h8" opacity=".65"/>
    </>}
  </svg>;
}

export function RoomPicker({ value, onChange, disabled = false }: { value: RoomId; onChange: (room: RoomId) => void; disabled?: boolean }) {
  const group = useId();
  const [expanded, setExpanded] = useState(false);
  const room = ALBUM_ROOMS.find(room => room.id === value)!;
  return <fieldset className="memory-choice-group room-picker-collapsible" data-expanded={expanded} disabled={disabled}>
    <legend>让这段回忆住在哪里？</legend>
    <button className={`room-picker-summary room-choice-${value}`} type="button" aria-expanded={expanded} aria-controls={`${group}-choices`} onClick={() => setExpanded(!expanded)}><span className="room-choice-art"><RoomSketch room={value} /></span><span><strong>{room.name}</strong><small>{room.spot}</small></span><span className="room-picker-toggle">{expanded ? "收起选择" : "换个房间"}<span aria-hidden="true">{expanded ? "⌃" : "⌄"}</span></span></button>
    <div className="room-choice-grid" id={`${group}-choices`}>{ALBUM_ROOMS.map(room => <label key={room.id} className={`room-choice room-choice-${room.id}`}>
      <input type="radio" name={group} value={room.id} checked={value === room.id} onChange={() => onChange(room.id)} />
      <span className="room-choice-surface">
        <span className="room-choice-art"><RoomSketch room={room.id} /></span>
        <span className="room-choice-copy"><strong>{room.name}</strong><span>{room.spot}</span></span>
        <span className="room-choice-check" aria-hidden="true"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m3 8 3 3 7-7" /></svg></span>
      </span>
    </label>)}</div>
    <p className="room-choice-note" role="status" aria-live="polite">保存后，这段回忆会留在「{room.name}」。</p>
  </fieldset>;
}

export function AuthorPicker({ names, value, onChange }: { names: string[]; value: string; onChange: (name: string) => void }) {
  const group = useId();
  return <fieldset className="memory-choice-group author-choice-group"><legend>这一页，是谁留下的？</legend>
    <div className="author-choices">{Array.from(new Set([...names, value])).map((name, index) => <label className={`author-choice author-choice-${index % 2}`} key={name}>
      <input type="radio" name={group} value={name} checked={name === value} onChange={() => onChange(name)} />
      <span className="author-choice-surface"><span className="author-monogram" aria-hidden="true">{Array.from(name)[0]}</span><span>{name}</span><svg className="author-check" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="m3 8 3 3 7-7" /></svg></span>
    </label>)}</div>
  </fieldset>;
}
