const test = require('node:test');
const assert = require('node:assert/strict');
const load = require('./helpers/load-ts.cjs');
const { monthKey, shiftMonth, monthlyRecap } = load('src/app/lib/monthly-recap.ts');
const { timeScene, crossedGoal } = load('src/app/lib/mini-world.ts');
const tx = (day, jumlah, tipe = 'pengeluaran', sumber = 'Saya') => ({
  tanggal: day + 'T12:00:00', createdAt: '2027-01-01T00:00:00', jumlah, tipe, sumber,
});

test('Wrapped counts by local transaction date, splits savings, and totals all purchases on the peak day', () => {
  const biggest = tx('2026-01-09', 900);
  const summary = monthlyRecap('2026-01', [
    biggest, tx('2026-01-04', 700), tx('2026-01-04', 500, 'pengeluaran', 'Pacar_Saya'),
    tx('2026-01-04', 8000, 'tabungan'), tx('2026-01-30', 2000, 'tabungan', 'Pacar_Saya'),
    tx('2025-12-31', 540), tx('2025-12-31', 130, 'tabungan'), tx('2026-02-01', 90000),
  ], [{ createdAt: new Date(2026, 0, 1), jumlah: 5500 }, { createdAt: new Date(2025, 11, 31), jumlah: 1000 }]);
  assert.deepEqual(summary, { received: 5500, spent: 2100, saved: 10000, savings: { Saya: 8000, Pacar_Saya: 2000 },
    peak: '2026-01-04', peakAmount: 1200, largest: biggest, count: 6, previousKey: '2025-12', previousSpent: 540, previousSaved: 130, previousReceived: 1000 });
});

test('Wrapped handles leap month, empty, income-only and tied dates', () => {
  assert.equal(monthKey(new Date(2024, 1, 29, 23, 59)), '2024-02');
  assert.equal(shiftMonth('2026-12', 1), '2027-01');
  assert.equal(monthlyRecap('2024-02', [], []).count, 0);
  assert.equal(monthlyRecap('2024-02', [], [{ createdAt: '2024-02-29T12:00:00', jumlah: 4000 }]).largest, null);
  assert.equal(monthlyRecap('2024-02', [tx('2024-02-29', 50), tx('2024-02-17', 50)], []).peak, '2024-02-17');
});

test('Celebrate only the savings deposit crossing a configured goal', () => {
  assert.equal(crossedGoal(100, 10, 100), true);
  assert.equal(crossedGoal(101, 10, 100), true);
  assert.equal(crossedGoal(110, 10, 100), false);
  assert.equal(crossedGoal(90, 10, 100), false);
  assert.equal(crossedGoal(90, 10, 0), false);
  assert.equal(crossedGoal(120, 0, 120), false);
});

test('Mini World follows the local clock across midnight', () => {
  assert.deepEqual([0, 4, 5, 9, 10, 15, 16, 17, 18, 23].map(timeScene),
    ['midnight', 'midnight', 'morning', 'morning', 'day', 'day', 'sunset', 'sunset', 'night', 'night']);
});
