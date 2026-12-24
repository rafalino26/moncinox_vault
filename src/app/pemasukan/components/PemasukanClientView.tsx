'use client';

import HistoryGroups from '@/app/components/HistoryGroups';
import { openHistoryTool } from '@/app/lib/history-tools';
import EmptyHistory from '@/app/components/EmptyHistory';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import type { Pemasukan } from '@prisma/client';
import { FiArrowDownLeft, FiClock, FiBarChart2, FiEdit2, FiList, FiPlus, FiTrash2 } from 'react-icons/fi';
import { useIncomeData, useOfflineTransactions, useIncomeHistory, HistoryQueueError } from '@/app/components/WalletContext';
import { incomeInput, syncLabel } from '@/app/lib/transaction-history';
import QueuedTransactionActions from '@/app/components/QueuedTransactionActions';
import ConfirmationModal from '@/app/components/ConfirmationModal';
import AddUangSakuModal from '@/app/components/AddUangSakuModal';
import EditTransactionModal from '@/app/components/EditTransactionModal';
import DataStatus from '@/app/components/DataStatus';
import LedgerHero from '@/app/components/ledger/LedgerHero';
import LedgerFilters, { useLedgerQuery } from '@/app/components/ledger/LedgerFilters';
import LedgerSelect from '@/app/components/ledger/LedgerSelect';
import { filterIncome, incomeEntries, personName, rupiah, periodLabels } from '@/app/lib/ledger';
import { calendarDateKey, calendarDateLabel } from '@/app/lib/dates';
import { useQueuedFormSave } from '@/app/components/useQueuedFormSave';
import { StitchLoading } from '@/app/components/StitchMotion';

const LedgerChart = dynamic(() => import('@/app/components/ledger/LedgerChart'), { ssr: false,
  loading: () => <StitchLoading /> });

