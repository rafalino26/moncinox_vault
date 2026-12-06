const test = require('node:test');
const assert = require('node:assert/strict');
const load = require('./helpers/load-ts.cjs');
const tick = () => new Promise(resolve => setImmediate(resolve));
const input = { jumlah: 50000, sumber: 'Saya', tipe: 'pengeluaran', tanggal: '2026-12-05T12:34:56.000Z', keterangan: 'Kopi' };
const item = { id: 'rejected-id', transaction: input, target: { id: 'server-id', expected: input }, state: 'blocked', rejected: true, revision: 1, kind: 'update' };

function render(fresh, queue, onClose) {
  let index = 0; const changes = [];
  const Component = load('src/app/components/ConflictResolutionModal.tsx', {
    react: { useState: () => [[fresh, '', false, null, 0][index++], value => changes.push(value)], useRef: value => ({ current: value }), useEffect() {} },
    './ComposeDialog': () => null, './StitchMotion': { StitchActionLabel: () => null }, './WalletContext': { useOfflineTransactions: () => queue },
  }).default;
  const tree = Component({ item, onClose }); const nodes = [];
  const walk = value => { if (Array.isArray(value)) return value.forEach(walk); if (!value || typeof value !== 'object') return; nodes.push(value); walk(value.props?.children); };
  walk(tree);
  return { nodes, changes, server: nodes.find(node => node.type === 'button' && node.props.children === 'Gunakan data server'), mine: nodes.find(node => node.type === 'button' && node.props.className === 'compose-submit') };
}

test('comparison never submits automatically; applying a proposal is explicit and double clicks cannot enqueue twice', async () => {
  const calls = []; let closed = 0; let release;
  const gate = new Promise(resolve => { release = resolve; });
  const fresh = { ...input, jumlah: 30000 };
  const ui = render(fresh, { resolveConflict: async (...args) => { calls.push(args); await gate; }, sync: () => {}, discardRejected: () => assert.fail() }, () => { closed++; });
  assert.equal(calls.length, 0);
  ui.mine.props.onClick(); ui.mine.props.onClick();
  assert.equal(calls.length, 1); assert.deepEqual(calls[0], ['rejected-id', fresh, 1]);
  assert.equal(closed, 0); release(); await tick(); assert.equal(closed, 1);
});

test('deleted server records cannot be overwritten and keeping server data only discards the local proposal', async () => {
  let discarded; let closed = 0;
  const ui = render(null, { resolveConflict: () => assert.fail('must not recreate deleted record'), sync: () => assert.fail(), discardRejected: async id => { discarded = id; } }, () => { closed++; });
  assert.equal(ui.mine.props.disabled, true);
  ui.mine.props.onClick(); await tick(); assert.equal(discarded, undefined); assert.equal(closed, 0);
  ui.server.props.onClick(); await tick();
  assert.equal(discarded, 'rejected-id'); assert.equal(closed, 1);
});

test('income edit uses the existing form and preserves the precise timestamp when only amount/owner changes', async () => {
  const calls = [];
  const Edit = load('src/app/components/EditTransactionModal.tsx', {
    './useQueuedFormSave': { useQueuedFormSave: () => ({ save: async (_input, stage) => stage(), retryOnly: false }) },
    './TransactionCompose': () => null, './WalletContext': { useOfflineTransactions: () => ({ enqueue: async (...args) => calls.push(args), sync: () => {} }) },
  }).default;
  const transaction = { ...input, id: 'income-record', tanggal: new Date(input.tanggal), createdAt: new Date(input.tanggal) };
  const form = Edit({ transaction, income: true, onClose() {}, onSuccess() {} });
  assert.equal(form.props.income, true); assert.equal(form.props.incomeDetails, true);
  await form.props.onSave({ ...input, jumlah: 75000, sumber: 'Pacar_Saya', tanggal: '2026-12-05' });
  assert.equal(calls[0][1], 'income-update'); assert.equal(calls[0][0].tanggal, input.tanggal);
  assert.equal(calls[0][2].expected.jumlah, 50000);
  await form.props.onSave({ ...input, tanggal: '2026-12-06' });
  assert.equal(calls[1][0].tanggal, '2026-12-06');
});
