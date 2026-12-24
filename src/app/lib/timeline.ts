import type { Pemasukan, Transaction } from '@prisma/client';
import type { WalletsState } from './wallet-state';
import { calendarDateKey, parseCalendarDate } from './dates';
import type { TransactionSource } from './transaction-source-preference';

export type Owner = TransactionSource | 'all';
export type Entry = {
  id: string; day: string; order: number; source: TransactionSource; title: string;
  kind: 'Pemasukan' | 'Pengeluaran' | 'Tabungan'; delta: number;
};

export function entryOf(row: Transaction | Pemasukan): Entry {
  const income = !('tanggal' in row);
  return {
    id: row.id, day: calendarDateKey(income ? row.createdAt : row.tanggal),
    order: new Date(row.createdAt).getTime(), source: row.sumber,
    title: income ? 'Uang saku' : row.keterangan,
    kind: income ? 'Pemasukan' : row.tipe === 'tabungan' ? 'Tabungan' : 'Pengeluaran',
    delta: income ? row.jumlah : -row.jumlah,
  };
}

export const money = (amount: number) => (amount < 0 ? '−' : '') + 'Rp ' + Math.abs(amount).toLocaleString('id-ID');
export const signed = (amount: number) => (amount > 0 ? '+' : '') + money(amount);
export const ownerName = (person: Owner) => person === 'all' ? 'Berdua' : person === 'Saya' ? 'Puskasw' : 'Miskasw';

export function shiftDay(day: string, count: number) {
  const date = parseCalendarDate(day)!;
  date.setDate(date.getDate() + count);
  return calendarDateKey(date);
}

// Reconstruct by effective date. Even future-dated rows have already affected the stored wallet.
export function makeTimeline(wallets: WalletsState, transactions: Transaction[], income: Pemasukan[], person: Owner) {
  const required = person === 'all' ? [wallets.rafaWallet, wallets.monikWallet]
    : [person === 'Saya' ? wallets.rafaWallet : wallets.monikWallet];
  if (required.some(wallet => !wallet)) return null;
  const current = required.reduce((sum, wallet) => sum + wallet!.balance, 0);
  const entries = [...transactions, ...income].filter(row => person === 'all' || row.sumber === person)
    .map(entryOf).sort((a,b) => a.day.localeCompare(b.day) || a.order - b.order || a.id.localeCompare(b.id));
  const balances = [current];
  balances[entries.length] = current;
  for (let i = entries.length - 1; i >= 0; i--) balances[i] = balances[i + 1] - entries[i].delta;
  function lowerBound(day: string) {
    let lo = 0, hi = entries.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (entries[mid].day < day) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }
  return {
    first: entries[0]?.day,
    at(day: string) {
      const from = lowerBound(day), to = lowerBound(shiftDay(day, 1));
      return { opening: balances[from], closing: balances[to],
        steps: entries.slice(from, to).map((entry, i) => ({ ...entry, balance: balances[from + i + 1] })) };
    },
  };
}
