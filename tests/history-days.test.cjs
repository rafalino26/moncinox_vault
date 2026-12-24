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

test('dashboard keeps all 30 days after a busy day and only mounts the newest group initially', () => {
  const React = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  const empty = () => null;
  const date = new Date();
  const history = [...Array(12).fill(0), 1, 1, 5, 29, 30].map((age, i) => {
    const tanggal = new Date(date.getFullYear(), date.getMonth(), date.getDate() - age, 12);
    return { id: 'tx-' + i, tanggal, createdAt: tanggal, jumlah: 1000, keterangan: 'Catatan ' + i,
      tipe: 'pengeluaran', sumber: 'Saya', syncState: age === 5 ? 'blocked' : undefined };
  });
  const TransactionList = load('src/app/components/TransactionList.tsx', {
    './HistoryGroups': load('src/app/components/HistoryGroups.tsx').default,
    './EmptyHistory': empty, './QueuedTransactionActions': empty,
  }).default;
  const Dashboard = load('src/app/components/DashboardView.tsx', {
    'next/dynamic': () => empty, './PullRefresh': ({ children }) => children, './TransactionList': TransactionList,
    './DataStatus': empty, './StatCards': empty, './CollapsibleSection': empty, './SpendingAnalysis': empty, './StitchMotion': {},
    './WalletContext': { useDashboardRefresh: () => empty, useWalletsData: () => ({}), useTransactionsData: () => ({ data: history }),
      useTransactionHistory: rows => rows, HistoryQueueError: empty },
  }).default;
  const html = renderToStaticMarkup(React.createElement(Dashboard));
  assert.deepEqual([...html.matchAll(/class="history-day-toggle" aria-expanded="(true|false)"/g)].map(m => m[1]),
    ['true', 'false', 'false', 'false']);
  assert.deepEqual([...html.matchAll(/class="history-day-count">(\d+)/g)].map(m => Number(m[1])), [12, 2, 1, 1]);
  assert.equal((html.match(/data-history-id=/g) || []).length, 12);
  assert.match(html, /Perlu diperiksa/);
});
