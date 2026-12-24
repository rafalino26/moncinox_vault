'use client';

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { FiChevronDown, FiClock } from 'react-icons/fi';
import { calendarDateKey } from '../lib/dates';
import { groupHistoryDays, historyDayLabel } from '../lib/history-days';

type Period<T> = { day?: string; label: string; rows: T[]; defaultOpen: boolean };

function HistoryPeriod({ day, label, count, defaultOpen, status, renderRows }: {
  day?: string; label: string; count: number; defaultOpen: boolean; status?: string; renderRows: () => ReactNode;
}) {
  const id = useId();
  const [expanded, setExpanded] = useState(defaultOpen);
  return <section className="history-day-group">
    <h3>
      <button type="button" className="history-day-toggle" aria-expanded={expanded} aria-controls={id}
        onClick={() => setExpanded(!expanded)}>
        {day ? <time dateTime={day}>{label}</time> : <span>{label}</span>}
        <span className="history-day-count">{count}<span className="sr-only"> transaksi</span></span>
        {status && <span className="history-day-status"><FiClock aria-hidden />{status}</span>}
        <FiChevronDown className="history-day-chevron" aria-hidden />
      </button>
    </h3>
    <div id={id} hidden={!expanded}>{expanded && renderRows()}</div>
  </section>;
}

export default function HistoryGroups<T extends { id: string }>({ items, getDate, renderRow, scope = '', getPeriods, dayStatus, emptyPeriod }: {
  items: T[]; getDate: (item: T) => Date | string; renderRow: (item: T, arriving: boolean) => ReactNode; scope?: string;
  getPeriods?: (items: T[], today: string) => Period<T>[];
  dayStatus?: (rows: T[]) => string | undefined;
  emptyPeriod?: ReactNode;
}) {
  const [today, setToday] = useState(() => calendarDateKey(new Date()));
  const periods = useMemo(() => getPeriods?.(items, today), [getPeriods, items, today]);
  const [arriving, setArriving] = useState<Set<string>>(new Set());
  const previous = useRef<{ scope: string; ids: Set<string> } | null>(null);
  useLayoutEffect(() => {
    // The same transaction can appear in a daily list and in the 30-day list.
    const next = new Set<string>();
    if (periods) periods.forEach(period => period.rows.forEach(row => next.add(row.id)));
    else items.forEach(row => next.add(row.id));
    const last = previous.current;
    previous.current = { scope, ids: next };
    if (last?.scope !== scope) {
      if (last) setArriving(new Set());
      return;
    }
    const added = [...next].filter(id => !last.ids.has(id));
    if (added.length) setArriving(new Set(added));
  }, [items, periods, scope]);
  useEffect(() => {
    if (!arriving.size) return;
    const timer = setTimeout(() => setArriving(new Set()), 450);
    return () => clearTimeout(timer);
  }, [arriving]);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const sync = () => {
      clearTimeout(timer);
      const now = new Date(); setToday(calendarDateKey(now));
      const midnight = new Date(now); midnight.setHours(24, 0, 0, 0);
      timer = setTimeout(sync, midnight.getTime() - now.getTime() + 50);
    };
    sync(); document.addEventListener('visibilitychange', sync);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', sync); };
  }, []);
  const renderRows = (rows: T[]) => <ul className="ledger-rows history-day-rows">
    {rows.map(item => renderRow(item, arriving.has(item.id)))}
  </ul>;
  if (periods) return <div className="history-day-groups history-folders">
    {periods.map(({ day, label, rows, defaultOpen }) =>
      <HistoryPeriod key={label} day={day} label={label} count={rows.length}
        defaultOpen={defaultOpen} status={dayStatus?.(rows)}
        renderRows={() => rows.length ? renderRows(rows) : day
          ? <p className="history-day-empty">Belum ada catatan.</p> : emptyPeriod} />)}
  </div>;
  return <div className="history-day-groups">
    {groupHistoryDays(items, getDate).map(([day, rows]) => {
      const label = historyDayLabel(day, today);
      return <section className="history-day-group" key={day} aria-label={label}>
        <h3 className="history-day-label"><time dateTime={day}>{label}</time><span>{rows.length}</span></h3>
        {renderRows(rows)}
      </section>;
    })}
  </div>;
}
