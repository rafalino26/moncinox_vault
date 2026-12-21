'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { FiChevronLeft, FiChevronRight, FiDownload, FiX } from 'react-icons/fi';
import { calendarDateLabel } from '../lib/dates';
import { monthKey, monthlyRecap, shiftMonth } from '../lib/monthly-recap';
import { savingsGoal, setSavingsGoal } from '../lib/mini-world';
import { useIncomeData, useTransactionsData } from './WalletContext';
import { useTheme } from './ThemeProvider';
import Image from './FestiveImage';
import './wrapped.css';

const currency = new Intl.NumberFormat('id-ID');
const rp = (n: number) => 'Rp ' + currency.format(n);
const label = (key: string) => new Date(key + '-01T12:00:00').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
const chapters = ['Arus uang', 'Tabungan berdua', 'Hari paling boros', 'Dibanding bulan lalu'];

function Goal({ total }: { total: number }) {
  const [goal, setGoal] = useState(savingsGoal);
  const [editing, setEditing] = useState(false);
  const [failed, setFailed] = useState(false);
  if (!editing) return <button type="button" className="wrap-goal" onClick={() => setEditing(true)}>
    {goal ? (total >= goal ? 'Target tercapai! ' : 'Target bulanan ') + rp(goal) : '+ Atur target tabungan bulanan'}
  </button>;
  return <form className="wrap-goal-editor" onSubmit={event => {
    event.preventDefault();
    const value = Number(new FormData(event.currentTarget).get('goal'));
    if (!Number.isSafeInteger(value) || value < 0) return;
    try { setSavingsGoal(value); setGoal(value); setEditing(false); }
    catch { setFailed(true); }
  }}>
    <label>Target per bulan di HP ini (Rp)
      <input name="goal" inputMode="numeric" defaultValue={goal || ''} pattern="[0-9]{0,15}" maxLength={15} placeholder="Kosongkan untuk hapus" />
    </label>
    <button type="submit">Simpan</button>
    {failed && <span role="alert">Penyimpanan perangkat tidak tersedia.</span>}
  </form>;
}

