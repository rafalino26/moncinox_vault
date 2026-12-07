const test = require('node:test');
const assert = require('node:assert/strict');
const load = require('./helpers/load-ts.cjs');
const { moveCalendarMonth, calendarGrid, dateAllowed, clampCalendarDate } = load('src/app/lib/calendar.ts');
test('calendar month navigation clamps long months and leap years without timezone shifts', () => {
  assert.equal(moveCalendarMonth('2026-01-31', 1), '2026-02-28');
  assert.equal(moveCalendarMonth('2028-01-31', 1), '2028-02-29');
  assert.equal(moveCalendarMonth('2026-12-07', 1), '2027-01-07');
  assert.equal(moveCalendarMonth('2026-01-07', -1), '2025-12-07');
  assert.equal(moveCalendarMonth('2028-02-29', -12), '2027-02-28');
});
test('calendar renders six complete Monday-first weeks and preserves calendar-date keys', () => {
  const grid = calendarGrid('2026-12-01');
  assert.equal(grid.length, 42); assert.equal(new Set(grid).size, 42);
  assert.equal(grid[0], '2026-11-30'); assert.equal(grid[41], '2027-01-10');
  assert.ok(calendarGrid('2028-02-01').includes('2028-02-29'));
  assert.deepEqual(calendarGrid('invalid'), []);
});
test('calendar bounds reject invalid dates and clamp keyboard navigation to valid range', () => {
  assert.equal(dateAllowed('2026-02-30'), false);
  assert.equal(dateAllowed('2026-12-06','2026-12-07'), false);
  assert.equal(dateAllowed('2026-12-08',undefined,'2026-12-07'), false);
  assert.equal(dateAllowed('2026-12-07','2026-12-07','2026-12-07'), true);
  assert.equal(clampCalendarDate('2026-12-01','2026-12-07'), '2026-12-07');
  assert.equal(clampCalendarDate('2026-12-30',undefined,'2026-12-07'), '2026-12-07');
});
