import { calendarDateKey, calendarDateLabel, parseCalendarDate } from './dates';
import { filterTransactions } from './transaction-filters';
import type { HistoryTransaction } from './transaction-history';

export function historyDayLabel(key: string, today: string): string {
  if (key === today) return 'Hari ini';
  const yesterday = parseCalendarDate(today);
  if (yesterday) {
    yesterday.setDate(yesterday.getDate() - 1);
    if (key === calendarDateKey(yesterday)) return 'Kemarin';
  }
  return calendarDateLabel(key);
}

export function groupHistoryDays<T>(items: T[], getDate: (item: T) => Date | string) {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = calendarDateKey(getDate(item));
    const group = groups.get(key) || [];
    group.push(item); groups.set(key, group);
  }
  return [...groups].sort(([a], [b]) => b.localeCompare(a));
}

export function dashboardHistoryPeriods(items: HistoryTransaction[], today: string) {
  const now = parseCalendarDate(today)!;
  const recent = filterTransactions(items, { rentang: 'bulanan' }, now);
  const days = groupHistoryDays(recent, row => row.tanggal);
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const previous = calendarDateKey(yesterday);
  return [
    { label: 'Hari ini', day: today, rows: days.find(([day]) => day === today)?.[1] ?? [], defaultOpen: true },
    { label: 'Kemarin', day: previous, rows: days.find(([day]) => day === previous)?.[1] ?? [], defaultOpen: true },
    { label: '30 hari terakhir', rows: days.flatMap(([, rows]) => rows), defaultOpen: false },
  ];
}
