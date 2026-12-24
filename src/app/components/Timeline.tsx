'use client';

import { useEffect, useMemo, useState } from 'react';
import { FiChevronLeft, FiChevronRight, FiPause, FiPlay, FiRotateCcw, FiSkipBack, FiSkipForward } from 'react-icons/fi';
import { useWalletsData, useIncomeData, useTransactionsData } from './WalletContext';
import { calendarDateKey, calendarDateLabel, parseCalendarDate } from '../lib/dates';
import { makeTimeline, money, ownerName, shiftDay, signed, type Owner } from '../lib/timeline';
import DatePicker from './DatePicker';
import Image from './FestiveImage';
import './timeline.css';

function utcDay(key: string) {
  return parseCalendarDate(key, true)!.getTime() / 86400000;
}

export default function Timeline({ initialOwner, replay }: { initialOwner: Owner; replay: boolean }) {
  const wallets = useWalletsData(), expenses = useTransactionsData(), income = useIncomeData();
  const [owner, setOwner] = useState(initialOwner);
  const [today] = useState(() => calendarDateKey(new Date()));
  const [day, setDay] = useState(today);
  const [step, setStep] = useState<number | null>(replay ? 0 : null);
  const [playing, setPlaying] = useState(false);
  const sources = [wallets, expenses, income];
  const cached = sources.some(resource => resource.fromCache || resource.error);
  const timeline = useMemo(() => {
    if (!wallets.data || !expenses.data || !income.data) return null;
    return makeTimeline(wallets.data, expenses.data, income.data, owner);
  }, [wallets.data, expenses.data, income.data, owner]);
  const first = timeline?.first && timeline.first < today ? timeline.first : today;
  const selectedDay = day < first ? first : day;
  const data = useMemo(() => timeline?.at(selectedDay), [timeline, selectedDay]);
  const count = data?.steps.length ?? 0;
  const position = Math.min(step ?? count, count);
  const current = data?.steps[position - 1];
  const done = position === count;
  const seek = (index: number | null) => { setPlaying(false); setStep(index); };
  const pick = (value: string) => { setDay(value); seek(replay ? 0 : null); };
  useEffect(() => {
    if (!playing || done) return;
    const timer = setTimeout(() => {
      setStep(position + 1);
      if (position + 1 >= count) setPlaying(false);
    }, 1250);
    return () => clearTimeout(timer);
  }, [playing, position, count, done]);
  useEffect(() => {
    const pause = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener('visibilitychange', pause);
    return () => document.removeEventListener('visibilitychange', pause);
  }, []);
  if (!data || !timeline) {
    if (sources.some(source => !source.data && source.error) || sources.every(source => source.data)) return <div role="status">
      Data saldo, pengeluaran, atau pemasukan belum tersedia. Coba lagi saat online.
      <button className="past-primary" onClick={() => sources.forEach(source => void source.retry())}>Coba lagi</button>
    </div>;
    return <p role="status">Memuat riwayat…</p>;
  }
  const balance = current?.balance ?? data.opening;
  const tone = current?.kind === 'Pemasukan' ? 'gift' : current?.kind === 'Tabungan' ? 'coin' : 'bag';
  const art = position === 0 || done ? '/stickers/stitchbareng.png' : tone === 'gift' ? '/stickers/stitchpink.png' : '/stickers/stitchblue3.png';
  return <div className="timeline">
    <div className="past-switch">{(['all','Saya','Pacar_Saya'] as const).map(person =>
      <button key={person} aria-pressed={owner === person} onClick={() => { setOwner(person); seek(replay ? 0 : null); }}>{ownerName(person)}</button>)}</div>
    <div className="past-date" onClickCapture={() => setPlaying(false)}>
      <button disabled={selectedDay <= first} aria-label="Hari sebelumnya" onClick={() => pick(shiftDay(selectedDay, -1))}><FiChevronLeft/></button>
      <DatePicker value={selectedDay} onChange={pick} min={first} max={today} label="Tanggal riwayat" required />
      <button disabled={selectedDay >= today} aria-label="Hari berikutnya" onClick={() => pick(shiftDay(selectedDay, 1))}><FiChevronRight/></button>
    </div>
    <div className="past-scene">
      <div className="past-character" key={selectedDay + owner + position} data-tone={tone} aria-hidden="true">
        <Image src={art} width={100} height={96} alt="" sizes="100px" loading="eager" />
      </div>
      <span>{!count ? 'Saldo' : done ? 'Saldo akhir' : position ? 'Saldo berjalan' : 'Saldo awal'}</span>
      <strong className="past-value">{money(balance)}</strong>
      <div className="past-event" key={position}>
        {current ? <><small>{current.kind} · {ownerName(current.source)}</small>
          <span>{current.title}</span><strong>{signed(current.delta)}</strong></> :
          <span>{count ? count + ' transaksi · ' + calendarDateLabel(selectedDay) : 'Tidak ada transaksi pada tanggal ini.'}</span>}
      </div>
    </div>
    <div className="past-days">
      <input type="range" aria-label="Geser tanggal saldo" aria-valuetext={calendarDateLabel(selectedDay)} disabled={first === today}
        min={utcDay(first)} max={utcDay(today)} value={utcDay(selectedDay)} onChange={event => pick(shiftDay(first, Number(event.target.value) - utcDay(first)))} />
      <small>{calendarDateLabel(first)}</small><small>Hari ini</small>
    </div>
    {count > 0 && <>
      <div className="past-ends"><span>Awal <b>{money(data.opening)}</b></span><span>Akhir <b>{money(data.closing)}</b></span></div>
      <div className="past-controls">
        <button disabled={!position} onClick={() => seek(position - 1)} aria-label="Langkah sebelumnya"><FiSkipBack/></button>
        <button className="past-primary" onClick={() => {
          if (playing && !done) { setPlaying(false); return; }
          if (done) setStep(0);
          setPlaying(true);
        }}>
          {done ? <FiRotateCcw/> : playing ? <FiPause/> : <FiPlay/>}
          {done ? 'Putar ulang' : playing ? 'Jeda' : 'Putar'} · {position}/{count}
        </button>
        <button disabled={done} onClick={() => seek(position + 1)} aria-label="Langkah berikutnya"><FiSkipForward/></button>
      </div>
    </>}
    <p className="past-note">{cached ? 'Data tersimpan. ' : ''}Saldo dihitung ulang dari catatan tersinkron menurut tanggal transaksi. Urutan dalam sehari bersifat ilustratif.</p>
  </div>;
}
