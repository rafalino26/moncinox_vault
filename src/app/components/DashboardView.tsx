'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { FiLayers } from 'react-icons/fi';
import { useWalletsData, useDashboardRefresh, useTransactionsData, useTransactionHistory, HistoryQueueError } from './WalletContext';
import PullRefresh from './PullRefresh';
import DataStatus from './DataStatus';
import StatCards from './StatCards';
import CollapsibleSection from './CollapsibleSection';
import SpendingAnalysis from './SpendingAnalysis';
import TransactionList from './TransactionList';
import { filterTransactions } from '../lib/transaction-filters';
import { StitchLoading } from './StitchMotion';
import { monthKey, shiftMonth } from '../lib/monthly-recap';

const MonthlyWrapped = dynamic(() => import('./MonthlyWrapped'), { ssr: false });

function WrappedButton() {
  const [open, setOpen] = useState(false);
  const now = new Date();
  const current = monthKey(now);
  const highlight = now.getDate() <= 3 || monthKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)) !== current;
  const month = now.getDate() <= 3 ? shiftMonth(current, -1) : current;
  return <>
    <button className="wrapped-trigger" type="button" aria-haspopup="dialog" aria-expanded={open}
      onClick={() => setOpen(true)}><FiLayers aria-hidden />{highlight ? 'Wrapped ' + new Date(month + '-01').toLocaleDateString('id-ID', { month: 'long', timeZone: 'UTC' }) : 'Monthly Wrapped'}</button>
    {open && <MonthlyWrapped onClose={() => setOpen(false)} />}
  </>;
}

const DashboardCharts = dynamic(() => import('./DashboardCharts'), {
  loading: () => <StitchLoading />,
  ssr: false,
});

export default function DashboardView() {
  const refresh = useDashboardRefresh();
  const walletData = useWalletsData();
  const transactionData = useTransactionsData();
  const transactions = transactionData.data ?? [];
  const history = useTransactionHistory(transactions);

  if (walletData.isLoading && transactionData.isLoading && !walletData.error && !transactionData.error) {
    return <StitchLoading centered />;
  }

  // History (Riwayat Transaksi Terbaru) dari state lokal (supaya bisa optimistic update)
  const transactionList = (
    <TransactionList transactions={filterTransactions(history, { rentang: 'bulanan' }).slice(0, 10)} />
  );

  return (
    <PullRefresh onRefresh={refresh}><div className="space-y-6 sm:space-y-7 relative overflow-x-clip">
      <DataStatus
        illustrated
        error={walletData.error || transactionData.error}
        loading={walletData.isLoading || transactionData.isLoading}
        retry={() => {
          if (walletData.error) void walletData.retry();
          if (transactionData.error) void transactionData.retry();
        }}
      />
      {/* 1. Kartu Dompet Kembar (Puskasw & Miskasw) Langsung di Atas */}
      {walletData.data && <StatCards wallets={walletData.data} />}

      {(transactionData.data || history.length > 0) && <>
      {/* 2. Spending Analysis (Chevron < MODE > & Swipeable dengan Watermark Stitch) */}
      {transactionData.data && <SpendingAnalysis transactions={transactions} />}

      {/* 3. History (Riwayat Transaksi Terbaru) */}
      <div className="space-y-3">
        <div className="px-1 flex items-center gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              History
            </h2>
            <p className="text-xs text-slate-400 font-medium">Last 30 Days</p>
          </div>
          {transactionData.data && <WrappedButton />}
        </div>
        <HistoryQueueError />
        {transactionList}
      </div>

      {/* 4. Bagian Grafik & Tren */}
      <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-purple-100 shadow-xs overflow-hidden">
        <CollapsibleSection title="Grafik & Analisis Tren" defaultOpen={false}>
          <DashboardCharts transactions={transactions} />
        </CollapsibleSection>
      </div>
      </>}
    </div></PullRefresh>
  );
}
