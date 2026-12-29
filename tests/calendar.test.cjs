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

test('date picker keeps selections and clearing local until OK, and resets on cancel', () => {
  const changes = [], state = [];
  let index, nodes;
  const DatePicker = load('src/app/components/DatePicker.tsx', {
    './FestiveImage': () => null,
    react: {
      useEffect() {}, useLayoutEffect() {}, useId: () => 'calendar',
      useRef: () => ({ current: { showModal() {}, close() {}, focus() {} } }),
      useState(initial) {
        const slot = index++;
        return [state[slot] ?? initial, next => { state[slot] = next; }];
      },
    },
  }).default;
  const render = () => {
    index = 0;
    nodes = [];
    function visit(node) {
      if (Array.isArray(node)) return node.forEach(visit);
      if (!node?.props) return;
      nodes.push(node.props);
      visit(node.props.children);
    }
    visit(DatePicker({ value: changes.at(-1) ?? '2026-12-07', label: 'Tanggal', onChange: key => changes.push(key) }));
  };
  const click = match => { nodes.find(match).onClick(); render(); };
  const open = () => click(p => p.className === 'date-picker-trigger');
  const marked = () => nodes.find(p => p['aria-selected'])?.children.props['data-date'];
  render();
  open();
  click(p => p['data-date'] === '2026-12-08');
  assert.equal(marked(), '2026-12-08');
  assert.equal(nodes.find(p => p.className === 'date-picker-trigger')['aria-expanded'], true);
  click(p => p.children === 'Batal');
  open();
  assert.equal(marked(), '2026-12-07');
  click(p => p['data-date'] === '2026-12-08');
  click(p => p['data-date'] === '2026-12-09');
  assert.deepEqual(changes, []);
  click(p => p.children === 'OK');
  assert.deepEqual(changes, ['2026-12-09']);
  open();
  click(p => p.children === 'Hapus pilihan');
  assert.equal(marked(), undefined);
  assert.deepEqual(changes, ['2026-12-09']);
  click(p => p.children === 'OK');
  assert.deepEqual(changes, ['2026-12-09', '']);
});
