'use client';

import { useEffect, useRef, useState } from 'react';
import Image from './FestiveImage';
import { useTheme } from './ThemeProvider';

export type StitchActivityKind = 'cozy' | 'shopping' | 'gift';
const labels: Record<StitchActivityKind, string> = {
  cozy: 'Sapa Stitch dan Angel di ayunan',
  shopping: 'Sapa Stitch yang sedang belanja',
  gift: 'Buka hadiah bersama Stitch dan Angel',
};

function Sparkles({ cozy }: { cozy: boolean }) {
  return <svg className="activity-reaction" viewBox={cozy ? '0 0 160 112' : '0 0 160 160'} fill="none" focusable="false">
    <g className="activity-pop pop-one"><path d="M27 29c-8-12-20 2 0 14 20-12 8-26 0-14Z" fill="var(--scene-mid, #d7a3cf)" /></g>
    <g className="activity-pop pop-two"><path d="m127 26 3 7 8 1-6 5 1 8-6-4-7 4 2-8-6-5 8-1Z" fill="#e9cea2" /></g>
    <g className="activity-pop pop-three"><path d="M86 11c-6-9-15 2 0 11 15-9 6-20 0-11Z" fill="var(--scene-mid, #d7b4ec)" /></g>
    {!cozy && <g className="activity-pop pop-four"><path d="m12 78 4-5m126 2 5 4M112 9l3 6" stroke="var(--scene-mid, #e5c4ed)" strokeWidth="3" strokeLinecap="round" /></g>}
  </svg>;
}

function CozyScene() {
  return <>
    <svg className="activity-art activity-shadow" viewBox="0 0 160 112" fill="none" focusable="false"><ellipse cx="80" cy="103" rx="55" ry="5" fill="var(--activity-shadow)" /></svg>
    <span className="activity-swing">
      <svg className="activity-art" viewBox="0 0 160 112" fill="none" focusable="false">
        <path d="m17 5 18 78m108-78-18 78" stroke="var(--scene-mid, #b798cf)" strokeWidth="2" strokeLinecap="round" />
        <circle cx="17" cy="5" r="3" fill="var(--scene-mid, #d5bddf)" /><circle cx="143" cy="5" r="3" fill="var(--scene-mid, #d5bddf)" />
      </svg>
      <span className="activity-character cozy-blue"><Image src="/stickers/stitchblue3.png" alt="" width={80} height={94} sizes="48px" className="activity-stitch-image activity-cozy-image" /></span>
      <span className="activity-character cozy-angel"><Image src="/stickers/stitchpink.png" alt="" width={74} height={91} sizes="44px" className="activity-stitch-image" /></span>
      <svg className="activity-art activity-foreground" viewBox="0 0 160 112" fill="none" focusable="false">
        <path d="M30 77q50 13 100 0l-8 18q-42 13-84 0Z" fill="var(--scene-mid, #c7a6da)" stroke="var(--scene-deep, #aa87bf)" strokeWidth="1.5" />
        <path d="M43 84q37 9 74 0m-67 8q29 7 58 0" stroke="var(--scene-light, #f4e5fa)" strokeWidth="2" strokeLinecap="round" />
        <g className="activity-cocoa"><path d="M65 68h22v15q-11 8-22 0Z" fill="var(--scene-light, #fff5fa)" stroke="var(--scene-mid, #bda0cb)" strokeWidth="1.5" /><path d="M87 71q13-2 9 9-3 4-9 1" stroke="var(--scene-light, #f4e2f3)" strokeWidth="3" /><path d="m74 75 2-2 2 2-2 3Z" fill="var(--scene-mid, #d1a8d9)" /></g>
        <g stroke="var(--scene-mid, #d0b2dc)" strokeWidth="2" strokeLinecap="round"><path className="activity-steam steam-one" d="M71 62q-5-4 0-8" /><path className="activity-steam steam-two" d="M79 62q-5-4 0-8" /></g>
      </svg>
    </span>
  </>;
}

function ShoppingScene() {
  return <>
    <svg className="activity-art activity-shadow" viewBox="0 0 160 160" fill="none" focusable="false"><ellipse cx="82" cy="148" rx="64" ry="7" fill="var(--activity-shadow)" /><path d="m132 38 2 5 6 1-5 1-3 6-1-6-5-1 5-1Z" fill="var(--scene-mid, #dfc3ec)" /></svg>
    <span className="activity-character shopping-stitch"><Image src="/stickers/stitchblue3.png" alt="" width={112} height={128} sizes="(min-width: 640px) 116px, 84px" className="activity-stitch-image" /></span>
    <svg className="activity-art activity-foreground" viewBox="0 0 160 160" fill="none" focusable="false">
      <g className="activity-shopping-bag">
        <path d="m37 88-5 52q49 13 98-1l-6-51Z" fill="var(--scene-mid, #b994d0)" stroke="var(--scene-deep, #9973b1)" strokeWidth="2" strokeLinejoin="round" />
        <path d="M57 93V83q1-14 16-14t16 14v10" stroke="var(--scene-light, #eee0f6)" strokeWidth="4" strokeLinecap="round" />
        <path d="m92 96 10-17 12 12-9 11" fill="var(--scene-light, #dec8ec)" /><path d="m102 84 6 6" stroke="var(--scene-light, #faf0ff)" strokeWidth="2" />
        <path d="M70 110c-11-14-24 6 0 19 24-13 11-33 0-19Z" fill="var(--scene-light, #ead8f2)" />
        <path d="m116 95 6 40" stroke="var(--scene-deep, #9d79b3)" strokeWidth="1.5" />
      </g>
      <g className="activity-small-bag"><path d="M12 110h35l4 35H8Z" fill="var(--scene-light, #e6d3ed)" stroke="var(--scene-mid, #b99acb)" strokeWidth="1.5" /><path d="M20 114v-8q10-16 18 0v8" stroke="var(--scene-deep, #a987be)" strokeWidth="2.5" strokeLinecap="round" /><path d="m26 124 2 4 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z" fill="var(--scene-mid, #bb96cd)" /></g>
      <g className="activity-receipt"><path d="m119 108 10-26 14 5-10 26-3-4-4 1-3-4Z" fill="#fff4e8" stroke="var(--scene-mid, #d2b9cb)" strokeWidth="1.2" /><path d="m128 91 8 3m-10 2 8 3m-10 2 6 2" stroke="var(--scene-mid, #ba9ebf)" strokeWidth="1.3" /></g>
    </svg>
  </>;
}

