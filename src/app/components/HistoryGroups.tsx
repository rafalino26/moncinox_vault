'use client';

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { calendarDateKey } from '../lib/dates';
import { groupHistoryDays, historyDayLabel } from '../lib/history-days';

export default function HistoryGroups<T extends { id: string }>({ items, getDate, renderRow, scope = '' }: {
  items: T[]; getDate: (item: T) => Date | string; renderRow: (item: T, arriving: boolean) => ReactNode; scope?: string;
}) {
  const [today, setToday] = useState('');
  const [arriving, setArriving] = useState<Set<string>>(new Set());
  const previous = useRef<{ scope: string; ids: Set<string> } | null>(null);
  const ids = JSON.stringify(items.map(item => item.id));
  useLayoutEffect(() => {
    const next = new Set<string>(JSON.parse(ids));
    const added = previous.current?.scope === scope ? [...next].filter(id => !previous.current!.ids.has(id)) : [];
    previous.current = { scope, ids: next };
    setArriving(new Set(added));
    if (!added.length) return;
    const timer = setTimeout(() => setArriving(new Set()), 450);
    return () => clearTimeout(timer);
  }, [ids, scope]);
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
  return <div className="history-day-groups">{groupHistoryDays(items, getDate).map(([day, rows]) =>
    <section className="history-day-group" key={day} aria-label={historyDayLabel(day, today)}>
      <h3 className="history-day-label"><time dateTime={day}>{historyDayLabel(day, today)}</time><span>{rows.length}</span></h3>
      <ul className="ledger-rows history-day-rows">{rows.map(item => renderRow(item, arriving.has(item.id)))}</ul>
    </section>)}</div>;
}
