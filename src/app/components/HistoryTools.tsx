'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { FiX } from 'react-icons/fi';
import type { HistoryTool } from '../lib/history-tools';

const Receipt = dynamic(() => import('./Receipt'), { loading: () => <p role="status">Menyiapkan struk…</p> });
const Timeline = dynamic(() => import('./Timeline'), { loading: () => <p role="status">Memuat riwayat…</p> });

export default function HistoryTools() {
  const [tool, setTool] = useState<HistoryTool | null>(null);
  const ref = useRef<HTMLDialogElement>(null);
  const touchedDialog = useRef(false);
  const pathname = usePathname();
  useEffect(() => {
    setTool(null);
    const show = (e: Event) => {
      if (!document.querySelector('dialog[open],.compose-backdrop')) setTool((e as CustomEvent<HistoryTool>).detail);
    };
    window.addEventListener('moncinox:history-tool', show);
    return () => window.removeEventListener('moncinox:history-tool', show);
  }, [pathname]);
  useEffect(() => {
    const el = ref.current;
    if (!el || !tool) return;
    const overflow = document.body.style.overflow;
    touchedDialog.current = false;
    document.body.style.overflow = 'hidden';
    el.showModal();
    return () => { el.close(); document.body.style.overflow = overflow; };
  }, [tool]);
  if (!tool) return null;
  const receipt = 'receipt' in tool;
  return <dialog className="past-dialog" ref={ref} aria-labelledby="past-title" onCancel={() => setTool(null)}
    onPointerDownCapture={() => { touchedDialog.current = true; }}
    onClickCapture={event => {
      // A long press can end over the new dialog and generate a click on release.
      if (!touchedDialog.current && event.detail > 0) {
        event.preventDefault();
        event.stopPropagation();
      }
    }}
    onClick={e => { if (e.target === e.currentTarget) setTool(null); }}>
    <div className="past-shell">
      <header><h2 id="past-title">{receipt ? 'Struk transaksi' : tool.replay ? 'Replay harian' : 'Riwayat saldo'}</h2>
        <button className="past-close" aria-label="Tutup" onClick={() => setTool(null)}><FiX /></button>
      </header>
      {receipt ? <Receipt row={tool.receipt}/> : <Timeline initialOwner={tool.owner} replay={tool.replay}/>}
    </div>
  </dialog>;
}
