'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { FiCheck, FiFeather, FiMoon, FiSliders, FiSmartphone, FiStar, FiSun, FiX, FiZap } from 'react-icons/fi';
import { useTheme } from './ThemeProvider';
import { ShakeSetting } from './PlayfulMotion';
import { resolveColorMode, type ColorMode, type DecorationIntensity, type Theme } from '../lib/theme';

function ThemePreview({ theme, dark, intensity }: { theme: Theme; dark: boolean; intensity: DecorationIntensity }) {
  return <span className="theme-preview" data-preview-theme={theme} data-preview-mode={dark ? 'dark' : 'light'} aria-hidden="true">
    <svg viewBox="0 0 180 102" fill="none" focusable="false">
      <rect width="180" height="102" rx="14" fill="var(--preview-bg)" />
      <rect x="13" y="15" width="73" height="30" rx="9" fill="var(--preview-accent, #784daf)" /><rect x="94" y="15" width="73" height="30" rx="9" fill="var(--preview-card)" />
      <path d="M23 26h21m-21 9h35m46-9h21m-21 9h35" stroke="var(--preview-ink)" strokeWidth="3" strokeLinecap="round" opacity=".65" />
      <rect x="13" y="53" width="154" height="37" rx="11" fill="var(--preview-card)" />
      <path d="M24 72h39m-39 8h62" stroke="var(--preview-muted)" strokeWidth="3" strokeLinecap="round" />
      <path d="m112 80 9-11 10 5 14-12 10 4" stroke="var(--preview-muted)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {(theme === 'christmas' || theme === 'nailong-christmas') && <>
        <path d="M8 5q22 14 44 0 22 14 44 0 22 14 44 0 22 14 34 0" stroke="#ccb3df" />
        <g fill="#fff8ff">{[[24, 52], [93, 27], [155, 48], [99, 90], [56, 62], [132, 22], [169, 84], [8, 39]].slice(0, intensity === 'calm' ? 2 : intensity === 'lively' ? 8 : 4).map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" />)}</g>
        <path d="m154 72 7 9h-14l7-9Zm0-8 6 9h-12Z" fill="#c4a8d6" />
      </>}
    </svg>
  </span>;
}

export default function ThemePicker() {
  const { preference, systemDark, changeTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = overflow; };
  }, [open]);

  const close = () => {
    dialog.current?.close(); setOpen(false); trigger.current?.focus({ preventScroll: true });
  };
  const show = () => {
    if (!dialog.current || dialog.current.open) return;
    setOpen(true); dialog.current.showModal();
  };
  const previewDark = resolveColorMode(preference.mode, systemDark) === 'dark';

  return <>
    <button ref={trigger} type="button" className="theme-trigger" aria-label="Atur tema dan tampilan" aria-haspopup="dialog" aria-expanded={open} aria-controls={id} onClick={show}><FiSliders aria-hidden="true" /></button>
    <dialog ref={dialog} id={id} className="theme-dialog" aria-labelledby={`${id}-title`} onClose={() => setOpen(false)} onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className="theme-dialog-header"><div><p>TAMPILAN</p><h2 id={`${id}-title`}>Pilih suasananya</h2></div><button type="button" className="theme-close" onClick={close} aria-label="Tutup pengaturan tema"><FiX aria-hidden="true" /></button></div>
      <fieldset className="theme-group"><legend>Tema</legend>
        <div className="theme-options">{([{ value: 'lilac', title: 'Lilac Original', description: 'Stitch dan warna lilac' }, { value: 'christmas', title: 'Christmas', description: 'Salju dan hiasan Natal' }, { value: 'nailong', title: 'Nailong', description: 'Kuning madu dan krem' }, { value: 'nailong-christmas', title: 'Nailong Christmas', description: 'Topi Santa dan salju' }] as const).map(item =>
          <button key={item.value} type="button" className="theme-option" aria-pressed={preference.theme === item.value} onClick={() => changeTheme({ ...preference, theme: item.value })}>
            <ThemePreview theme={item.value} dark={previewDark} intensity={preference.decorations} /><span className="theme-option-title">{item.title}<span className="theme-check" aria-hidden="true">{preference.theme === item.value && <FiCheck />}</span></span><small>{item.description}</small>
          </button>)}</div>
      </fieldset>
      <fieldset className="theme-group"><legend>Warna tampilan</legend>
        <div className="theme-modes">{([{ value: 'light', title: 'Terang', icon: FiSun }, { value: 'dark', title: 'Malam', icon: FiMoon }, { value: 'system', title: 'Ikuti HP', icon: FiSmartphone }] as { value: ColorMode; title: string; icon: typeof FiSun }[]).map(item =>
          <button type="button" key={item.value} className="theme-mode" aria-pressed={preference.mode === item.value} onClick={() => changeTheme({ ...preference, mode: item.value })}><item.icon aria-hidden="true" />{item.title}</button>)}</div>
      </fieldset>
      <fieldset className="theme-group"><legend>Dekorasi &amp; gerakan</legend>
        <div className="theme-modes theme-intensities">{([{ value: 'calm', title: 'Tenang', icon: FiFeather }, { value: 'normal', title: 'Normal', icon: FiStar }, { value: 'lively', title: 'Ramai', icon: FiZap }] as const).map(item =>
          <button type="button" key={item.value} className="theme-mode theme-intensity" aria-pressed={preference.decorations === item.value} onClick={() => changeTheme({ ...preference, decorations: item.value })}><item.icon aria-hidden="true" />{item.title}</button>)}</div>
        <p className="theme-intensity-hint">{preference.decorations === 'calm' ? `Gerakan lebih tenang. ${preference.theme.startsWith('nailong') ? 'Nailong' : 'Stitch'} bergerak saat disapa.` : preference.decorations === 'lively' ? preference.theme.startsWith('nailong') ? 'Nailong dan dekorasi lebih aktif.' : 'Salju lebih banyak. Santa dan Stitch lebih aktif.' : 'Salju dan gerakan seperti biasanya.'}</p>
      </fieldset>
      <p className="theme-device-note">Langsung diterapkan dan disimpan di perangkat ini.</p>
      <ShakeSetting open={open} />
    </dialog>
  </>;
}
