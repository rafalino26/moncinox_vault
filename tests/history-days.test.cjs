const test = require('node:test');
const assert = require('node:assert/strict');
const load = require('./helpers/load-ts.cjs');
const { historyDayLabel, groupHistoryDays } = load('src/app/lib/history-days.ts');
test('history labels handle year and month boundaries without changing a record date', () => {
  assert.equal(historyDayLabel('2026-12-07', '2026-12-07'), 'Hari ini');
  assert.equal(historyDayLabel('2026-12-06', '2026-12-07'), 'Kemarin');
  assert.equal(historyDayLabel('2026-12-31', '2027-01-01'), 'Kemarin');
  assert.equal(historyDayLabel('2028-02-29', '2028-03-01'), 'Kemarin');
  assert.notEqual(historyDayLabel('2026-12-05', '2026-12-07'), 'Kemarin');
});
test('history groups by displayed transaction day, sorts days newest first, and keeps all rows including offline ones', () => {
  const rows = [{ id: 'a', date: new Date(2026,11,5), pending: true }, { id: 'b', date: new Date(2026,11,7) }, { id: 'c', date: new Date(2026,11,5) }];
  const groups = groupHistoryDays(rows, row => row.date);
  assert.deepEqual(groups.map(([day, list]) => [day, list.map(row => row.id)]), [['2026-12-07',['b']],['2026-12-05',['a','c']]]);
  assert.equal(rows[0].id, 'a');
  assert.deepEqual(groupHistoryDays([], row => row.date), []);
});
