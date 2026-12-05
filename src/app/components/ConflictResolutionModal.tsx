'use client';

import { useEffect, useRef, useState } from 'react';
import ComposeDialog from './ComposeDialog';
import { StitchActionLabel } from './StitchMotion';
import { useOfflineTransactions } from './WalletContext';
import type { PendingInput, QueuedTransaction } from '../lib/offline-queue';
import { personName, rupiah } from '../lib/ledger';

export default function ConflictResolutionModal({ item, onClose }: { item: QueuedTransaction; onClose: () => void }) {
  const queue = useOfflineTransactions();
  const [fresh, setFresh] = useState<PendingInput | null | undefined>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<'server' | 'mine' | null>(null);
  const lock = useRef(false);
  const [reload, setReload] = useState(0);
  const income = item.kind?.startsWith('income') === true;
  const deleting = item.kind === 'delete' || item.kind === 'income-delete';
  useEffect(() => {
    const controller = new AbortController(); let live = true;
    const timer = setTimeout(() => controller.abort(), 15000);
    setLoading(true); setFresh(undefined); setError('');
    void (async () => {
      try {
        if (!item.target) throw Error('Data awal konflik tidak tersedia.');
        if (!navigator.onLine) throw Error('Hubungkan internet untuk memuat data server terbaru.');
        const response = await fetch(`/api/web/conflict-record?entity=${income ? 'income' : 'transaction'}&id=${encodeURIComponent(item.target.id)}`, { cache: 'no-store', signal: controller.signal });
        const body = await response.json();
        if (!response.ok || !Object.hasOwn(body, 'record')) throw Error(body.error || 'Data server belum bisa dimuat.');
        if (live) setFresh(body.record);
      } catch (error) { if (live) setError(error instanceof Error ? error.message : 'Data server belum bisa dimuat.'); }
      finally { clearTimeout(timer); if (live) setLoading(false); }
    })();
    return () => { live = false; controller.abort(); clearTimeout(timer); };
  }, [item.target, income, reload]);

  const choose = async (choice: 'server' | 'mine') => {
    if (lock.current || loading || fresh === undefined) return;
    lock.current = true; setSaving(choice); setError('');
    try {
      if (choice === 'server') await queue.discardRejected(item.id);
      else {
        if (!fresh) throw Error('Catatan sudah dihapus dari server. Perubahan tidak bisa diterapkan ke catatan ini.');
        await queue.resolveConflict(item.id, fresh, item.revision);
        void queue.sync();
      }
      onClose();
    } catch (error) { setError(error instanceof Error ? error.message : 'Pilihan belum bisa disimpan.'); }
    finally { lock.current = false; setSaving(null); }
  };

  const column = (title: string, record: PendingInput | null | undefined, mine = false) => <section className="conflict-column" aria-label={title}>
    <h3>{title}</h3>
    {record ? <dl>
      <dt>Tindakan</dt><dd>{mine ? deleting ? 'Hapus catatan' : 'Simpan perubahan' : 'Data tersimpan'}</dd>
      <dt>Nominal</dt><dd className={fresh && fresh.jumlah !== item.transaction.jumlah ? 'conflict-difference' : ''}>{rupiah(record.jumlah)}</dd>
      <dt>{income ? 'Penerima' : 'Pemilik'}</dt><dd className={fresh && fresh.sumber !== item.transaction.sumber ? 'conflict-difference' : ''}>{personName(record.sumber)}</dd>
      <dt>Tanggal</dt><dd className={fresh && fresh.tanggal !== item.transaction.tanggal ? 'conflict-difference' : ''}>{income ? new Date(record.tanggal).toLocaleString('id-ID') : new Date(record.tanggal).toLocaleDateString('id-ID')}</dd>
      {!income && <><dt>Jenis</dt><dd className={fresh && fresh.tipe !== item.transaction.tipe ? 'conflict-difference' : ''}>{record.tipe === 'tabungan' ? 'Tabungan' : 'Pengeluaran'}</dd><dt>Keterangan</dt><dd className={fresh && fresh.keterangan !== item.transaction.keterangan ? 'conflict-difference' : ''}>{record.keterangan}</dd></>}
    </dl> : <p>{loading ? 'Memuat…' : record === null ? 'Sudah dihapus dari server' : 'Belum bisa dimuat'}</p>}
  </section>;

  return <ComposeDialog title="Periksa perubahan" subtitle="Pilih data yang ingin dipakai" busy={!!saving} onClose={onClose}>
    <div className="compose-form">
      <div className="compose-fields">
        <div className="conflict-columns">{column('Perubahanmu', item.transaction, true)}{column('Data server', fresh)}</div>
        {fresh === null && <p className="compose-confirm-message">Catatan sudah dihapus. Gunakan data server untuk membatalkan perubahan lokal ini.</p>}
        {fresh && <p className="conflict-help">Pilihanmu diperiksa lagi saat dikirim. Kalau data berubah lagi, kamu akan diminta membandingkan ulang.</p>}
        {error && <p role="alert" className="compose-error">{error}</p>}
        {!loading && !saving && <button type="button" className="compose-secondary" onClick={() => setReload(value => value + 1)}>Muat ulang data server</button>}
      </div>
      <footer className="compose-footer conflict-actions">
        <button type="button" className="compose-secondary" disabled={loading || fresh === undefined || !!saving} onClick={() => { void choose('server'); }}>Gunakan data server</button>
        <button type="button" className="compose-submit" disabled={loading || !fresh || !!saving} onClick={() => { void choose('mine'); }}>
          <StitchActionLabel pending={saving === 'mine'}>{deleting ? 'Tetap hapus catatan' : 'Gunakan perubahan saya'}</StitchActionLabel>
        </button>
      </footer>
    </div>
  </ComposeDialog>;
}
