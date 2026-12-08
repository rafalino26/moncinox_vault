'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import CharacterPuppet from './CharacterPuppet';
import { StitchRocket, lastSubmitPosition } from './StitchMotion';
import { motionAllowed } from '../lib/motion-preferences';

export function CompanionGuide({ origin }: { origin: { x: number; y: number } }) {
  const node = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(false);
  useEffect(() => { if (motionAllowed()) setActive(true); }, []);
  useEffect(() => {
    if (!active || !node.current) return;
    let frame = 0, attempts = 0; let flight: Animation | undefined;
    const start = () => {
      const panel = document.querySelector<HTMLElement>('.transaction-compose');
      if (!panel && ++attempts < 12) { frame = requestAnimationFrame(start); return; }
      if (!panel || !node.current) { setActive(false); return; }
      const companion = panel.querySelector<HTMLElement>('.form-companion');
      const x = innerWidth / 2 - panel.offsetWidth / 2 + (companion ? companion.offsetLeft + companion.offsetWidth / 2 : panel.offsetWidth - 90);
      const y = (innerWidth < 640 ? innerHeight - panel.offsetHeight : (innerHeight - panel.offsetHeight) / 2) + (companion ? companion.offsetTop + companion.offsetHeight / 2 : 62);
      flight = node.current.animate([
        { opacity: .9, transform: `translate(${origin.x - 38}px,${origin.y - 48}px) scale(.42) rotate(-12deg)` },
        { opacity: 1, transform: `translate(${origin.x - 70}px,${Math.min(origin.y - 160, y + 70)}px) scale(.85) rotate(12deg)`, offset: .45 },
        { opacity: 0, transform: `translate(${x - 38}px,${y - 48}px) scale(.7) rotate(0)` },
      ], { duration: 430, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' });
    };
    frame = requestAnimationFrame(start); const timer = setTimeout(() => setActive(false), 650);
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); flight?.cancel(); };
  }, [active, origin]);
  return active ? createPortal(<span className="companion-guide" ref={node} aria-hidden="true"><CharacterPuppet className="puppet-wave" /></span>, document.body) : null;
}

export default function ConfirmedLanding() {
  const [landing, setLanding] = useState<{ source: string; id: number } | null>(null);
  const node = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const receive = (event: Event) => {
      const detail = (event as CustomEvent<{ source?: string; count: number; kind: string }>).detail;
      if (location.pathname !== '/' || !motionAllowed() || detail.count !== 1 || !['create', 'income-create'].includes(detail.kind)) return;
      if (detail.source !== 'Saya' && detail.source !== 'Pacar_Saya') return;
      const rect = document.querySelector(`[data-wallet-person="${detail.source}"]`)?.getBoundingClientRect();
      if (rect && rect.top >= 0 && rect.bottom < innerHeight) setLanding({ source: detail.source, id: Date.now() });
    };
    window.addEventListener('moncinox:confirmed', receive); return () => window.removeEventListener('moncinox:confirmed', receive);
  }, []);
  useEffect(() => {
    if (!landing || !node.current) return;
    const wallet = document.querySelector<HTMLElement>(`[data-wallet-person="${landing.source}"]`);
    if (!wallet) { setLanding(null); return; }
    const rect = wallet.getBoundingClientRect();
    const destination = { x: rect.left + rect.width * .75, y: rect.top + rect.height * .4 };
    const last = lastSubmitPosition(); const start = last || { x: innerWidth * .5, y: innerHeight * .43 };
    const angle = Math.atan2(destination.y - start.y, destination.x - start.x) * 180 / Math.PI + 90;
    const animation = node.current.animate([
      { opacity: .9, transform: `translate(${start.x - 24}px,${start.y - 32}px) rotate(${angle}deg) scale(1)` },
      { opacity: 1, transform: `translate(${destination.x - 24}px,${destination.y - 32}px) rotate(${angle}deg) scale(.6)`, offset: .8 },
      { opacity: 0, transform: `translate(${destination.x - 24}px,${destination.y - 32}px) rotate(0deg) scale(.15)` },
    ], { duration: 450, easing: 'ease-in-out', fill: 'both' });
    let bounce: Animation | undefined;
    const impact = setTimeout(() => { if (motionAllowed() && wallet.isConnected) bounce = wallet.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.035)' }, { transform: 'scale(.99)' }, { transform: 'scale(1)' }], { duration: 280, easing: 'ease-out' }); }, 350);
    const timer = setTimeout(() => setLanding(null), 700);
    return () => { animation.cancel(); bounce?.cancel(); clearTimeout(impact); clearTimeout(timer); };
  }, [landing]);
  return landing ? createPortal(<span ref={node} className="confirmed-landing" aria-hidden="true"><span className="landing-rocket"><StitchRocket /></span></span>, document.body) : null;
}
