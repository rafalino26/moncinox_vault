'use client';

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import type { Wallet, Transaction, Pemasukan } from '@prisma/client';
import { createResource, fetchJson, type Resource } from '../lib/resource';
import { replaceWallet, prependSavedTransaction, type WalletsState } from '../lib/wallet-state';
import { StitchFeedbackProvider, useStitchFeedback } from './StitchFeedback';
import { createFinancePersistence } from '../../../public/offline-store';
import { createOfflineQueue } from '../lib/offline-queue';
import { queueStorage } from '../lib/offline-queue-storage';
import { mergeTransactionHistory, mergeIncomeHistory } from '../lib/transaction-history';
import { usePathname } from 'next/navigation';
import { isAppUpdating } from '../lib/app-update-gate';
import { deliveryFeedback } from '../lib/success-feedback';
import { applyCommittedMutation } from '../lib/committed-mutation';
import { crossedGoal, gardenLevel, savingsGoal } from '../lib/mini-world';
import { calendarDateKey } from '../lib/dates';

export type { WalletsState } from '../lib/wallet-state';

function createFinanceStore() {
  return {
    wallets: createResource(() => fetchJson<WalletsState>('/api/web/wallets'), 30_000, createFinancePersistence<WalletsState>('wallets')),
    transactions: createResource(() => fetchJson<Transaction[]>('/api/web/transactions'), 30_000, createFinancePersistence<Transaction[]>('transactions')),
    income: createResource(() => fetchJson<Pemasukan[]>('/api/web/income'), 30_000, createFinancePersistence<Pemasukan[]>('income')),
  };
}

const WalletContext = createContext<ReturnType<typeof createFinanceStore> | null>(null);
const OfflineQueueContext = createContext<ReturnType<typeof createOfflineQueue> | null>(null);

export function useOfflineTransactions() {
  const queue = useContext(OfflineQueueContext);
  if (!queue) throw Error('Antrean memerlukan WalletProvider');
  return queue;
}

export function useTransactionHistory(transactions: Transaction[]) {
  const queue = useOfflineTransactions();
  const snapshot = useSyncExternalStore(queue.subscribe, queue.getSnapshot, queue.getServerSnapshot);
  return useMemo(() => mergeTransactionHistory(transactions, snapshot.items.filter(item => !snapshot.foregroundIds.includes(item.id))), [transactions, snapshot.items, snapshot.foregroundIds]);
}
export function useIncomeHistory(income: Pemasukan[]) {
  const queue = useOfflineTransactions();
  const snapshot = useSyncExternalStore(queue.subscribe, queue.getSnapshot, queue.getServerSnapshot);
  return useMemo(() => mergeIncomeHistory(income, snapshot.items.filter(item => !snapshot.foregroundIds.includes(item.id))), [income, snapshot.items, snapshot.foregroundIds]);
}

export function HistoryQueueError() {
  const queue = useOfflineTransactions();
  const snapshot = useSyncExternalStore(queue.subscribe, queue.getSnapshot, queue.getServerSnapshot);
  return snapshot.error ? <p className="ledger-help" role="alert">{snapshot.error}</p> : null;
}

