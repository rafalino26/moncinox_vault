'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { FiChevronDown, FiClock } from 'react-icons/fi';
import { calendarDateKey } from '../lib/dates';
import { groupHistoryDays, historyDayLabel } from '../lib/history-days';

function CollapsibleDay({ day, label, count, latest, status, renderRows }: {
  day: string; label: string; count: number; latest: boolean; status?: string; renderRows: () => ReactNode;
}) {
  const id = useId();
  const [choice, setChoice] = useState<boolean>();
  const expanded = choice ?? latest;
  return <section className="history-day-group">
    <h3>
      <button type="button" className="history-day-toggle" aria-expanded={expanded} aria-controls={id}
        onClick={() => setChoice(!expanded)}>
        <time dateTime={day}>{label}</time>
        <span className="history-day-count">{count}<span className="sr-only"> transaksi</span></span>
        {status && <span className="history-day-status"><FiClock aria-hidden />{status}</span>}
        <FiChevronDown className="history-day-chevron" aria-hidden />
      </button>
    </h3>
    <div id={id} hidden={!expanded}>{expanded && renderRows()}</div>
  </section>;
}

export default function HistoryGroups<T extends { id: string }>({ items, getDate, renderRow, scope = '', collapsible = false, dayStatus }: {
  items: T[]; getDate: (item: T) => Date | string; renderRow: (item: T, arriving: boolean) => ReactNode; scope?: string;
  collapsible?: boolean; dayStatus?: (rows: T[]) => string | undefined;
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
  return <div className={collapsible ? 'history-day-groups history-folders' : 'history-day-groups'}>
    {groupHistoryDays(items, getDate).map(([day, rows], index) => {
      const label = historyDayLabel(day, today);
      const renderRows = () => <ul className="ledger-rows history-day-rows">
        {rows.map(item => renderRow(item, arriving.has(item.id)))}
      </ul>;
      if (collapsible) return <CollapsibleDay key={day} day={day} label={label} count={rows.length}
        latest={index === 0} status={dayStatus?.(rows)} renderRows={renderRows} />;
      return <section className="history-day-group" key={day} aria-label={label}>
        <h3 className="history-day-label"><time dateTime={day}>{label}</time><span>{rows.length}</span></h3>
        {renderRows()}
      </section>;
    })}
  </div>;
}
