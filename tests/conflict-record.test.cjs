const test = require('node:test');
const assert = require('node:assert/strict');
const load = require('./helpers/load-ts.cjs');

test('conflict reader returns authoritative current data, explicit deletion and no-store headers', async () => {
  let record = { id: 'record', jumlah: 25000, sumber: 'Saya', createdAt: new Date('2026-12-05T12:34:56Z') };
  let fail = false;
  const read = async () => { if (fail) throw Error('db down'); return record; };
  const { GET } = load('src/app/api/web/conflict-record/route.ts', { '@/app/lib/prisma': { pemasukan: { findUnique: read }, transaction: { findUnique: read } } });
  const url = 'https://vault.test/api/web/conflict-record?entity=income&id=record';
  const current = await GET(new Request(url));
  assert.equal(current.status, 200); assert.equal(current.headers.get('cache-control'), 'no-store');
  assert.equal((await current.json()).record.tanggal, '2026-12-05T12:34:56.000Z');
  record = null;
  assert.equal((await (await GET(new Request(url))).json()).record, null);
  fail = true;
  const outage = await GET(new Request(url)); assert.equal(outage.status, 503);
  assert.equal(Object.hasOwn(await outage.json(), 'record'), false);
  assert.equal((await GET(new Request('https://vault.test/api/web/conflict-record?entity=bad&id=record'))).status, 400);
  assert.equal((await GET(new Request('https://vault.test/api/web/conflict-record?entity=income&id='))).status, 400);
});
