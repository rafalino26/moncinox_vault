const test = require('node:test');
const assert = require('node:assert/strict');
const load = require('./helpers/load-ts.cjs');

test('a failed foreground form retries its original receipt and refuses to stage edited duplicate data', async () => {
  let fail = true; const ids = []; const changes = []; let staged = 0;
  const { useQueuedFormSave } = load('src/app/components/useQueuedFormSave.ts', {
    react: { useRef: value => ({ current: value }), useState: value => [value, next => changes.push(next)] },
    './WalletContext': { useOfflineTransactions: () => ({ flush: async id => { ids.push(id); if (fail) throw Error('Timeout'); return true; } }) },
  });
  const save = useQueuedFormSave(); const input = { jumlah: 25000, sumber: 'Saya', tipe: 'pengeluaran', tanggal: '2026-12-06', keterangan: 'Kopi' };
  const stage = async () => { staged++; return { id: 'same-receipt' }; };
  await assert.rejects(save.save(input, stage), /Timeout/);
  assert.ok(changes.includes(true));
  await assert.rejects(save.save({ ...input, jumlah: 30000 }, stage), /sebelumnya/); assert.equal(staged, 1);
  fail = false; await save.save(input, stage); assert.equal(staged, 1); assert.deepEqual(ids, ['same-receipt', 'same-receipt']);
  assert.equal(changes.at(-1), false);
});
