"use client";

import { useEffect, useId, useRef, useState, type Ref } from "react";
import { createPortal } from "react-dom";
import { DayPicker } from "react-day-picker";
import { zhCN } from "react-day-picker/locale";
import { isDate, today } from "@/lib/album";

const longDate = new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long", day: "numeric" });
const pad = (value: number) => String(value).padStart(2, "0");
const dateKey = (date: Date) => `${String(date.getFullYear()).padStart(4, "0")}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const localDate = (value: string) => new Date(value + "T12:00:00");

type DateFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  max?: string;
  invalid?: boolean;
  error?: string;
  buttonRef?: Ref<HTMLButtonElement>;
};

export default function DateField({ label, value, onChange, max, invalid, error, buttonRef }: DateFieldProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => localDate(today()));
  const dialog = useRef<HTMLDialogElement>(null);
  const selected = isDate(value) ? localDate(value) : undefined;
  const last = max ? localDate(max) : undefined;

  useEffect(() => {
    if (!open || !dialog.current) return;
    const calendar = dialog.current;
    calendar.showModal();
    calendar.querySelector<HTMLButtonElement>('.rdp-day_button[tabindex="0"]')?.focus({ preventScroll: true });
    return () => { calendar.close(); document.getElementById(id)?.focus({ preventScroll: true }); };
  }, [open, id]);

  function choose(next: string) {
    onChange(next);
    setOpen(false);
  }

  function goToMonth(year: number, index: number) {
    const next = new Date(month);
    next.setFullYear(year, index, 1);
    if (next.getFullYear() < 1 || next.getFullYear() > 9999) return;
    setMonth(last && next > last ? last : next);
  }

  return <div className="date-field">
    <label htmlFor={id}>{label}</label>
    <button id={id} ref={buttonRef} type="button" className="date-trigger" aria-haspopup="dialog"
      aria-expanded={open} aria-invalid={invalid} aria-describedby={error ? id + "-error" : undefined}
      aria-label={label + "，" + (selected ? longDate.format(selected) : "选择日期")}
      onClick={() => { setMonth(selected ?? localDate(today())); setOpen(true); }}>
      <span>{selected ? longDate.format(selected) : "选择日期"}</span>
      <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        <rect x="3" y="5" width="18" height="16" rx="4"/><path d="M7 3v4m10-4v4M3 10h18"/><path d="M12 17s-4-2.2-3-4c.6-.9 2-.8 3 .2 1-1 2.4-1.1 3-.2 1 1.8-3 4-3 4Z" fill="currentColor" stroke="none"/>
      </svg>
    </button>
    {error && <span id={id + "-error"} className="field-error">{error}</span>}
    {open && createPortal(<dialog className="paper-calendar" ref={dialog} aria-labelledby={id + "-heading"}
      onCancel={event => { event.preventDefault(); setOpen(false); }}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const r = event.currentTarget.getBoundingClientRect();
        if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) setOpen(false);
      }}>
      <header className="calendar-ribbon"><h2 id={id + "-heading"}>{label}</h2>
        <button type="button" aria-label="关闭日历" onClick={() => setOpen(false)}>×</button>
      </header>
      <div className="calendar-month">
        <button type="button" aria-label="上个月" disabled={month.getFullYear() === 1 && month.getMonth() === 0} onClick={() => goToMonth(month.getFullYear(), month.getMonth() - 1)}>‹</button>
        <div className="calendar-caption">
          <input key={month.getFullYear()} aria-label="年份" type="text" inputMode="numeric" maxLength={4} defaultValue={month.getFullYear()}
            onFocus={event => event.currentTarget.select()}
            onKeyDown={event => { if (event.key === "Enter") event.currentTarget.blur(); }}
            onBlur={event => {
              const field = event.currentTarget;
              const year = Number(field.value);
              if (/^\d{1,4}$/.test(field.value) && year > 0) {
                const nextYear = Math.min(year, last?.getFullYear() ?? 9999);
                goToMonth(nextYear, month.getMonth());
                field.value = String(nextYear);
              } else field.value = String(month.getFullYear());
            }} /><span>年</span>
          <select aria-label="月份" value={month.getMonth()} onChange={event => goToMonth(month.getFullYear(), Number(event.target.value))}>
            {Array.from({ length: 12 }, (_, i) => <option value={i} key={i} disabled={Boolean(last && month.getFullYear() === last.getFullYear() && i > last.getMonth())}>{i + 1}月</option>)}
          </select>
        </div>
        <button type="button" aria-label="下个月" disabled={(last && dateKey(month).slice(0, 7) >= max!.slice(0, 7)) || (month.getFullYear() === 9999 && month.getMonth() === 11)} onClick={() => goToMonth(month.getFullYear(), month.getMonth() + 1)}>›</button>
      </div>
      <DayPicker mode="single" required hideNavigation fixedWeeks showOutsideDays locale={zhCN} weekStartsOn={1}
        month={month} onMonthChange={setMonth} selected={selected} endMonth={last} disabled={last ? { after: last } : undefined}
        labels={{ labelDayButton: day => longDate.format(day) }}
        formatters={{ formatWeekdayName: day => "日一二三四五六"[day.getDay()] }}
        onSelect={day => choose(dateKey(day))}/>
      <footer><button type="button" disabled={!value} onClick={() => choose("")}>清除日期</button>
        <button type="button" onClick={() => choose(today())}>选今天</button></footer>
    </dialog>, document.body)}
  </div>;
}

