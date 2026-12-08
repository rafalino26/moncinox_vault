'use client';

import Image from './FestiveImage';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export function StitchRocket({ compact = false }: { compact?: boolean }) {
  return <div className="stitch-rocket">
    <span className="stitch-rocket-flame" /><span className="stitch-rocket-fin fin-left" /><span className="stitch-rocket-fin fin-right" />
    <span className="stitch-rocket-hull" />
    <Image src="/stickers/stitchblue3.png" alt="" width={80} height={96} sizes={compact ? '28px' : '80px'} loading="eager" className="stitch-rocket-pilot" />
  </div>;
}

let lastPosition: { x: number; y: number; at: number } | null = null;
export function lastSubmitPosition() { return lastPosition && Date.now() - lastPosition.at < 1600 ? lastPosition : null; }

function ScreenFlight({ start }: { start: { x: number; y: number } }) {
  const orbit = useRef<HTMLSpanElement>(null);
  const stage = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const element = orbit.current;
    const root = stage.current;
    if (!element || !root || !element.animate) return;
    let animations: Animation[] = [];
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const layout = () => {
      animations.forEach(animation => animation.cancel());
      if (motion.matches) return;
      const viewport = window.visualViewport;
      const width = viewport?.width || window.innerWidth;
      const height = viewport?.height || window.innerHeight;
      const x = (viewport?.offsetLeft || 0) + width / 2;
      const y = (viewport?.offsetTop || 0) + height * .44;
      const a = Math.min(width * .28, 230), b = Math.min(height * .24, 190);
      root.style.left = `${x}px`; root.style.top = `${y}px`;
      root.style.setProperty('--launch-dx', `${start.x - x}px`);
      root.style.setProperty('--launch-dy', `${start.y - y}px`);
      let previous = Math.atan2(b, 2 * a) * 180 / Math.PI + 90;
      const initial = previous;
      const frames = Array.from({ length: 49 }, (_, index) => {
        const t = index / 48 * 2 * Math.PI;
        let angle = Math.atan2(b * Math.cos(t), 2 * a * Math.cos(2 * t)) * 180 / Math.PI + 90;
        while (angle - previous > 180) angle -= 360;
        while (angle - previous < -180) angle += 360;
        previous = angle;
        return { transform: `translate(${a * Math.sin(2 * t)}px, ${b * Math.sin(t)}px) rotate(${angle}deg)` };
      });
      animations = [
        element.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${initial}deg)` }], { duration: 550, fill: 'forwards', easing: 'ease-in-out' }),
        element.animate(frames, { duration: 3600, delay: 550, iterations: Infinity, easing: 'linear' }),
      ];
    };
    const visibility = () => animations.forEach(animation => document.hidden ? animation.pause() : animation.play());
    layout(); window.addEventListener('resize', layout); motion.addEventListener('change', layout); document.addEventListener('visibilitychange', visibility);
    return () => { const rect = element.getBoundingClientRect(); lastPosition = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, at: Date.now() }; animations.forEach(animation => animation.cancel()); window.removeEventListener('resize', layout); motion.removeEventListener('change', layout); document.removeEventListener('visibilitychange', visibility); };
  }, [start]);
  return <span className="submit-flight-screen" aria-hidden="true"><span ref={stage} className="submit-screen-launch" style={{ '--launch-dx': '0px', '--launch-dy': '0px' } as CSSProperties}>
    <span ref={orbit} className="submit-screen-orbit"><span className="submit-screen-model"><StitchRocket /></span></span>
  </span></span>;
}

export function StitchSubmitRocket({ spinning }: { spinning: boolean }) {
  const anchor = useRef<HTMLSpanElement>(null);
  const [start, setStart] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!spinning) { setStart(null); return; }
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      const rect = anchor.current?.getBoundingClientRect();
      setStart(!motion.matches && rect ? { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 } : null);
    };
    update(); motion.addEventListener('change', update);
    return () => motion.removeEventListener('change', update);
  }, [spinning]);
  return <span ref={anchor} className={`stitch-submit-rocket${spinning ? ' is-flying' : ''}`} aria-hidden="true">
    <span className="stitch-submit-spinner">
      <span className="stitch-submit-orbit"><span className="stitch-submit-scale"><StitchRocket compact /></span></span>
    </span>
    {spinning && start && createPortal(<ScreenFlight start={start} />, document.body)}
  </span>;
}

export function StitchPeek() {
  return <span className="stitch-peek" aria-hidden="true">
    <Image src="/stickers/stitchblue3.png" alt="" width={64} height={77} sizes="64px" className="stitch-peek-character" />
  </span>;
}

export function StitchFlight({ compact = false }: { compact?: boolean }) {
  return <span className={`stitch-flight${compact ? ' stitch-flight-compact' : ''}`} aria-hidden="true">
    <Image src="/stickers/stitchblue3.png" alt="" width={80} height={88} sizes={compact ? '36px' : '80px'} loading="eager" className="stitch-flight-character" />
    <span className="stitch-flight-dots"><i /><i /><i /></span>
  </span>;
}

export function StitchLoading({ centered = false }: { centered?: boolean }) {
  return <div className={`stitch-loading-scene${centered ? ' stitch-loading-centered' : ''}`} role="status" aria-live="polite">
    <div className="stitch-rocket-stage" aria-hidden="true">
      <span className="stitch-rocket-spark spark-one" /><span className="stitch-rocket-spark spark-two" />
      <span className="stitch-rocket-streak streak-one" /><span className="stitch-rocket-streak streak-two" /><span className="stitch-rocket-streak streak-three" />
      <div className="stitch-rocket-launch"><StitchRocket /></div>
    </div>
    <p>Memuat data<span className="stitch-rocket-ellipsis" aria-hidden="true">…</span></p>
  </div>;
}

export function StitchActionLabel({ pending, children, pendingLabel = 'Menyimpan…' }: {
  pending: boolean;
  children: ReactNode;
  pendingLabel?: string;
}) {
  return <span className="stitch-saving">
    <StitchSubmitRocket spinning={pending} />
    <span role={pending ? 'status' : undefined}>{pending ? pendingLabel : children}</span>
  </span>;
}
