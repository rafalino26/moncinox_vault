const test = require('node:test');
const assert = require('node:assert/strict');
const load = require('./helpers/load-ts.cjs');
const { applyCommittedMutation } = load('src/app/lib/committed-mutation.ts');
const { createResource } = load('src/app/lib/resource.ts');
const { createOfflineQueue } = load('src/app/lib/offline-queue.ts');
const input = { jumlah: 25000, sumber: 'Saya', tipe: 'pengeluaran', tanggal: '2026-12-06T00:00:00.000Z', keterangan: 'Kopi' };

async function setup() {
  const balances = { rafaWallet: { id: 'rafa', person: 'Saya', balance: 100000 }, monikWallet: { id: 'monik', person: 'Pacar_Saya', balance: 200000 } };
  const store = { wallets: createResource(async () => balances), transactions: createResource(async () => []), income: createResource(async () => []) };
  await Promise.all(Object.values(store).map(resource => resource.load()));
  return { store, balances };
}
const result = (id, kind = 'create') => ({ kind, recordId: id, record: { id, ...input, createdAt: '2026-12-06T01:00:00.000Z' }, wallets: [{ id: 'rafa', person: 'Saya', balance: 75000 }] });

test('committed server rows update exact balances/history immediately without waiting for another read', async () => {
  const { store, balances } = await setup(); const disk = new Map(); let release; const slow = new Promise(resolve => { release = resolve; });
  let reads=0;store.wallets=createResource(async()=>++reads===1?balances:slow);await store.wallets.load();
  const storage = { list: async () => [...disk.values()], add: async item => disk.set(item.id, item), put: async item => disk.set(item.id, item), remove: async id => disk.delete(id), change: async (id, update) => { const next = update(disk.get(id)); if(next)disk.set(id,next);return next; } };
  const queue = createOfflineQueue(storage, async item => ({ ok: true, committed: result(item.id) }), async (item, response) => {
    assert.equal(applyCommittedMutation(store, item, response.committed), true);
    void store.wallets.refreshAfterWrite();
  }, () => true);
  const item = await queue.enqueue(input); assert.equal(await queue.flush(item.id), true);
  assert.equal(store.wallets.getSnapshot().data.rafaWallet.balance, 75000);
  assert.equal(store.wallets.getSnapshot().data.monikWallet.balance, 200000);
  assert.equal(store.transactions.getSnapshot().data[0].id, item.id);
  assert.equal(disk.size, 0); assert.equal(store.wallets.getSnapshot().isRefreshing,true);
  release({ ...balances, rafaWallet:{...balances.rafaWallet,balance:75000} });await store.wallets.load(true);
});

test('malformed, mismatched and incomplete committed responses fall back without partial mutations', async () => {
  const { store } = await setup(); const item = { id: 'saved', transaction: input, kind: 'create' };
  for (const value of [undefined, { ...result('other') }, { ...result('saved'), wallets: [] }, { ...result('saved'), record: { ...result('saved').record, jumlah: 999 } }]) {
    assert.equal(applyCommittedMutation(store, item, value), false);
    assert.equal(store.wallets.getSnapshot().data.rafaWallet.balance, 100000);
    assert.equal(store.transactions.getSnapshot().data.length, 0);
  }
});

test('committed deletes remove the exact server row and income preserves its authoritative timestamp', async () => {
  const { store } = await setup();
  const income = { ...input, jumlah: 50000 };
  const row = { id: 'income', jumlah: 50000, sumber: 'Saya', createdAt: input.tanggal };
  assert.equal(applyCommittedMutation(store, { id: 'income', kind: 'income-create', transaction: income }, { kind: 'income-create', recordId: 'income', record: row, wallets: [{ id: 'rafa', person: 'Saya', balance: 150000 }] }), true);
  assert.equal(store.income.getSnapshot().data[0].createdAt.toISOString(), input.tanggal);
  assert.equal(applyCommittedMutation(store, { id: 'delivery-delete', kind: 'income-delete', transaction: income, target: { id: 'income', expected: income } }, { kind: 'income-delete', recordId: 'income', record: null, wallets: [{ id: 'rafa', person: 'Saya', balance: 100000 }] }), true);
  assert.equal(store.income.getSnapshot().data.length, 0);
});


test('committed edits support moving either kind of record between wallets and zero-balance edits', async () => {
  for (const kind of ['update', 'income-update']) {
    const { store } = await setup();
    const transaction = { ...input, jumlah: 40000, sumber: 'Pacar_Saya' };
    const record = kind === 'update' ? { ...transaction, id: 'record', createdAt: input.tanggal }
      : { id: 'record', jumlah: transaction.jumlah, sumber: transaction.sumber, createdAt: transaction.tanggal };
    const income = kind.startsWith('income');
    const wallets = [{ id: 'rafa', person: 'Saya', balance: income ? 75000 : 125000 }, { id: 'monik', person: 'Pacar_Saya', balance: income ? 240000 : 160000 }];
    assert.equal(applyCommittedMutation(store, { id: 'delivery', kind, transaction, target: { id: 'record', expected: input } }, { kind, recordId: 'record', record, wallets }), true);
    assert.equal(store.wallets.getSnapshot().data.rafaWallet.balance, wallets[0].balance);
    assert.equal(store.wallets.getSnapshot().data.monikWallet.balance, wallets[1].balance);
    assert.equal((income ? store.income : store.transactions).getSnapshot().data[0].sumber, 'Pacar_Saya');
  }
  const { store } = await setup();
  const transaction = { ...input, keterangan: 'Keterangan baru' };
  assert.equal(applyCommittedMutation(store, { id: 'edit', kind: 'update', transaction, target: { id: 'record', expected: input } }, { kind: 'update', recordId: 'record', record: { ...transaction, id: 'record', createdAt: input.tanggal }, wallets: [] }), true);
  assert.equal(store.wallets.getSnapshot().data.rafaWallet.balance, 100000);
  assert.equal(store.transactions.getSnapshot().data[0].keterangan, 'Keterangan baru');
});
