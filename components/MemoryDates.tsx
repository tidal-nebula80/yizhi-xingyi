"use client";
import { useEffect, useId, useRef, useState } from "react";
import { DayPicker } from "react-day-picker";
import { zhCN } from "react-day-picker/locale";
import { AlbumDialog } from "./Album";
import { today, type Memory } from "@/lib/album";
import type { LifeScene } from "@/lib/world";

const keyOf = (d: Date) => [String(d.getFullYear()).padStart(4,"0"), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-");
function CalendarChoice({ label, unit, values, value, choose }: {
  label: string; unit: string; values: number[]; value: number; choose: (value: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const listId = useId();
  useEffect(() => {
    if (!open) return;
    const active = root.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    active?.focus({ preventScroll: true });
    active?.scrollIntoView({ block: "nearest" });
    const dismiss = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  return <div ref={root} className="calendar-choice" onBlur={event => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }} onKeyDown={event => {
    if (!open) return;
    if (event.key === "Escape") {
      event.preventDefault(); trigger.current?.focus(); setOpen(false); return;
    }
    const buttons = Array.from(root.current?.querySelectorAll<HTMLButtonElement>(".calendar-options button") ?? []);
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const offset = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    if (offset && index >= 0) {
      event.preventDefault(); buttons[Math.max(0, Math.min(buttons.length - 1, index + offset))].focus();
    }
  }}>
    <button type="button" ref={trigger} aria-label={label} aria-expanded={open} aria-controls={open ? listId : undefined}
      data-sound="tap" onClick={() => setOpen(!open)}>{value}{unit} <span aria-hidden="true">⌄</span></button>
    {open && <div id={listId} className="calendar-options" role="group" aria-label={label}>
      {values.map(item => <button key={item} type="button" aria-pressed={item === value}
        onClick={() => { choose(item); trigger.current?.focus(); setOpen(false); }}>{item}{unit}</button>)}
    </div>}
  </div>;
}
export default function MemoryDates({ memories, scenes, date, select, onScene, onMemory, close, playTap }: {
  memories: Memory[]; scenes: LifeScene[]; date: string; select: (date: string) => void;
  onScene: (id: string) => void; onMemory: (m: Memory) => void; close: () => void; playTap: () => void;
}) {
  const kept = memories.filter(m => !m.deletedAt);
  const dates = [...new Set([...kept.map(m => m.date), ...scenes.map(s => s.date)])].sort().reverse();
  const selected = date || dates[0] || today();
  const day = new Date(selected + "T12:00:00");
  const [month, setMonth] = useState(day);
  const year = new Date().getFullYear();
  const firstYear = Math.max(1, Math.min(year - 100, month.getFullYear() - 1, Number(dates.at(-1)?.slice(0, 4) ?? year)));
  const lastYear = Math.min(9999, Math.max(year + 10, month.getFullYear() + 1, Number(dates[0]?.slice(0, 4) ?? year)));
  const dayScenes = scenes.filter(s => s.date === selected);
  const dayMemories = kept.filter(m => m.date === selected);
  const stamps = new Set(dates);
  return <AlbumDialog title="回到那一天" eyebrow="日期签" onClose={close} wide={false}>
    <div className="memory-dates" onChangeCapture={event => {
      if (event.target instanceof HTMLSelectElement) playTap();
    }}>
      <div className="calendar-choices">
        <CalendarChoice label="选择年份" unit="年" values={Array.from({length: lastYear - firstYear + 1}, (_, i) => lastYear - i)}
          value={month.getFullYear()} choose={year => { const next = new Date(month); next.setFullYear(year, month.getMonth(), 1); setMonth(next); }} />
        <CalendarChoice label="选择月份" unit="月" values={Array.from({length: 12}, (_, i) => i + 1)}
          value={month.getMonth() + 1} choose={value => { const next = new Date(month); next.setMonth(value - 1, 1); setMonth(next); }} />
      </div>
      <DayPicker locale={zhCN} mode="single" required weekStartsOn={1} selected={day} month={month} onMonthChange={setMonth}
        startMonth={new Date(String(firstYear).padStart(4, "0") + "-01-01T12:00:00")}
        endMonth={new Date(String(lastYear).padStart(4, "0") + "-12-01T12:00:00")}
        formatters={{formatYearDropdown: d => d.getFullYear() + "年", formatMonthDropdown: d => (d.getMonth() + 1) + "月"}}
        labels={{labelYearDropdown: () => "选择年份", labelMonthDropdown: () => "选择月份", labelNext: () => "下个月", labelPrevious: () => "上个月", labelDayButton: d => keyOf(d) + (stamps.has(keyOf(d)) ? "，有回忆" : "")}}
        modifiers={{stamped: d => stamps.has(keyOf(d))}} modifiersClassNames={{stamped:"is-stamped"}} onSelect={d => select(keyOf(d))}/>
      {dates.length > 0 && <label>跳到有回忆的日子<select value={stamps.has(selected) ? selected : ""} onChange={e => { select(e.target.value); setMonth(new Date(e.target.value+"T12:00:00")); }}>
        {!stamps.has(selected) && <option value="" disabled>选择日期</option>}{dates.map(d => <option key={d}>{d}</option>)}</select></label>}
      <h2>{selected.replaceAll("-", ".")}</h2>
      {!dayScenes.length && !dayMemories.length && <p>{dates.length ? "这一天还没有留下回忆。" : "收藏第一张照片、写一封信或搭好一个场景后，对应日期就会盖上印章。"}</p>}
      {dayScenes.map(s => <button key={s.id} onClick={() => onScene(s.id)}><small>生活场景</small>{s.name} ↗</button>)}
      {dayMemories.map(m => <button key={m.id} onClick={() => onMemory(m)}><small>{m.kind === "letter" ? "手写信" : m.photos.length ? "照片" : "故事"}</small>{m.title} ↗</button>)}
    </div>
  </AlbumDialog>;
}