function QueueFeedback() {
  const queue = useOfflineTransactions();
  const store = useFinanceStore();
  const status = useSyncExternalStore(queue.subscribe, queue.getSnapshot, queue.getServerSnapshot);
  const celebrate = useStitchFeedback();
  useEffect(() => {
    if (status.lastDelivery) {
      const delivery = status.lastDelivery;
      const feedback = deliveryFeedback(delivery);
      let milestone = false;
      const goal = feedback.kind === 'savings' && savingsGoal();
      if (goal) {
        const month = calendarDateKey(new Date()).slice(0, 7);
        let total = 0, added = 0;
        for (const row of store.transactions.getSnapshot().data ?? []) {
          if (row.tipe !== 'tabungan' || !calendarDateKey(row.tanggal).startsWith(month)) continue;
          total += row.jumlah;
          if (row.id === delivery.id) added = row.jumlah;
        }
        milestone = crossedGoal(total, added, goal);
      }
      window.dispatchEvent(new CustomEvent('moncinox:confirmed', { detail: { ...delivery, milestone } }));
      celebrate(milestone ? 'Target tabungan tercapai!' : feedback.message, feedback.kind);
    }
  }, [status.lastDelivery, celebrate, store]);
  return null;
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createFinanceStore);
  const [queue] = useState(() => createOfflineQueue(queueStorage, async item => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch('/api/web/offline-transactions', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, transaction: item.transaction, kind: item.kind, target: item.target }), signal: controller.signal,
      });
      const body = await response.json();
      // A redirected/proxy HTML response or malformed success must never acknowledge the queue.
      const ok = response.ok && body.id === item.id && [200, 201].includes(body.status);
      return { ok, committed: ok ? body.committed : undefined, retryable: response.status !== 400 && response.status !== 409, rejected: response.status === 409 && body.code === 'CONFLICT', error: body.error || 'Server belum mengonfirmasi pengiriman.' };
    } finally { clearTimeout(timeout); }
  }, async (item, result) => {
    const history = item.kind?.startsWith('income') ? store.income : store.transactions;
    if (applyCommittedMutation(store, item, result?.committed)) {
      // The receipt and exact balances are committed already. Revalidation must not hold the form open.
      void Promise.all([store.wallets.refreshAfterWrite(), history.refreshAfterWrite()]).catch(() => {});
      return;
    }
    await Promise.all([store.wallets.refreshAfterWrite(), history.refreshAfterWrite()]);
    if (store.wallets.getSnapshot().error || history.getSnapshot().error) throw Error('Refresh belum berhasil');
  }, () => navigator.onLine !== false && !isAppUpdating()));
  useEffect(() => {
    const retry = () => { if (document.visibilityState === 'visible') void queue.sync(); };
    let channel: BroadcastChannel | null = null;
    try { if (typeof BroadcastChannel !== 'undefined') channel = new BroadcastChannel('moncinox-outbox'); } catch { /* Polling still recovers queue changes. */ }
    if (channel) channel.onmessage = () => { void queue.reload(); };
    void queue.sync();
    window.addEventListener('online', retry);
    window.addEventListener('focus', retry);
    document.addEventListener('visibilitychange', retry);
    const timer = window.setInterval(retry, 30000);
    return () => {
      window.removeEventListener('online', retry); window.removeEventListener('focus', retry);
      document.removeEventListener('visibilitychange', retry); window.clearInterval(timer); channel?.close();
    };
  }, [queue]);
  useEffect(() => {
    const revalidate = () => {
      if (document.visibilityState !== 'visible') return;
      Object.values(store).forEach(resource => resource.revalidateIfLoaded());
    };
    window.addEventListener('focus', revalidate);
    window.addEventListener('online', revalidate);
    document.addEventListener('visibilitychange', revalidate);
    const timer = window.setInterval(revalidate, 60_000);
    return () => {
      window.removeEventListener('focus', revalidate);
      window.removeEventListener('online', revalidate);
      document.removeEventListener('visibilitychange', revalidate);
      window.clearInterval(timer);
    };
  }, [store]);
  return <WalletContext.Provider value={store}><OfflineQueueContext.Provider value={queue}><StitchFeedbackProvider><QueueFeedback />{children}</StitchFeedbackProvider></OfflineQueueContext.Provider></WalletContext.Provider>;
}

function useFinanceStore() {
  const store = useContext(WalletContext);
  if (!store) throw new Error('Gunakan di dalam WalletProvider');
  return store;
}

export function FinanceCacheNotice() {
  const store = useFinanceStore();
  const pathname = usePathname();
  const wallets = useSyncExternalStore(store.wallets.subscribe, store.wallets.getSnapshot, store.wallets.getServerSnapshot);
  const transactions = useSyncExternalStore(store.transactions.subscribe, store.transactions.getSnapshot, store.transactions.getServerSnapshot);
  const income = useSyncExternalStore(store.income.subscribe, store.income.getSnapshot, store.income.getServerSnapshot);
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const update = () => { setOffline(!navigator.onLine); document.documentElement.dataset.offline = String(!navigator.onLine); };
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update); };
  }, []);
  const resources = (pathname === '/pemasukan' ? [income] : pathname === '/pengeluaran' ? [transactions] : [wallets, transactions]).filter(item => item.data !== undefined);
  if (!offline && !resources.some(item => item.fromCache)) return null;
  const dates = resources.flatMap(item => item.lastUpdated ? [item.lastUpdated] : []);
  const oldest = dates.length ? Math.min(...dates) : null;
  return <aside className="finance-cache-notice" role="status">
    <strong>{offline ? 'Sedang offline' : 'Menampilkan data tersimpan'}</strong>
    <span>{oldest ? `Data terakhir diperbarui ${new Date(oldest).toLocaleString('id-ID')}` : 'Belum ada data tersimpan'}</span>
  </aside>;
}

