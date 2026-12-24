'use client';

import { useEffect, useRef, useState } from 'react';
import Image from './FestiveImage';
import { useTheme } from './ThemeProvider';
import { useGardenLevel } from './WalletContext';
import { timeScene } from '../lib/mini-world';
import { motionAllowed } from '../lib/motion-preferences';
import type { ConfirmedDelivery } from '../lib/offline-queue';

type Activity = 'friend' | 'butterfly' | 'fall' | 'gift' | 'bag' | 'coin' | 'party' | 'water' | 'fish' | 'visit';
const hours = { morning: 'pagi', day: 'siang', sunset: 'sore', night: 'malam', midnight: 'tengah malam' };

function Landscape({ night, level }: { night: boolean; level: number }) {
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
    {level >= 1 && <g className="garden-flowers">
      {[37,48,59,153,162].map((x,i) => <g key={x} transform={`translate(${x} ${56 + i%2 * 4})`}>
        <path d="M0 8V0m0 7-4-3m4 2 4-3" stroke="#608765" strokeWidth="1.6"/>
        <path d="M0-2Q-5-7-3-1q-6 3 1 3 3 6 4 0 7-1 1-4 0-6-3 0" fill={i%2 ? '#fff' : '#ffadbc'}/>
        <circle r="1.6" fill="#ffc341"/>
      </g>)}
    </g>}
    {level >= 2 && <g><ellipse cx="187" cy="64" rx="21" ry="6" fill="#85c6d9" stroke="#fff9e5" strokeWidth="1.5"/>
      <path d="M178 63h8m9 3h6" stroke="white" strokeLinecap="round"/>
      <path className="pond-fish" d="M191 63q5-6 10 0l4-3v6l-4-3q-5 5-10 0" fill="#ffb565"/>
    </g>}
    {level >= 3 && <g stroke="var(--pine)" strokeWidth="1.6" strokeLinejoin="round">
      <path d="M72 58V31M82 60V41m-10 5h10m-10 5h10m-10 5h10" />
      <path d="M58 39q-12-5-3-15-1-11 11-11 7-10 15 0 14-1 12 11 7 14-10 16" fill="#90b995"/>
      <path d="M60 29h24v14H60Z" fill="#fdd1a2"/><path d="M56 29 72 17l16 12Z" fill="var(--hill)"/>
      <path d="M68 42v-9h8v9" fill="#fff4be"/>
    </g>}
  </svg>;
}

function Prop({ activity }: { activity: Activity | null }) {
  if (activity === 'visit') return <Image src="/stickers/stitchpink.png" width={22} height={29} sizes="28px" alt="" className="tree-visitor" />;
  if (activity === 'fish' || activity === 'water') return <svg className="garden-action" viewBox="0 0 240 72" fill="none">
    {activity === 'fish' ? <>
      <path d="M130 45q25-39 56-22" stroke="#986344" strokeWidth="3" strokeLinecap="round"/>
      <path d="M186 23v39" stroke="#fffcdf"/><circle cx="186" cy="61" r="3" fill="#f68971"/>
    </> : <>
      <path d="M84 40q7-17 14 1l6 15H83L68 40l16 6Z" fill="#76bdd2" stroke="#517b91" strokeWidth="1.5"/>
      <path className="garden-drops" d="M61 44l-3 4m9-3-2 4m-9-6-5 3" stroke="#5ab4d4" strokeWidth="2" strokeLinecap="round"/>
    </>}
  </svg>;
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
  const level = useGardenLevel();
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
    if (!motionAllowed()) setActivity(null);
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
        const options: Activity[] = ['friend', 'butterfly'];
        if (level >= 1) options.push('water');
        if (level >= 2) options.push('fish');
        if (level >= 3) options.push('visit');
        if (!el.dataset.activity && !document.querySelector('dialog[open], .compose-backdrop')) play(options[Math.floor(Math.random() * options.length)]);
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
      clearTimeout(hourTimer); clearTimeout(surprise);
      observer.disconnect(); media.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('moncinox:confirmed', confirmed);
      window.removeEventListener('moncinox:shake', shake);
    };
  }, [preference.decorations, level]);
  useEffect(() => () => clearTimeout(timer.current), []);
  return <button ref={root} type="button" className="mini-world" data-time={scene} data-activity={activity || undefined}
    data-level={level} aria-label={'Sapa karakter di Mini World ' + hours[scene]} onClick={event => {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = event.detail ? (event.clientX - rect.left) / rect.width : .5;
      if (level >= 3 && x < .4 && event.clientY < rect.top + rect.height * .58) play('visit');
      else if (level >= 1 && x < .4) play('water');
      else if (level >= 2 && x > .65) play('fish');
      else play(activity === 'friend' ? 'butterfly' : 'friend');
    }}>
    <span aria-hidden="true">
      <Landscape night={night} level={level} />
      <span className="world-pet"><Image src="/stickers/stitchblue3.png" alt="" width={47} height={55} sizes="48px" />
        {night && !activity && <><i>z ᶻ</i><span className="world-blanket" /></>}
        {scene === 'day' && !activity && <span className="world-ball" />}
        {scene === 'morning' && !activity && <span className="world-mug" />}
      </span>
      <Prop activity={activity} />
    </span>
  </button>;
}
