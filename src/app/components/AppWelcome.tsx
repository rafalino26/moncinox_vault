'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import CharacterPuppet from './CharacterPuppet';
import { motionAllowed } from '../lib/motion-preferences';
const awayMs = 30 * 60 * 1000;
const key = 'moncinox:welcome-seen:v1';

export default function AppWelcome() {
  const [visit, setVisit] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const giant = useRef(false);
  useEffect(() => {
    let last = 0;
    try { last = Number(sessionStorage.getItem(key)) || 0; } catch { /* Session memory still works. */ }
    let timer: ReturnType<typeof setTimeout> | undefined;
    const remember = () => { last = Date.now(); try { sessionStorage.setItem(key, String(last)); } catch {} };
    const dismiss = () => { if (timer) clearTimeout(timer); setVisit(0); };
    const greet = (force = false) => {
      if (motionAllowed() && (force || !last || Date.now() - last >= awayMs) && !document.querySelector('.compose-backdrop, dialog[open]')) {
        if (timer) clearTimeout(timer);
        giant.current = force;
        setVisit(Date.now()); timer = setTimeout(dismiss, 3500);
      }
      remember();
    };
    const visibility = () => { if (document.hidden) { dismiss(); remember(); } else greet(); };
    const surprise = () => greet(true);
    window.addEventListener('moncinox:hello', surprise);
    greet(); document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pagehide', remember); window.addEventListener('pointerdown', dismiss, { passive: true }); window.addEventListener('keydown', dismiss);
    return () => { window.removeEventListener('moncinox:hello', surprise); if (timer) clearTimeout(timer); document.removeEventListener('visibilitychange', visibility); window.removeEventListener('pagehide', remember); window.removeEventListener('pointerdown', dismiss); window.removeEventListener('keydown', dismiss); };
  }, []);
  useEffect(() => {
    const node = stage.current; if (!node || !visit || !motionAllowed()) return;
    let animation: Animation | undefined; let started = false;
    const image = node.querySelector<HTMLImageElement>(document.documentElement.dataset.theme?.startsWith('nailong') ? '.nailong-character-image img' : 'img.stitch-character-image');
    const begin = () => {
      if (started || !image?.complete || !image.naturalWidth || !motionAllowed()) return;
      started = true; node.dataset.ready = 'true';
      const destination = document.querySelector('.character-switch')?.getBoundingClientRect();
      const dx = (destination ? destination.left + destination.width / 2 : innerWidth - 65) - innerWidth / 2;
      const dy = (destination ? destination.top + destination.height / 2 : 35) - innerHeight * .43;
      animation = node.animate([
        { opacity: 0, transform: 'translateY(22px) scale(.7)' }, { opacity: 1, transform: 'translateY(0) scale(1)', offset: .2 },
        { opacity: 1, transform: 'rotate(-4deg)', offset: .65 }, { opacity: 0, transform: `translate(${dx}px,${dy}px) scale(.12)` },
      ], { duration: giant.current ? 1700 : 780, easing: 'ease-in-out', fill: 'both' });
      void animation.finished.then(() => setVisit(0)).catch(() => {});
    };
    image?.addEventListener('load', begin); begin();
    const timeout = setTimeout(() => { if (!started) setVisit(0); }, 2500);
    return () => { image?.removeEventListener('load', begin); clearTimeout(timeout); animation?.cancel(); };
  }, [visit]);
  return visit ? createPortal(<div className="app-welcome" aria-hidden="true"><div ref={stage} className="welcome-character" data-giant={giant.current}><CharacterPuppet className={giant.current ? 'puppet-wave' : ''} /></div></div>, document.body) : null;
}
