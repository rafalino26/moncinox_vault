import { calendarDateKey, calendarDateLabel, parseCalendarDate } from './dates';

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
