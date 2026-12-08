'use client';

import { useEffect, useRef, useState } from 'react';
import CharacterPuppet from './CharacterPuppet';
import { motionAllowed } from '../lib/motion-preferences';

export default function FormCompanion({ amount, kind, busy }: { amount: string; kind: 'pengeluaran' | 'tabungan' | 'income'; busy: boolean }) {
  const root = useRef<HTMLButtonElement>(null);
  const [hasPeekSpace, setHasPeekSpace] = useState(false);
  const [idle, setIdle] = useState(false);
  const [reaction, setReaction] = useState('rest');
  const greetingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (greetingTimer.current) clearTimeout(greetingTimer.current); }, []);
  const greet = () => { if (busy || greetingTimer.current || !motionAllowed()) return; setReaction('wave'); greetingTimer.current = setTimeout(() => { greetingTimer.current = null; setReaction('rest'); }, 800); };
  const previous = useRef({ amount, kind });
  useEffect(() => {
    const node = root.current, panel = node?.closest<HTMLElement>('.transaction-compose');
    if (!node || !panel) return;
    let timer: ReturnType<typeof setTimeout>;
    let measureTimer: ReturnType<typeof setTimeout>;
    const measure = () => { const space = panel.getBoundingClientRect().top - 16; panel.style.setProperty('--peek-rise', `${Math.max(0, Math.min(96, space))}px`); setHasPeekSpace(space >= 64); };
    const active = (event?: Event) => { if (event?.target instanceof Element && event.target.closest('.form-companion, .form-idle-peek')) return; clearTimeout(timer); setIdle(false); if (!busy && motionAllowed()) timer = setTimeout(() => { if (motionAllowed() && !document.querySelector('dialog[open]')) setIdle(true); }, 2200); };
    const visibility = () => { if (document.hidden) { clearTimeout(timer); setIdle(false); } else active(); };
    active(); measureTimer = setTimeout(measure, 400);
    panel.addEventListener('input', active); panel.addEventListener('pointerdown', active); panel.addEventListener('keydown', active);
    window.visualViewport?.addEventListener('resize', measure); window.addEventListener('resize', measure); document.addEventListener('visibilitychange', visibility);
    return () => { clearTimeout(timer); clearTimeout(measureTimer); panel.removeEventListener('input', active); panel.removeEventListener('pointerdown', active); panel.removeEventListener('keydown', active); window.visualViewport?.removeEventListener('resize', measure); window.removeEventListener('resize', measure); document.removeEventListener('visibilitychange', visibility); };
  }, [busy]);
  useEffect(() => {
    const changed = previous.current.amount !== amount || previous.current.kind !== kind;
    previous.current = { amount, kind };
    setReaction('rest'); if (!changed || busy || !motionAllowed()) return;
    let reset: ReturnType<typeof setTimeout>;
    const timer = setTimeout(() => { setReaction(kind === 'tabungan' ? 'hug' : kind === 'income' ? 'wave' : 'look'); reset = setTimeout(() => setReaction('rest'), 800); }, 500);
    return () => { clearTimeout(timer); clearTimeout(reset); };
  }, [amount, kind, busy]);
  return <><button type="button" onClick={greet} disabled={busy} aria-label="Sapa karakter di form" ref={root} className="form-companion" data-idle={idle && !busy} data-reaction={reaction} data-busy={busy}><CharacterPuppet className={reaction === 'wave' ? 'puppet-wave' : ''} /></button>
    {idle && !busy && hasPeekSpace && <button type="button" className="form-idle-peek" onClick={greet} aria-label="Sapa karakter yang mengintip di atas form"><CharacterPuppet variant="peek" className={reaction === 'wave' ? 'puppet-wave' : ''} /></button>}
  </>;
}
