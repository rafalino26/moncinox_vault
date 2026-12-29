'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { FiCalendar, FiChevronLeft, FiChevronRight, FiX } from 'react-icons/fi';
import Image from './FestiveImage';
import { calendarDateKey, parseCalendarDate } from '../lib/dates';
import { calendarGrid, clampCalendarDate, dateAllowed, moveCalendarMonth } from '../lib/calendar';
const dateLabel = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
const monthLabel = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' });
const weekdays = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export default function DatePicker({ id, label, value, onChange, min, max, disabled = false, required = false }: {
  id?: string; label: string; value: string; onChange: (value: string) => void; min?: string; max?: string; disabled?: boolean; required?: boolean;
}) {
  const uid = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [focused, setFocused] = useState('');
  const [today, setToday] = useState('');
  const [month, setMonth] = useState('');
  const selected = parseCalendarDate(value);
  const draftDate = parseCalendarDate(draft);
  const canConfirm = draft ? dateAllowed(draft, min, max) : !required;
  const viewDate = parseCalendarDate(month);
  const days = calendarGrid(month);
  useEffect(() => {
    if (!open) return;
    const overflow = document.body.style.overflow;
    if (overflow === 'hidden') return;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = overflow; };
  }, [open]);
  useLayoutEffect(() => {
    if (open) grid.current?.querySelector<HTMLButtonElement>(`[data-date="${focused}"]`)?.focus({ preventScroll: true });
  }, [open, focused, month]);
  const close = () => { dialog.current?.close(); setOpen(false); trigger.current?.focus({ preventScroll: true }); };
  const show = () => {
    if (disabled || !dialog.current || dialog.current.open) return;
    const now = calendarDateKey(new Date());
    const initial = clampCalendarDate(selected ? value : now, min, max);
    setDraft(selected ? value : '');
    setToday(now); setFocused(initial); setMonth(initial.slice(0, 7) + '-01'); setOpen(true); dialog.current.showModal();
  };
  const focusDay = (key: string) => { const next = clampCalendarDate(key, min, max); setFocused(next); setMonth(next.slice(0, 7) + '-01'); };
  const choose = (key: string) => {
    if (!dateAllowed(key, min, max)) return;
    setDraft(key);
    focusDay(key);
  };
  const confirm = () => {
    if (!canConfirm) return;
    if (draft !== value) onChange(draft);
    close();
  };
  const handleKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    const date = parseCalendarDate(focused); if (!date) return;
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(focused); return; }
    const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -(date.getDay() + 6) % 7, End: 6 - (date.getDay() + 6) % 7 };
    if (event.key in offsets) { event.preventDefault(); date.setDate(date.getDate() + offsets[event.key]); focusDay(calendarDateKey(date)); }
    else if (event.key === 'PageUp' || event.key === 'PageDown') { event.preventDefault(); focusDay(moveCalendarMonth(focused, (event.key === 'PageUp' ? -1 : 1) * (event.shiftKey ? 12 : 1))); }
  };
  const canMove = (offset: number) => {
    const start = moveCalendarMonth(month, offset); const end = parseCalendarDate(start);
    if (!end) return false; end.setMonth(end.getMonth() + 1); end.setDate(0);
    return (!max || !parseCalendarDate(max) || start <= max) && (!min || !parseCalendarDate(min) || calendarDateKey(end) >= min);
  };
  return <div className="date-picker">
    <button ref={trigger} id={id} type="button" className="date-picker-trigger" disabled={disabled} aria-label={`${label}: ${selected ? dateLabel.format(selected) : 'Pilih tanggal'}`} aria-haspopup="dialog" aria-expanded={open} aria-controls={`${uid}-dialog`} onClick={show}>
      <span>{selected ? dateLabel.format(selected) : 'Pilih tanggal'}</span><FiCalendar aria-hidden="true" />
    </button>
    <dialog ref={dialog} id={`${uid}-dialog`} className="calendar-dialog" aria-labelledby={`${uid}-title`}
      onClose={() => setOpen(false)} onClick={event => event.stopPropagation()}
      onCancel={event => { event.preventDefault(); event.stopPropagation(); close(); }}
      onKeyDown={event => { event.stopPropagation(); if (event.key === 'Escape') { event.preventDefault(); close(); } }}>
      <header className="calendar-heading">
        <div>
          <p id={`${uid}-title`}>{label}</p>
          <h2 aria-live="polite">{draftDate ? dateLabel.format(draftDate) : 'Pilih tanggal'}</h2>
        </div>
        <button type="button" className="calendar-close" aria-label="Tutup kalender" onClick={close}><FiX aria-hidden="true" /></button>
      </header>
      <div className="calendar-month"><button type="button" aria-label="Bulan sebelumnya" disabled={!canMove(-1)} onClick={() => focusDay(moveCalendarMonth(focused, -1))}><FiChevronLeft aria-hidden="true" /></button><h3 aria-live="polite">{viewDate ? monthLabel.format(viewDate) : ''}</h3><button type="button" aria-label="Bulan berikutnya" disabled={!canMove(1)} onClick={() => focusDay(moveCalendarMonth(focused, 1))}><FiChevronRight aria-hidden="true" /></button></div>
      <div ref={grid} className="calendar-grid" role="grid" aria-label={viewDate ? monthLabel.format(viewDate) : 'Kalender'} onKeyDown={handleKeys}>
        <div className="calendar-week" role="row">{weekdays.map(day => <span key={day} role="columnheader">{day}</span>)}</div>
        {Array.from({ length: 6 }, (_, week) => <div className="calendar-week" role="row" key={week}>{days.slice(week * 7, week * 7 + 7).map(key => <div role="gridcell" key={key} aria-selected={key === draft}><button type="button" data-date={key} data-outside={key.slice(0, 7) !== month.slice(0, 7)} className="calendar-day" aria-label={dateLabel.format(parseCalendarDate(key)!)} aria-current={key === today ? 'date' : undefined} tabIndex={key === focused ? 0 : -1} disabled={!dateAllowed(key, min, max)} onFocus={() => setFocused(key)} onClick={() => choose(key)}>
          <span>{Number(key.slice(-2))}</span>{key === draft && <svg className="calendar-scribble" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M39 10C26 0 4 9 5 27S29 49 40 35 47 8 30 5C12 1 0 19 8 34" /></svg>}
        </button></div>)}</div>)}
      </div>
      <div className="calendar-footer">
        <div className="calendar-shortcuts">
          <button type="button" disabled={!dateAllowed(today, min, max)} onClick={() => choose(today)}>Hari ini</button>
          {!required && <button type="button" disabled={!draft} onClick={() => setDraft('')}>Hapus pilihan</button>}
        </div>
        <span className="calendar-character" aria-hidden="true"><Image src="/stickers/stitchblue3.png" alt="" width={58} height={68} sizes="58px" /></span>
      </div>
      <footer className="calendar-actions">
        <button type="button" onClick={close}>Batal</button>
        <button type="button" className="calendar-confirm" disabled={!canConfirm} onClick={confirm}>OK</button>
      </footer>
    </dialog>
  </div>;
}
