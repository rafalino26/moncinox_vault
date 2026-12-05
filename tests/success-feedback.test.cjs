const test = require('node:test');
const assert = require('node:assert/strict');
const { deliveryFeedback } = require('./helpers/load-ts.cjs')('src/app/lib/success-feedback.ts');

test('confirmed actions choose the correct feedback without claiming a batch belongs to its last item', () => {
  const delivered = { id: 'confirmed', kind: 'create', tipe: 'pengeluaran', count: 1 };
  assert.equal(deliveryFeedback(delivered).kind, 'expense');
  assert.equal(deliveryFeedback({ ...delivered, tipe: 'tabungan' }).kind, 'savings');
  assert.equal(deliveryFeedback({ ...delivered, kind: 'income-create' }).kind, 'income');
  for (const kind of ['update', 'income-update']) assert.equal(deliveryFeedback({ ...delivered, kind }).kind, 'edit');
  for (const kind of ['delete', 'income-delete']) assert.equal(deliveryFeedback({ ...delivered, kind }).kind, 'delete');
  assert.deepEqual(deliveryFeedback({ ...delivered, kind: 'income-create', count: 3 }), { kind: 'sync', message: '3 catatan tersinkron!' });
});