function useResource<T>(resource: Resource<T>) {
  const snapshot = useSyncExternalStore(resource.subscribe, resource.getSnapshot, resource.getServerSnapshot);
  useEffect(() => { void resource.load(); }, [resource]);
  // Saved data is the expected offline state; the shared notice already explains it.
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
  const error = offline ? (snapshot.data !== undefined ? null : snapshot.error
    ? 'Belum ada data tersimpan untuk halaman ini. Buka halaman ini saat online terlebih dahulu.' : null) : snapshot.error;
  return { ...snapshot, error, isLoading: snapshot.data === undefined, retry: () => resource.load(true) };
}

export function useWalletsData() { return useResource(useFinanceStore().wallets); }
export function useTransactionsData() { return useResource(useFinanceStore().transactions); }
export function useIncomeData() { return useResource(useFinanceStore().income); }

// Observe already loaded records without fetching income on dashboard startup.
export function useGardenLevel() {
  const { transactions, income } = useFinanceStore();
  const rows = useSyncExternalStore(transactions.subscribe, transactions.getSnapshot, transactions.getServerSnapshot).data;
  const count = useSyncExternalStore(income.subscribe, income.getSnapshot, income.getServerSnapshot).data?.length;
  const [known, setKnown] = useState(0);
  useEffect(() => {
    const key = 'moncinox:garden-income:v1';
    try {
      if (count !== undefined) localStorage.setItem(key, String(Math.min(30, count)));
      else setKnown(Math.min(30, Math.max(0, Number(localStorage.getItem(key)) || 0)));
    } catch { /* Artwork can use this session alone. */ }
  }, [count]);
  return useMemo(() => gardenLevel(rows ?? [], count ?? known), [rows, count, known]);
}

// Mutation responses update every mounted route without a full router refresh.
export function useWallet() {
  const store = useFinanceStore();
  const celebrate = useStitchFeedback();
  const updateSavedWallet = (wallet: Wallet) => {
    store.wallets.mutate(previous => replaceWallet(previous, wallet));
  };
  return {
    updateSavedWallet,
    addSavedTransaction: (transaction: Transaction, wallet: Wallet) => {
      updateSavedWallet(wallet);
      store.transactions.mutate(previous => prependSavedTransaction(previous, transaction));
      celebrate('Catatan tersimpan!', transaction.tipe === 'tabungan' ? 'savings' : 'expense');
    },
    removeSavedTransaction: (id: string, wallet: Wallet) => {
      updateSavedWallet(wallet);
      store.transactions.mutate(previous => previous.filter(transaction => transaction.id !== id));
    },
    updateSavedTransaction: (transaction: Transaction, wallets: Wallet[]) => {
      wallets.forEach(updateSavedWallet);
      store.transactions.mutate(previous => prependSavedTransaction(previous, transaction)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      celebrate('Catatan diperbarui!', 'edit');
    },
    addSavedIncome: (income: Pemasukan, wallet: Wallet) => {
      updateSavedWallet(wallet);
      store.income.mutate(previous => [income, ...previous.filter(item => item.id !== income.id)]);
      celebrate('Uang saku sudah masuk!', 'income');
    },
    removeSavedIncome: (id: string, wallet: Wallet) => {
      updateSavedWallet(wallet);
      store.income.mutate(previous => previous.filter(item => item.id !== id));
    },
  };
}

export function useDashboardRefresh() {
  const store = useFinanceStore();
  return async () => {
    if (navigator.onLine === false) throw Error('Sedang offline');
    await Promise.all([store.wallets.load(true), store.transactions.load(true)]);
    if (store.wallets.getSnapshot().error || store.transactions.getSnapshot().error) throw Error('Belum bisa memperbarui data');
  };
}
