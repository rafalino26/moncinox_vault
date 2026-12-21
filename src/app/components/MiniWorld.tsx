'use client';

import { useEffect, useRef, useState } from 'react';
import Image from './FestiveImage';
import { useTheme } from './ThemeProvider';
import { timeScene } from '../lib/mini-world';
import { motionAllowed } from '../lib/motion-preferences';
import type { ConfirmedDelivery } from '../lib/offline-queue';

type Activity = 'friend' | 'butterfly' | 'fall' | 'gift' | 'bag' | 'coin' | 'party';
const hours = { morning: 'pagi', day: 'siang', sunset: 'sore', night: 'malam', midnight: 'tengah malam' };

function Landscape({ night }: { night: boolean }) {
  return <svg className="world-valley" viewBox="0 0 240 72" fill="none">
    {night ? <>
      <path d="M48 8a14 14 0 1 0 15 18A16 16 0 0 1 48 8" fill="#fff1bb"/>
      <path d="M22 26l2 5 4 1-4 1-2 5-1-5-5-1 5-1Zm64-16 1 4 4 1-4 1-1 4-1-4-4-1 4-1Zm93 1 2 5 4 1-4 1-2 5-1-5-5-1 5-1Z" fill="#fff7da"/>
      <path d="M151 12h2m-87 21h2m146-13h2M15 17h2" stroke="white" strokeWidth="2" strokeLinecap="round"/>
    </> : <>
      <circle className="world-sun" cx="51" cy="23" r="15" fill="#ffda85" stroke="#fff6cc" strokeWidth="3"/>
      <path className="world-cloud" d="M18 36a7 7 0 0 1 8-8 10 10 0 0 1 19 1q10-2 10 7ZM149 23q0-6 6-6 5-12 14 0 6 0 7 6Z" fill="#fffaf6"/>
    </>}
    <path d="M0 60q38-41 92-11t77-9q43-15 71 18v14H0" fill="var(--hill)" opacity=".68"/>
    <g stroke="var(--pine)" strokeWidth="2" strokeLinejoin="round">
      <path d="M64 59 74 31l10 28Zm-11 4 8-21 8 21Zm151-6 9-29 11 29Z" fill="var(--pine)" />
      <path d="M168 41h32v20h-32z" fill="#fff0dd"/><path d="M164 42l20-18 21 18Z" fill="var(--hill)"/>
      <path d="M173 57V46h8v11m6-4v-7h7v7z" fill="#ffcf70"/>
    </g>
    <path d="M0 68q69-19 124-10t116-8v22H0" fill="var(--meadow)"/>
    <path d="M14 68q57-22 115-5t111-4" stroke="#fff" strokeOpacity=".6" strokeWidth="3"/>
    <path d="M44 66h2m-12 1h1m125-2h2m43-5h1m-9 3h2" stroke="var(--pine)" strokeWidth="2" strokeLinecap="round"/>
  </svg>;
}

function Prop({ activity }: { activity: Activity | null }) {
  if (activity === 'friend') return <Image src="/stickers/stitchpink.png" width={37} height={47} sizes="38px" alt="" className="world-friend" />;
  if (!activity || activity === 'fall') return null;
  return <svg className="world-prop" viewBox="0 0 60 64" fill="none" stroke="var(--pine)" strokeWidth="2.2" strokeLinejoin="round">
    {activity === 'bag' && <><path d="M11 27h36l6 32H6Z" fill="var(--hill)"/><path d="M19 32V21a10 10 0 0 1 20 0v11"/><path d="M29 43q-10-12-12-1 1 6 12 11 18-9 10-14-6-3-10 4" stroke="none" fill="white"/></>}
    {activity === 'gift' && <><rect x="7" y="27" width="46" height="32" rx="6" fill="#fff0c3"/><path d="M30 59V27m0 0Q0 19 11 11q10-5 19 16 9-21 19-16 11 8-19 16" strokeWidth="5"/><rect x="4" y="23" width="52" height="11" rx="3" fill="var(--hill)"/></>}
    {activity === 'coin' && <><rect x="9" y="34" width="43" height="26" rx="10" fill="#fff2c9"/><path d="M20 40h21"/><circle className="world-coin" cx="30" cy="16" r="11" fill="#ffcf65"/></>}
    {activity === 'butterfly' && <path className="world-fly" d="M21 20Q-5-2 6 26q-4 19 15 4 18 15 15-4 13-26-15-6" fill="#f8c4db"/>}
    {activity === 'party' && <path d="M4 16l12 12 12-21 12 21 16-12-6 34H9Z" fill="#ffda85"/>}
  </svg>;
}

