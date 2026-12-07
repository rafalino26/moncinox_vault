'use client';

import { useLayoutEffect, useRef } from 'react';
import Image from './FestiveImage';
const formatter = new Intl.NumberFormat('id-ID');
const format = (value: number) => `${value < 0 ? '-' : ''}Rp ${formatter.format(Math.abs(value))}`;

export default function AnimatedBalance({ value }: { value: number }) {
  const root = useRef<HTMLSpanElement>(null);
  const number = useRef<HTMLSpanElement>(null);
  const displayed = useRef(value);
  useLayoutEffect(() => {
    const element = number.current, wrapper = root.current;
    if (!element || !wrapper) return;
    const from = displayed.current;
    const finish = () => { displayed.current = value; element.textContent = format(value); wrapper.dataset.changing = 'false'; };
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (from === value || document.hidden || media.matches || document.documentElement.dataset.decorations === 'calm') { finish(); return; }
    element.textContent = format(from);
    let frame = 0;
    wrapper.dataset.changing = 'true';
    const started = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - started) / 360);
      displayed.current = Math.round(from + (value - from) * (1 - (1 - progress) ** 3));
      element.textContent = format(displayed.current);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    const stop = () => { cancelAnimationFrame(frame); finish(); };
    frame = requestAnimationFrame(tick);
    const timer = setTimeout(stop, 700);
    media.addEventListener('change', stop); document.addEventListener('visibilitychange', stop);
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); media.removeEventListener('change', stop); document.removeEventListener('visibilitychange', stop); };
  }, [value]);
  return <span ref={root} className="animated-balance" aria-label={format(value)}>
    <span ref={number} aria-hidden="true">{format(value)}</span>
    <span className="balance-buddy" aria-hidden="true"><Image src="/stickers/stitchblue3.png" alt="" width={30} height={36} sizes="30px" /></span>
  </span>;
}
