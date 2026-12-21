'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motionAllowed } from '../lib/motion-preferences';
import Image from './FestiveImage';
import { useTheme } from './ThemeProvider';

export function RouteRunner({ index }: { index: number }) {
  const runner = useRef<HTMLSpanElement>(null);
  const previous = useRef(index);
  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = index;
    const el = runner.current;
    if (!el?.animate || !el.offsetWidth || from < 0 || index < 0 || index === from || !motionAllowed()) return;
    const dir = Math.sign(index - from);
    const poses = [0, .24, .52, .78, 1].map((t, i) => ({
      opacity: i === 0 || i === 4 ? 0 : 1,
      transform: `translate(${(from + (index - from) * t) * 100}%, ${[0,-9,-3,-8,0][i]}px) rotate(${[0,12,-8,9,0][i] * dir}deg)`,
    }));
    const flight = el.animate(poses, { duration: 285, easing: 'ease-out' });
    const main = document.querySelector('main')?.animate([
      { transform: 'translateX(' + dir * 16 + 'px)', opacity: .8 }, { transform: 'translateX(0)', opacity: 1 },
    ], { duration: 215, easing: 'ease-out' });
    return () => { flight.cancel(); main?.cancel(); };
  }, [index]);
  return <span className="route-runner" ref={runner} aria-hidden="true"><Image src="/stickers/stitchblue3.png" alt="" width={29} height={34} sizes="30px" /></span>;
}

export function Atmosphere() {
  const { preference } = useTheme();
  const glow = useRef<HTMLSpanElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = glow.current!, layer = sky.current!;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    let animation: Animation | undefined;
    const update = () => { layer.dataset.active = String(motionAllowed()); };
    let pointer: number | undefined;
    const follow = (event: PointerEvent) => {
      if (pointer !== event.pointerId || !animation || animation.playState !== 'running') return;
      el.style.translate = `${event.clientX}px ${event.clientY}px`;
    };
    const release = () => { pointer = undefined; };
    const touch = (event: PointerEvent) => {
      if (!event.isPrimary || layer.dataset.active !== 'true' || !el.animate ||
        (event.target as Element).closest('input,textarea,dialog,.compose-backdrop')) return;
      animation?.cancel();
      pointer = event.pointerId;
      el.style.translate = `${event.clientX}px ${event.clientY}px`;
      animation = el.animate([{ opacity: .85, transform: 'scale(.2)' }, { opacity: 0, transform: 'scale(1)' }], { duration: 460, easing: 'ease-out' });
    };
    update();
    document.addEventListener('visibilitychange', update); media.addEventListener('change', update);
    window.addEventListener('pointerdown', touch, { passive: true });
    window.addEventListener('pointermove', follow, { passive: true });
    window.addEventListener('pointercancel', release);
    window.addEventListener('pointerup', release);
    return () => {
      animation?.cancel(); document.removeEventListener('visibilitychange', update); media.removeEventListener('change', update);
      window.removeEventListener('pointerdown', touch);
      window.removeEventListener('pointermove', follow);
      window.removeEventListener('pointercancel', release);
      window.removeEventListener('pointerup', release);
    };
  }, [preference.decorations]);
  return <>
    <div ref={sky} className="ambient-sky" aria-hidden="true"><i /><i /></div>
    <span className="touch-glow" ref={glow} aria-hidden="true">✦</span>
  </>;
}

export function ShakeSetting({ open }: { open: boolean }) {
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState('');
  const pathname = usePathname();
  const { preference } = useTheme();
  async function toggle() {
    if (enabled) { setEnabled(false); return; }
    setError('');
    const sensor = window.DeviceMotionEvent as (typeof DeviceMotionEvent & { requestPermission?: () => Promise<string> }) | undefined;
    try {
      if (!sensor || (sensor.requestPermission && await sensor.requestPermission() !== 'granted')) throw Error();
      setEnabled(true);
    } catch { setError('Sensor gerak tidak tersedia atau izin belum diberikan.'); }
  }
  useEffect(() => {
    if (!enabled || pathname !== '/' || open) return;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    let last = 0, cooldown = 0, peak = 0;
    const shake = (event: DeviceMotionEvent) => {
      const now = performance.now();
      if (now < cooldown || now - last < 85) return;
      last = now;
      const a = event.acceleration?.x != null ? event.acceleration : event.accelerationIncludingGravity;
      if (!a || Math.hypot(a.x || 0, a.y || 0, a.z || 0) < 19) return;
      if (peak && now - peak < 520 && !document.querySelector('dialog[open],.compose-backdrop')) {
        cooldown = now + 4000; window.dispatchEvent(new Event('moncinox:shake'));
      }
      peak = now;
    };
    const update = () => {
      window.removeEventListener('devicemotion', shake);
      if (motionAllowed()) window.addEventListener('devicemotion', shake, { passive: true });
    };
    update(); document.addEventListener('visibilitychange', update); media.addEventListener('change', update);
    return () => {
      document.removeEventListener('visibilitychange', update); media.removeEventListener('change', update);
      window.removeEventListener('devicemotion', shake);
    };
  }, [enabled, pathname, open, preference.decorations]);
  return <div className="shake-setting">
    <button type="button" role="switch" aria-checked={enabled} onClick={toggle}>Goyang HP di dashboard <span /></button>
    <p className="theme-intensity-hint">{error || 'Hanya untuk sesi ini saat animasi aktif.'}</p>
  </div>;
}