export default function PemasukanClientView() {
  const incomeData = useIncomeData();
  const queue = useOfflineTransactions();
  const deleting = useQueuedFormSave();
  const history = useIncomeHistory(incomeData.data ?? []);
  const { filters, update } = useLedgerQuery();
  const view = useSearchParams().get('view') || 'tabel';
  const [query, setQuery] = useState('');
  const search = useDeferredValue(query).trim().toLowerCase();
  const [visibleCount, setVisibleCount] = useState(50);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [itemToDelete, setItemToDelete] = useState<Pemasukan | null>(null);
  const [itemToEdit, setItemToEdit] = useState<Pemasukan | null>(null);
  const [selectedPerson, setSelectedPerson] = useState<'Saya' | 'Pacar_Saya'>('Saya');
  const [addPerson, setAddPerson] = useState<'Saya' | 'Pacar_Saya' | null>(null);
  const filterKey = JSON.stringify(filters);
  const filtered = useMemo(() => filterIncome(incomeData.data ?? [], JSON.parse(filterKey)).filter(item =>
    !search || `uang saku ${personName(item.sumber)} ${calendarDateLabel(calendarDateKey(item.createdAt))} ${item.jumlah}`.toLowerCase().includes(search)), [incomeData.data, filterKey, search]);
  const entries = useMemo(() => incomeEntries(filtered), [filtered]);
  const historyRows = useMemo(() => filterIncome(history, JSON.parse(filterKey)).filter(item =>
    !search || `uang saku ${personName(item.sumber)} ${calendarDateLabel(calendarDateKey(item.createdAt))} ${item.jumlah}`.toLowerCase().includes(search)), [history, filterKey, search]);
  useEffect(() => { setVisibleCount(50); }, [filterKey, search]);
  const handleDelete = async () => {
    if (!itemToDelete) return;
    setMutationError(null);
    await deleting.save(incomeInput(itemToDelete), () => queue.enqueue(incomeInput(itemToDelete), 'income-delete', { id: itemToDelete.id, expected: incomeInput(itemToDelete) }));
    setItemToDelete(null);
  };
  if (incomeData.isLoading && !incomeData.error) return <StitchLoading centered />;
  return <div className="ledger-page">
    <LedgerHero title="Pemasukan" subtitle="mizukuzuw & puzukuzuw" label="Total pemasukan" total={incomeData.data ? filtered.reduce((sum, item) => sum + item.jumlah, 0) : null}
      period={periodLabels[filters.rentang] || 'Hasil filter'} count={filtered.length} sticker="/stickers/stitchbareng3.png" activity="gift" />
    <div className="ledger-segments" aria-label="Penerima pemasukan">{[['semua', 'Semua'], ['Saya', 'Puskasw'], ['Pacar_Saya', 'Miskasw']].map(([value, label]) =>
      <button type="button" key={value} aria-pressed={filters.sumber === value} onClick={() => update('sumber', value)}>{label}</button>)}</div>
    <LedgerFilters filters={filters} update={update} search={query} onSearch={setQuery} income />
    <div className="ledger-add-income">
      <LedgerSelect<typeof selectedPerson> label="Uang saku untuk" value={selectedPerson} onChange={setSelectedPerson}
        options={[{ value: 'Saya', label: 'Puskasw' }, { value: 'Pacar_Saya', label: 'Miskasw' }]} />
      <button type="button" className="ledger-primary" onClick={() => setAddPerson(selectedPerson)}><FiPlus aria-hidden="true" />Tambah pemasukan</button>
    </div>
    <DataStatus error={incomeData.error} retry={incomeData.retry} loading={incomeData.isLoading} />
    {mutationError && <p role="alert" className="ledger-alert">{mutationError}</p>}
    <section className="ledger-sheet">
      <div className="ledger-view-tabs" aria-label="Tampilan pemasukan">{[{ value: 'tabel', label: 'Daftar', icon: FiList }, { value: 'grafik', label: 'Grafik', icon: FiBarChart2 }].map(item =>
        <button type="button" key={item.value} aria-pressed={view === item.value} onClick={() => update('view', item.value)}><item.icon aria-hidden="true" />{item.label}</button>)}</div>
      <HistoryQueueError />
      {(incomeData.data || historyRows.length > 0) && (view === 'grafik' ? <LedgerChart entries={entries} income /> : <>
        <div className="ledger-section-heading"><h2>Riwayat pemasukan</h2><span>{historyRows.length} catatan</span></div>
        {historyRows.length ? <HistoryGroups items={historyRows.slice(0, visibleCount)} scope={filterKey + search} getDate={item => item.createdAt} renderRow={(item, arriving) => <li key={item.id} className={`ledger-row${arriving ? ' history-arriving' : ''}${item.syncState ? ' history-pending' : ''}`}>
          <div className="ledger-row-main">
            {!item.syncState && <button type="button" className="receipt-hit" aria-haspopup="dialog"
              aria-label={`Buka struk pemasukan ${personName(item.sumber)}`} onClick={() => openHistoryTool({ receipt: item })} />}
            <span className="ledger-row-icon" aria-hidden="true">{item.syncState ? <FiClock /> : <FiArrowDownLeft />}</span><div className="ledger-row-description"><h3>Uang saku {personName(item.sumber)}</h3><p>{calendarDateLabel(calendarDateKey(item.createdAt))}</p></div><strong className="ledger-amount">+{rupiah(item.jumlah)}</strong></div>
          <div className="ledger-row-footer"><span className="ledger-tag">{item.syncState ? syncLabel(item) : 'Pemasukan'}</span>{item.syncState ? <QueuedTransactionActions transaction={{ ...item, tipe: 'pengeluaran', tanggal: item.createdAt, keterangan: 'Uang saku' }} /> : <div className="ledger-row-actions"><button type="button" aria-label={`Edit pemasukan ${personName(item.sumber)} ${rupiah(item.jumlah)}`} onClick={() => setItemToEdit(item)}><FiEdit2 aria-hidden="true" />Edit</button><button type="button" aria-label={`Hapus pemasukan ${personName(item.sumber)} ${rupiah(item.jumlah)}`} onClick={() => setItemToDelete(item)}><FiTrash2 aria-hidden="true" />Hapus</button></div>}</div>
          {item.syncState === 'blocked' && item.syncError && <p className="history-sync-error">{item.syncError}</p>}
        </li>} /> : <EmptyHistory hint="Coba pilih periode lain atau tambah uang saku." />}
        {historyRows.length > visibleCount && <button type="button" className="ledger-load-more" onClick={() => setVisibleCount(value => value + 50)}>Lihat lebih banyak · {visibleCount} dari {historyRows.length}</button>}
      </>)}
    </section>
    {addPerson && <AddUangSakuModal person={addPerson} personName={personName(addPerson)} onClose={() => setAddPerson(null)} />}
    {itemToEdit && <EditTransactionModal income transaction={{ ...itemToEdit, tipe: 'pengeluaran', tanggal: itemToEdit.createdAt, keterangan: 'Uang saku' }} onClose={() => setItemToEdit(null)} onSuccess={() => setItemToEdit(null)} />}
    {itemToDelete && <ConfirmationModal allowOffline tone="violet" title="Hapus pemasukan?" message={`Hapus uang saku ${personName(itemToDelete.sumber)} sebesar ${rupiah(itemToDelete.jumlah)}?`} onConfirm={handleDelete} onCancel={() => { deleting.reset(); setItemToDelete(null); }} />}
  </div>;
}
