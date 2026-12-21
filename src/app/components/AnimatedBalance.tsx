'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { motionAllowed } from '../lib/motion-preferences';
import Image from './FestiveImage';
const formatter = new Intl.NumberFormat('id-ID');
const format = (value: number) => `${value < 0 ? '-' : ''}Rp ${formatter.format(Math.abs(value))}`;

export default function AnimatedBalance({ value }: { value: number }) {
  const root = useRef<HTMLSpanElement>(null);
  const number = useRef<HTMLSpanElement>(null);
  const displayed = useRef(value);
  const [covered, setCovered] = useState(false);
  const tap = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useLayoutEffect(() => () => clearTimeout(tap.current), []);
  useLayoutEffect(() => {
    const element = number.current, wrapper = root.current;
    if (!element || !wrapper) return;
    const from = displayed.current;
    const finish = () => { displayed.current = value; element.textContent = format(value); wrapper.dataset.changing = 'false'; };
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (from === value || !motionAllowed()) { finish(); return; }
    element.textContent = format(from);
    let frame = 0;
    wrapper.dataset.changing = 'true';
    const waitForRocket = !!document.querySelector('.submit-flight-screen');
    const started = performance.now() + (waitForRocket ? 270 : 0);
    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - started) / 360));
      displayed.current = Math.round(from + (value - from) * (1 - (1 - progress) ** 3));
      element.textContent = format(displayed.current);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    const launch = () => { frame = requestAnimationFrame(tick); };
    const delay = waitForRocket ? setTimeout(launch, 270) : undefined;
    const stop = () => { clearTimeout(delay); cancelAnimationFrame(frame); finish(); };
    if (!delay) launch();
    const timer = setTimeout(stop, 700);
    media.addEventListener('change', stop); document.addEventListener('visibilitychange', stop);
    return () => { clearTimeout(delay); cancelAnimationFrame(frame); clearTimeout(timer); media.removeEventListener('change', stop); document.removeEventListener('visibilitychange', stop); };
  }, [value]);
  return <span ref={root} className="animated-balance" aria-label={format(value)} onClick={event => {
    if (!event.detail || !motionAllowed()) return;
    event.stopPropagation();
    if (tap.current || covered) {
      clearTimeout(tap.current);
      setCovered(true);
      tap.current = setTimeout(() => { tap.current = undefined; setCovered(false); }, 1500);
      return;
    }
    const card = event.currentTarget.closest<HTMLElement>('[data-wallet-person]');
    tap.current = setTimeout(() => {
      tap.current = undefined;
      if (card?.isConnected && !document.hidden && !document.querySelector('dialog[open],.compose-backdrop')) card.click();
    }, 220);
  }}>
    <span ref={number} aria-hidden="true">{format(value)}</span>
    {covered && <span className="balance-cover" aria-hidden="true"><Image src="/stickers/stitchblue2.png" alt="" width={100} height={48} sizes="100px" /></span>}
    <span className="balance-buddy" aria-hidden="true"><Image src="/stickers/stitchblue3.png" alt="" width={30} height={36} sizes="30px" /></span>
  </span>;
}
