'use client';

import { useState } from 'react';
import type { Pemasukan, Transaction } from '@prisma/client';
import { FiDownload } from 'react-icons/fi';
import { calendarDateLabel } from '../lib/dates';
import { entryOf, money, ownerName } from '../lib/timeline';
import { useTheme } from './ThemeProvider';
import Image from './FestiveImage';
import './timeline.css';

export default function Receipt({ row }: { row: Transaction | Pemasukan }) {
  const entry = entryOf(row);
  const { preference } = useTheme();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const save = async () => {
    setSaving(true); setFailed(false);
    try {
      const { saveReceipt } = await import('../lib/save-receipt');
      await saveReceipt(entry, preference.theme.startsWith('nailong'));
    } catch { setFailed(true); }
    finally { setSaving(false); }
  };
  return <>
    <div className="ticket-slot" aria-hidden="true" />
    <div className="ticket-window"><article className="ticket-paper">
      <small>RaMon Vault</small>
      <h3>{entry.title}</h3>
      <strong>{money(Math.abs(entry.delta))}</strong>
      <dl>
        <dt>Tanggal</dt><dd>{calendarDateLabel(entry.day)}</dd>
        <dt>Jenis</dt><dd>{entry.kind}</dd>
        <dt>{entry.delta > 0 ? 'Penerima' : 'Sumber saldo'}</dt><dd>{ownerName(entry.source)}</dd>
      </dl>
      <Image src="/stickers/stitchblue3.png" width={65} height={76} alt="" sizes="65px" loading="eager" />
      <small>sudah tercatatww</small>
      <div className="ticket-code" aria-hidden="true" />
    </article></div>
    <button className="past-primary" onClick={save} disabled={saving}><FiDownload/>{saving ? 'Menyiapkan…' : 'Simpan struk PNG'}</button>
    {failed && <p role="alert">Struk gagal disimpan. Coba lagi.</p>}
  </>;
}
