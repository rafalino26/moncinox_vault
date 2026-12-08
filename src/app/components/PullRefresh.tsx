'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Image from './FestiveImage';
type Stage = 'idle' | 'pulling' | 'ready' | 'refreshing' | 'done' | 'error';
const labels: Record<Stage, string> = { idle: '', pulling: 'Tarik untuk memperbarui', ready: 'Lepas untuk memperbarui', refreshing: 'Memperbarui…', done: 'Sudah diperbarui', error: 'Belum bisa diperbarui' };

export default function PullRefresh({ children, onRefresh }: { children: ReactNode; onRefresh: () => Promise<void> }) {
  const root = useRef<HTMLDivElement>(null);
  const latest = useRef(onRefresh); latest.current = onRefresh;
  const [stage, setStage] = useState<Stage>('idle');
  const state = useRef<Stage>('idle');
  const running = useRef(false), mounted = useRef(true);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const change = (value: Stage) => { state.current = value; if (mounted.current) setStage(value); };
  const distance = (value: number) => root.current?.style.setProperty('--pull-distance', `${value}px`);
  const refresh = async () => {
    if (running.current) return;
    running.current = true; if (resetTimer.current) clearTimeout(resetTimer.current);
    change('refreshing'); distance(104);
    try { await latest.current(); if (mounted.current) change('done'); }
    catch { if (mounted.current) change('error'); }
    finally {
      running.current = false;
      if (mounted.current) resetTimer.current = setTimeout(() => { distance(0); change('idle'); }, state.current === 'error' ? 1600 : 600);
    }
  };
  const refreshRef = useRef(refresh); refreshRef.current = refresh;
  useEffect(() => {
    const element = root.current; if (!element) return;
    mounted.current = true; document.documentElement.dataset.dashboardPull = 'true';
    let gesture: { x: number; y: number; distance: number } | null = null;
    const reset = () => { gesture = null; if (!running.current) { distance(0); change('idle'); } };
    const start = (event: TouchEvent) => {
      if (event.touches.length !== 1) { reset(); return; }
      if (scrollY > 0 || running.current || document.querySelector('.compose-backdrop, dialog[open]')) return;
      if ((event.target as HTMLElement).closest('button, input, textarea, select, a, [role="button"], [role="switch"]')) return;
      if (resetTimer.current) clearTimeout(resetTimer.current);
      gesture = { x: event.touches[0].clientX, y: event.touches[0].clientY, distance: 0 };
    };
    const move = (event: TouchEvent) => {
      if (!gesture) return;
      if (event.touches.length !== 1 || scrollY > 0) { reset(); return; }
      const dx = Math.abs(event.touches[0].clientX - gesture.x), dy = event.touches[0].clientY - gesture.y;
      if (dy < 0 || (dx > 12 && dx > dy)) { reset(); return; }
      if (dy < 8 || dy < dx * 1.2) return;
      if (!event.cancelable) { reset(); return; }
      event.preventDefault(); gesture.distance = Math.min(112, dy * .45); distance(gesture.distance);
      const next = gesture.distance >= 72 ? 'ready' : 'pulling'; if (state.current !== next) change(next);
    };
    const finish = () => { const ready = gesture && gesture.distance >= 72; gesture = null; if (ready) void refreshRef.current(); else reset(); };
    const visibility = () => { element.dataset.paused = String(document.hidden); if (document.hidden) reset(); };
    element.addEventListener('touchstart', start, { passive: true }); element.addEventListener('touchmove', move, { passive: false }); element.addEventListener('touchend', finish); element.addEventListener('touchcancel', reset); document.addEventListener('visibilitychange', visibility);
    return () => { mounted.current = false; if (resetTimer.current) clearTimeout(resetTimer.current); delete document.documentElement.dataset.dashboardPull; element.removeEventListener('touchstart', start); element.removeEventListener('touchmove', move); element.removeEventListener('touchend', finish); element.removeEventListener('touchcancel', reset); document.removeEventListener('visibilitychange', visibility); };
  }, []);
  return <div ref={root} className="pull-refresh" data-stage={stage}>
    <button type="button" className="pull-refresh-accessible" onClick={() => void refresh()} disabled={stage === 'refreshing'}>Perbarui dashboard</button>
    <div className="pull-refresh-indicator" aria-hidden={stage === 'idle'}>
      <span className="pull-swing" aria-hidden="true"><svg className="pull-rope" viewBox="0 0 76 25" fill="none"><path d="M25 0v20m26-20v20" stroke="var(--scene-deep, #b995ce)" strokeWidth="2" strokeLinecap="round" /></svg><span className="pull-upside-down"><Image src="/stickers/stitchblue3.png" alt="" width={76} height={90} sizes="76px" /></span></span>
      <span role="status" aria-live="polite">{labels[stage]}</span>
    </div>
    <div className="pull-refresh-content">{children}</div>
  </div>;
}
