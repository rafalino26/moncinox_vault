import type { Pemasukan, Transaction, Wallet } from '@prisma/client';
import type { Resource } from './resource';
import type { QueuedTransaction } from './offline-queue';
import { prependSavedTransaction, replaceWallet, type WalletsState } from './wallet-state';

type Store = { wallets: Resource<WalletsState>; transactions: Resource<Transaction[]>; income: Resource<Pemasukan[]> };
const object = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object';
const date = (value: unknown) => (typeof value === 'string' || value instanceof Date) && Number.isFinite(new Date(value).getTime());

/** Apply only validated, committed server rows; legacy/replayed replies use authoritative GETs. */
export function applyCommittedMutation(store: Store, item: QueuedTransaction, value: unknown): boolean {
  const kind = item.kind || 'create';
  if (!object(value) || value.kind !== kind || value.recordId !== (item.target?.id || item.id) || !Array.isArray(value.wallets)) return false;
  const wallets: Wallet[] = [];
  const people = new Set([item.transaction.sumber, item.target?.expected.sumber].filter(Boolean));
  for (const wallet of value.wallets) {
    if (!object(wallet) || typeof wallet.id !== 'string' || !people.has(wallet.person as 'Saya') || typeof wallet.balance !== 'number' || !Number.isFinite(wallet.balance)) return false;
    if (wallets.some(previous => previous.person === wallet.person)) return false;
    wallets.push(wallet as Wallet);
  }
  const deltas = new Map<string, number>();
  const add = (person: string, amount: number) => deltas.set(person, (deltas.get(person) || 0) + amount);
  const income = kind.startsWith('income');
  if (item.target) add(item.target.expected.sumber, (income ? -1 : 1) * item.target.expected.jumlah);
  if (!kind.endsWith('delete')) add(item.transaction.sumber, (income ? 1 : -1) * item.transaction.jumlah);
  if ([...deltas].some(([person, amount]) => amount !== 0 && !wallets.some(wallet => wallet.person === person))) return false;
  const row = value.record;
  if (kind.endsWith('delete')) {
    if (row !== null) return false;
  } else {
    if (!object(row) || row.id !== value.recordId || row.sumber !== item.transaction.sumber || row.jumlah !== item.transaction.jumlah || !date(row.createdAt)) return false;
    const timestamp = income ? row.createdAt : row.tanggal;
    if (!date(timestamp) || new Date(timestamp as string).toISOString() !== new Date(item.transaction.tanggal).toISOString()) return false;
    if (!income && (row.tipe !== item.transaction.tipe || row.keterangan !== item.transaction.keterangan)) return false;
  }
  wallets.forEach(wallet => store.wallets.mutate(previous => replaceWallet(previous, wallet)));
  if (income) store.income.mutate(previous => row === null ? previous.filter(record => record.id !== value.recordId)
    : [{ ...(row as Pemasukan), createdAt: new Date((row as Pemasukan).createdAt) }, ...previous.filter(record => record.id !== value.recordId)]);
  else store.transactions.mutate(previous => row === null ? previous.filter(record => record.id !== value.recordId)
    : prependSavedTransaction(previous, { ...(row as Transaction), tanggal: new Date((row as Transaction).tanggal), createdAt: new Date((row as Transaction).createdAt) }));
  return true;
}