export default function MonthlyWrapped({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const { preference } = useTheme();
  const transactions = useTransactionsData(), income = useIncomeData();
  const [today] = useState(() => new Date());
  const current = monthKey(today);
  const [month, setMonth] = useState(() => today.getDate() <= 3 ? shiftMonth(current, -1) : current);
  const [slide, setSlide] = useState(0);
  const [exportState, setExportState] = useState<'idle' | 'saving' | 'failed'>('idle');
  const recap = useMemo(() => transactions.data && income.data
    ? monthlyRecap(month, transactions.data, income.data) : null, [transactions.data, income.data, month]);
  const cached = transactions.fromCache || income.fromCache || transactions.error || income.error;
  const turn = (step: number) => setSlide(old => Math.max(0, Math.min(chapters.length - 1, old + step)));
  const change = (step: number) => { setSlide(0); setMonth(shiftMonth(month, step)); setExportState('idle'); };
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { el.close(); document.body.style.overflow = previous; };
  }, []);

  async function download() {
    if (!recap) return;
    setExportState('saving');
    try {
      const { savePoster } = await import('../lib/wrapped-poster');
      await savePoster(month, label(month), recap, preference.theme.startsWith('nailong'));
      setExportState('idle');
    } catch { setExportState('failed'); }
  }

  const savedBy = recap && recap.saved > 0
    ? recap.savings.Saya === recap.savings.Pacar_Saya ? 'Sama banyak' : (recap.savings.Saya > recap.savings.Pacar_Saya ? 'Puskasw' : 'Miskasw') + ' paling banyak menabung'
    : 'Belum ada tabungan';
  return <dialog ref={dialog} className="wrapped" aria-label="Monthly Wrapped" onCancel={onClose}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}
    onKeyDown={event => {
      if (event.target instanceof HTMLInputElement) return;
      if (event.key === 'ArrowLeft') turn(-1);
      if (event.key === 'ArrowRight') turn(1);
    }}>
    <div className="wrap-shell">
      <header><strong>Monthly Wrapped</strong><button onClick={onClose} aria-label="Tutup rekap"><FiX /></button></header>
      <div className="wrap-month">
        <button aria-label="Bulan sebelumnya" onClick={() => change(-1)} disabled={month <= '1000-01'}><FiChevronLeft /></button>
        <strong>{label(month)}</strong>
        <button aria-label="Bulan berikutnya" disabled={month >= current} onClick={() => change(1)}><FiChevronRight /></button>
      </div>
      {!recap ? <p role="status">{transactions.error || income.error ?
        <>Data rekap belum tersedia. <button onClick={() => { void transactions.retry(); void income.retry(); }}>Coba lagi</button></> : 'Memuat rekap…'}</p> :
        !recap.count ? <>
          <p role="status">Belum ada catatan tersinkron di bulan ini.</p>
          {month === current && <Goal total={0} />}
        </> : <>
        <div className="wrap-progress">{chapters.map((chapter, i) =>
          <button key={chapter} aria-label={chapter} aria-current={i === slide ? 'step' : undefined} onClick={() => setSlide(i)} />)}</div>
        <section className="wrap-stage" aria-live="polite"
          onTouchStart={event => {
            const t = event.touches[0];
            start.current = event.touches.length === 1 && !(event.target instanceof HTMLInputElement) ? { x: t.clientX, y: t.clientY } : null;
          }}
          onTouchCancel={() => { start.current = null; }}
          onTouchEnd={event => {
            if (!start.current) return;
            const t = event.changedTouches[0], dx = t.clientX - start.current.x;
            if (Math.abs(dx) > Math.max(42, Math.abs(t.clientY - start.current.y) * 1.4)) turn(dx < 0 ? 1 : -1);
            start.current = null;
          }}>
          <div key={month + slide} className="wrap-page">
            <div className="wrap-art" aria-hidden="true"><Image src={slide === 1 ? '/stickers/stitchbareng.png' : slide === 2 ? '/stickers/stitchblue.png' : '/stickers/stitchblue3.png'} alt="" width={110} height={106} sizes="110px" /></div>
            <h2>{chapters[slide]}</h2>
            {slide === 0 && <>
              <h3>{recap.count} catatan</h3>
              <dl><dt>Pemasukan</dt><dd>{rp(recap.received)}</dd><dt>Pengeluaran</dt><dd>{rp(recap.spent)}</dd><dt>Tabungan</dt><dd>{rp(recap.saved)}</dd></dl>
            </>}
            {slide === 1 && <>
              <h3>{rp(recap.saved)}</h3><p>{savedBy}</p>
              <dl><dt>Puskasw</dt><dd>{rp(recap.savings.Saya)}</dd><dt>Miskasw</dt><dd>{rp(recap.savings.Pacar_Saya)}</dd></dl>
              {month === current && <Goal total={recap.saved} />}
            </>}
            {slide === 2 && (recap.largest ? <>
              <h3>{rp(recap.peakAmount)}</h3><p>Pengeluaran pada {calendarDateLabel(recap.peak)}</p>
              <dl><dt>Transaksi terbesar</dt><dd>{rp(recap.largest.jumlah)}</dd></dl>
              <p className="wrap-description">{recap.largest.keterangan}</p>
            </> : <p>Belum ada pengeluaran.</p>)}
            {slide === 3 && <>
              <h3>{label(recap.previousKey)}</h3><p>Selisih dari total bulan sebelumnya</p>
              <dl>{Object.entries({
                Pemasukan: recap.received - recap.previousReceived,
                Pengeluaran: recap.spent - recap.previousSpent,
                Tabungan: recap.saved - recap.previousSaved,
              }).map(([name, diff]) =>
                <div key={name}><dt>{name}</dt><dd>{diff === 0 ? 'Sama' : (diff > 0 ? '+ ' : '− ') + rp(Math.abs(diff))}</dd></div>)}</dl>
            </>}
          </div>
        </section>
        <footer>
          <button onClick={() => turn(-1)} disabled={!slide} aria-label="Kartu sebelumnya"><FiChevronLeft /></button>
          <button className="wrap-save" onClick={download} disabled={exportState === 'saving'}><FiDownload /> {exportState === 'saving' ? 'Menyiapkan…' : 'Simpan rekap PNG'}</button>
          <button onClick={() => turn(1)} disabled={slide === chapters.length - 1} aria-label="Kartu berikutnya"><FiChevronRight /></button>
        </footer>
        {exportState === 'failed' && <p role="alert">Gambar gagal disimpan. Coba lagi.</p>}
      </>}
      <small>{cached ? 'Data tersimpan · ' : ''}Hanya catatan yang sudah tersinkron</small>
    </div>
  </dialog>;
}