function GiftScene() {
  return <>
    <svg className="activity-art activity-shadow" viewBox="0 0 160 160" fill="none" focusable="false"><ellipse cx="82" cy="149" rx="65" ry="7" fill="var(--activity-shadow)" /></svg>
    <span className="activity-character gift-blue"><Image src="/stickers/stitchblue3.png" alt="" width={90} height={116} sizes="(min-width: 640px) 94px, 70px" className="activity-stitch-image" /></span>
    <span className="activity-character gift-angel"><Image src="/stickers/stitchpink.png" alt="" width={72} height={94} sizes="(min-width: 640px) 78px, 56px" className="activity-stitch-image" /></span>
    <svg className="activity-art activity-foreground" viewBox="0 0 160 160" fill="none" focusable="false">
      <path d="M27 105h111v35q-55 14-111 0Z" fill="var(--scene-mid, #d2b3e1)" stroke="var(--scene-deep, #af8bc2)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M76 107h15v39H76Z" fill="#fff0e8" /><path d="M33 115h38" stroke="var(--scene-light, #e6d3ee)" strokeWidth="2" strokeLinecap="round" />
      <g className="activity-gift-lid"><path d="M23 93q60 6 119 0v16H23Z" fill="var(--scene-light, #e2c7ed)" stroke="var(--scene-deep, #af8bc2)" strokeWidth="2" strokeLinejoin="round" /><path d="M76 94h15v15H76Z" fill="#fff0e8" /><path d="M83 95q-40-2-32-20 14-11 32 20Zm0 0q40-2 32-20-14-11-32 20Z" fill="var(--scene-light, #f7e7f6)" stroke="var(--scene-mid, #c5a0d6)" strokeWidth="2" /><circle cx="83" cy="94" r="7" fill="var(--scene-mid, #bd97d0)" /></g>
      <path d="m17 64 2 5 6 1-5 2-1 5-2-5-5-2 5-1Zm127-32 2 4 4 1-4 1-2 4-1-4-4-1 4-1Z" fill="#ead1ac" />
    </svg>
  </>;
}

export default function StitchActivity({ activity, placement = 'hero' }: { activity: StitchActivityKind; placement?: 'hero' | 'heading' }) {
  const { preference } = useTheme();
  const activityLabel = preference.theme.startsWith('nailong') ? labels[activity].replace('Stitch dan Angel', 'Nailong dan temannya').replace('Stitch', 'Nailong') : labels[activity];
  const root = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [reaction, setReaction] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    let visible = true;
    const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;
    const sync = () => { element.dataset.paused = String(!visible || document.hidden || Boolean(connection?.saveData)); };
    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer?.observe(element); sync();
    document.addEventListener('visibilitychange', sync);
    connection?.addEventListener('change', sync);
    return () => {
      observer?.disconnect(); document.removeEventListener('visibilitychange', sync); connection?.removeEventListener('change', sync);
      if (timer.current !== null) clearTimeout(timer.current);
    };
  }, []);

  const play = () => {
    if (timer.current !== null) return;
    setReaction(value => (value + 1) % 3);
    setPlaying(true);
    timer.current = setTimeout(() => { timer.current = null; setPlaying(false); }, 1600);
  };

  return <button ref={root} type="button" className={`stitch-activity activity-${activity} activity-${placement}`} data-reaction={reaction} data-playing={playing} data-paused="true" aria-label={activityLabel} title="Ketuk untuk menyapa" onClick={play} onPointerEnter={event => { if (event.pointerType === 'mouse') play(); }}>
    <span className="activity-scene" aria-hidden="true">
      {activity === 'cozy' ? <CozyScene /> : activity === 'shopping' ? <ShoppingScene /> : <GiftScene />}
      <span className="activity-sleepy" aria-hidden="true"><svg viewBox="0 0 42 44" fill="none"><path d="M14 5a10 10 0 1 0 12 12A10 10 0 0 1 14 5Z" fill="var(--scene-mid, #d7b4ec)"/><g fill="currentColor" fontFamily="sans-serif" fontWeight="700"><text x="8" y="38" fontSize="10">z</text><text x="26" y="30" fontSize="14">z</text></g></svg></span>
      <Sparkles cozy={activity === 'cozy'} />
    </span>
  </button>;
}
