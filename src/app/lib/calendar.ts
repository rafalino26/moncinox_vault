import { calendarDateKey, parseCalendarDate } from './dates';

export function moveCalendarMonth(key: string, offset: number): string {
  const date = parseCalendarDate(key);
  if (!date) return key;
  const day = date.getDate(); date.setDate(1); date.setMonth(date.getMonth() + offset);
  const last = new Date(date); last.setMonth(last.getMonth() + 1); last.setDate(0);
  date.setDate(Math.min(day, last.getDate()));
  return calendarDateKey(date);
}
export function calendarGrid(key: string): string[] {
  const first = parseCalendarDate(key);
  if (!first) return [];
  first.setDate(1); first.setDate(1 - (first.getDay() + 6) % 7);
  return Array.from({ length: 42 }, (_, index) => { const date = new Date(first); date.setDate(first.getDate() + index); return calendarDateKey(date); });
}
export function dateAllowed(key: string, min?: string, max?: string): boolean {
  return !!parseCalendarDate(key) && (!min || !parseCalendarDate(min) || key >= min) && (!max || !parseCalendarDate(max) || key <= max);
}
export function clampCalendarDate(key: string, min?: string, max?: string): string {
  if (min && parseCalendarDate(min) && key < min) return min;
  if (max && parseCalendarDate(max) && key > max) return max;
  return key;
}
