import type { HistoryTransaction } from '../lib/transaction-history';
import HistoryGroups from './HistoryGroups';
import EmptyHistory from './EmptyHistory';
import { FiClock, FiTrendingDown, FiTrendingUp } from 'react-icons/fi';
import QueuedTransactionActions from './QueuedTransactionActions';
import { syncLabel } from '../lib/transaction-history';
import { dashboardHistoryPeriods } from '../lib/history-days';
import { openHistoryTool } from '../lib/history-tools';

function dayStatus(rows: HistoryTransaction[]) {
  if (rows.some(row => row.syncState === 'blocked')) return 'Perlu diperiksa';
  if (rows.some(row => row.syncState === 'waiting')) return 'Belum tersinkron';
}

const currency = new Intl.NumberFormat('id-ID');

export default function TransactionList({ transactions }: { transactions: HistoryTransaction[] }) {
  return (
    <HistoryGroups
      getPeriods={dashboardHistoryPeriods}
      dayStatus={dayStatus}
      items={transactions}
      emptyPeriod={<EmptyHistory hint="Tambah catatan lewat tombol +." />}
      getDate={t => t.tanggal}
      renderRow={(t, arriving) => (
          <li
            key={t.id}
            data-history-id={t.id}
            style={{ position: 'relative' }}
            className={`${arriving ? 'history-arriving ' : ''}${t.syncState ? 'history-pending ' : ''}bg-white/95 p-3.5 sm:p-4 rounded-[22px] border border-purple-100/70 shadow-xs flex justify-between items-center gap-3 transition-colors hover:bg-white`}
          >
            {!t.syncState && <button type="button" className="receipt-hit" aria-haspopup="dialog"
              aria-label={`Buka struk ${t.keterangan}`} onClick={() => openHistoryTool({ receipt: t })} />}
            <div className="flex items-center space-x-3 min-w-0 flex-1">
              {/* Ikon Lingkaran Kiri */}
              <div
                className={`history-item-icon w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  t.tipe === 'pengeluaran'
                    ? 'bg-slate-100 text-slate-800'
                    : 'bg-emerald-50 text-emerald-600'
                }`}
              >
                {t.syncState ? <FiClock size={18} aria-hidden="true" /> : t.tipe === 'pengeluaran' ? (
                  <FiTrendingDown size={18} className="stroke-[2]" />
                ) : (
                  <FiTrendingUp size={18} className="stroke-[2]" />
                )}
              </div>

              {/* Keterangan & Sumber + Tanggal */}
              <div className="min-w-0 flex-1">
                <p className="font-extrabold text-slate-900 text-sm sm:text-base break-words leading-tight">
                  {t.keterangan}
                </p>
                {t.syncState && <span className="history-sync-status">{syncLabel(t)}</span>}
                {t.syncState === 'blocked' && t.syncError && <p className="history-sync-error">{t.syncError}</p>}
                {t.syncState && <QueuedTransactionActions transaction={t} />}
                <p className="text-xs text-slate-400 font-medium truncate mt-1">
                  <span>{t.sumber === 'Saya' ? 'Puskasw' : 'Miskasw'}</span>
                  <span className="mx-1.5">•</span>
                  <span>
                    {new Date(t.tanggal).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </span>
                </p>
              </div>
            </div>

            {/* Nominal Kanan */}
            <p
              className={`font-black text-sm sm:text-base whitespace-nowrap text-right flex-shrink-0 ${
                t.tipe === 'pengeluaran' ? 'text-rose-500' : 'text-emerald-600'
              }`}
            >
              {t.tipe === 'pengeluaran' ? '-' : '+'}Rp {currency.format(t.jumlah)}
            </p>
          </li>
      )}
    />
  );
}
