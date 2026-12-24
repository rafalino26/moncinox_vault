const test = require('node:test');
const assert = require('node:assert/strict');
const load = require('./helpers/load-ts.cjs');
const { makeTimeline, entryOf, shiftDay } = load('src/app/lib/timeline.ts');
const { gardenLevel } = load('src/app/lib/mini-world.ts');
const wallets = { rafaWallet: {balance: 900}, monikWallet: {balance: 200} };
const tx = (id, tanggal, tipe, jumlah, sumber = 'Saya') => ({
  id, tanggal: tanggal + 'T12:00:00', createdAt: '2026-04-26T13:00:00', tipe, jumlah, sumber, keterangan: 'Kopi',
});
const expenses = [tx('a','2026-04-22','pengeluaran',100),tx('b','2026-04-22','tabungan',50),
  tx('c','2026-04-23','pengeluaran',100,'Pacar_Saya'), tx('d','2026-04-25','pengeluaran',20)];
const income = [{ id:'i', createdAt:'2026-04-22T09:00:00', jumlah:500, sumber:'Saya' }];

test('replay reconciles each step, savings, later records and both wallets by effective day', () => {
  const all = makeTimeline(wallets,expenses,income,'all');
  const day = all.at('2026-04-22');
  assert.equal(day.opening,870);
  assert.deepEqual(day.steps.map(s => [s.id,s.balance]),[['i',1370],['a',1270],['b',1220]]);
  assert.equal(day.closing,1220);
  assert.equal(day.closing,all.at('2026-04-23').opening);
  assert.equal(all.at('2026-04-25').closing,1100);
  assert.deepEqual(all.at('2026-04-24'),{opening:1120, closing:1120, steps:[]});
  assert.equal(makeTimeline(wallets,expenses,income,'Saya').at('2026-04-22').closing,920);
  assert.equal(makeTimeline(wallets,expenses,income,'Pacar_Saya').at('2026-04-22').closing,300);
  assert.equal(makeTimeline({ ...wallets, monikWallet:null },expenses,income,'all'),null);
  assert.equal(shiftDay('2024-03-01',-1),'2024-02-29');
  assert.equal(shiftDay('2026-12-31',1),'2027-01-01');
});

test('replay preserves zero/negative balances and receipt type without requiring other rows', () => {
  const single = makeTimeline({rafaWallet:{balance:-100},monikWallet:null},[expenses[0]],[],'Saya');
  assert.equal(single.at('2026-04-22').opening,0);
  assert.equal(single.at('2026-04-22').closing,-100);
  assert.equal(entryOf(expenses[1]).kind,'Tabungan');
  assert.equal(entryOf(income[0]).kind,'Pemasukan');
  assert.equal(makeTimeline(wallets,[],[],'all').at('2026-01-01').closing,1100);
});

test('garden counts records, gives savings a bonus and caps its level', () => {
  assert.equal(gardenLevel([],0),0);
  assert.equal(gardenLevel([expenses[1]],0),1);
  assert.equal(gardenLevel([expenses[0]],2),1);
  assert.equal(gardenLevel(expenses,6),2);
  assert.equal(gardenLevel([],150),3);
});
