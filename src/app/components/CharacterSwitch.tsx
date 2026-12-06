'use client';

import Image from 'next/image';
import NailongImage from './NailongImage';
import { useTheme } from './ThemeProvider';
import type { Theme } from '../lib/theme';

export default function CharacterSwitch() {
  const { preference, changeTheme } = useTheme();
  const nailong = preference.theme.startsWith('nailong');
  const toggle = () => {
    let next: Theme = 'nailong';
    try {
      if (nailong) next = localStorage.getItem('moncinox:stitch-theme:v1') === 'lilac' ? 'lilac' : 'christmas';
      else {localStorage.setItem('moncinox:stitch-theme:v1', preference.theme); const saved=localStorage.getItem('moncinox:nailong-theme:v1');next=saved==='nailong-christmas'?'nailong-christmas':'nailong';}
      if(nailong)localStorage.setItem('moncinox:nailong-theme:v1',preference.theme);
    } catch { if (nailong) next = 'christmas'; }
    changeTheme({ ...preference, theme: next });
  };
  return <button type="button" role="switch" aria-checked={nailong} aria-label="Tema Nailong" title={nailong ? 'Ganti ke Stitch' : 'Ganti ke Nailong'} className="character-switch" onClick={toggle}>
    <span className="character-switch-thumb" aria-hidden="true" />
    <Image src="/stickers/stitchblue3.png" width={28} height={30} alt="" className="switch-stitch" />
    <NailongImage src="/nailong/sticker-berdiri.webp" width={28} height={30} alt="" unoptimized className="switch-nailong" />
  </button>;
}