export default function MiniWorld() {
  const { preference } = useTheme();
  const root = useRef<HTMLButtonElement>(null);
  const [scene, setScene] = useState<keyof typeof hours>(() => timeScene(new Date().getHours()));
  const [activity, setActivity] = useState<Activity | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const night = scene === 'night' || scene === 'midnight';
  function play(next: Activity) {
    if (!motionAllowed() || root.current?.dataset.paused !== 'false') return;
    clearTimeout(timer.current);
    setActivity(next);
    timer.current = setTimeout(() => setActivity(null), next === 'party' ? 5000 : 3400);
  }

  useEffect(() => {
    const el = root.current!;
    let visible = true;
    let hourTimer: ReturnType<typeof setTimeout>, surprise: ReturnType<typeof setTimeout>;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      clearTimeout(hourTimer); clearTimeout(surprise);
      const now = new Date();
      setScene(timeScene(now.getHours()));
      el.dataset.paused = String(!visible || !motionAllowed());
      if (document.hidden || !visible) return;
      const next = new Date(now); next.setMinutes(60, 0, 0);
      hourTimer = setTimeout(update, next.getTime() - now.getTime() + 50);
      if (motionAllowed()) surprise = setTimeout(() => {
        if (!el.dataset.activity && !document.querySelector('dialog[open], .compose-backdrop')) play(Math.random() < .4 ? 'friend' : 'butterfly');
        update();
      }, (preference.decorations === 'lively' ? 16000 : 37000) + Math.random() * 17000);
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    const confirmed = (event: Event) => {
      const item = (event as CustomEvent<ConfirmedDelivery & { milestone?: boolean }>).detail;
      if (item.count !== 1) return;
      if (item.kind === 'income-create') play('gift');
      if (item.kind === 'create') play(item.milestone ? 'party' : item.tipe === 'tabungan' ? 'coin' : 'bag');
    };
    const shake = () => play('fall');
    observer.observe(el); update();
    document.addEventListener('visibilitychange', update);
    media.addEventListener('change', update);
    window.addEventListener('moncinox:confirmed', confirmed);
    window.addEventListener('moncinox:shake', shake);
    return () => {
      clearTimeout(timer.current); clearTimeout(hourTimer); clearTimeout(surprise);
      observer.disconnect(); media.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('moncinox:confirmed', confirmed);
      window.removeEventListener('moncinox:shake', shake);
    };
  }, [preference.decorations]);
  return <button ref={root} type="button" className="mini-world" data-time={scene} data-activity={activity || undefined}
    aria-label={'Sapa karakter di Mini World ' + hours[scene]} onClick={() => play(activity === 'friend' ? 'butterfly' : 'friend')}>
    <span aria-hidden="true">
      <Landscape night={night} />
      <span className="world-pet"><Image src="/stickers/stitchblue3.png" alt="" width={47} height={55} sizes="48px" />
        {night && !activity && <><i>z ᶻ</i><span className="world-blanket" /></>}
        {scene === 'day' && !activity && <span className="world-ball" />}
        {scene === 'morning' && !activity && <span className="world-mug" />}
      </span>
      <Prop activity={activity} />
    </span>
  </button>;
}
