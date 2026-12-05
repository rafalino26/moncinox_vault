'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { FiCheck, FiMoon, FiSliders, FiSmartphone, FiSun, FiX } from 'react-icons/fi';
import { useTheme } from './ThemeProvider';
import { resolveColorMode, type ColorMode, type Theme, type ThemePreference } from '../lib/theme';

function ThemePreview({ theme, dark }: { theme: Theme; dark: boolean }) {
  return <span className="theme-preview" data-preview-mode={dark ? 'dark' : 'light'} aria-hidden="true">
    <svg viewBox="0 0 180 102" fill="none" focusable="false">
      <rect width="180" height="102" rx="14" fill="var(--preview-bg)" />
      <rect x="13" y="15" width="73" height="30" rx="9" fill="#784daf" /><rect x="94" y="15" width="73" height="30" rx="9" fill="var(--preview-card)" />
      <path d="M23 26h21m-21 9h35m46-9h21m-21 9h35" stroke="var(--preview-ink)" strokeWidth="3" strokeLinecap="round" opacity=".65" />
      <rect x="13" y="53" width="154" height="37" rx="11" fill="var(--preview-card)" />
      <path d="M24 72h39m-39 8h62" stroke="var(--preview-muted)" strokeWidth="3" strokeLinecap="round" />
      <path d="m112 80 9-11 10 5 14-12 10 4" stroke="#b490d5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {theme === 'christmas' && <>
        <path d="M8 5q22 14 44 0 22 14 44 0 22 14 44 0 22 14 34 0" stroke="#ccb3df" />
        <g fill="#fff8ff"><circle cx="24" cy="52" r="2" /><circle cx="93" cy="27" r="2" /><circle cx="155" cy="48" r="2" /><circle cx="99" cy="90" r="2" /></g>
        <path d="m154 72 7 9h-14l7-9Zm0-8 6 9h-12Z" fill="#c4a8d6" />
      </>}
    </svg>
  </span>;
}

export default function ThemePicker() {
  const { preference, systemDark, changeTheme } = useTheme();
  const [draft, setDraft] = useState<ThemePreference>(preference);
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
    setDraft({ ...preference }); setOpen(true); dialog.current.showModal();
  };
  const previewDark = resolveColorMode(draft.mode, systemDark) === 'dark';

  return <>
    <button ref={trigger} type="button" className="theme-trigger" aria-label="Atur tema dan tampilan" aria-haspopup="dialog" aria-expanded={open} aria-controls={id} onClick={show}><FiSliders aria-hidden="true" /></button>
    <dialog ref={dialog} id={id} className="theme-dialog" aria-labelledby={`${id}-title`} onClose={() => setOpen(false)} onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className="theme-dialog-header"><div><p>TAMPILAN</p><h2 id={`${id}-title`}>Pilih suasananya</h2></div><button type="button" className="theme-close" onClick={close} aria-label="Tutup pengaturan tema"><FiX aria-hidden="true" /></button></div>
      <fieldset className="theme-group"><legend>Tema</legend>
        <div className="theme-options">{([{ value: 'lilac', title: 'Lilac Original', description: 'Stitch dan warna lilac' }, { value: 'christmas', title: 'Christmas', description: 'Salju dan hiasan Natal' }] as const).map(item =>
          <button key={item.value} type="button" className="theme-option" aria-pressed={draft.theme === item.value} onClick={() => setDraft(value => ({ ...value, theme: item.value }))}>
            <ThemePreview theme={item.value} dark={previewDark} /><span className="theme-option-title">{item.title}<span className="theme-check" aria-hidden="true">{draft.theme === item.value && <FiCheck />}</span></span><small>{item.description}</small>
          </button>)}</div>
      </fieldset>
      <fieldset className="theme-group"><legend>Warna tampilan</legend>
        <div className="theme-modes">{([{ value: 'light', title: 'Terang', icon: FiSun }, { value: 'dark', title: 'Malam', icon: FiMoon }, { value: 'system', title: 'Ikuti HP', icon: FiSmartphone }] as { value: ColorMode; title: string; icon: typeof FiSun }[]).map(item =>
          <button type="button" key={item.value} className="theme-mode" aria-pressed={draft.mode === item.value} onClick={() => setDraft(value => ({ ...value, mode: item.value }))}><item.icon aria-hidden="true" />{item.title}</button>)}</div>
      </fieldset>
      <p className="theme-device-note">Disimpan di perangkat ini. Preview di atas mengikuti pilihanmu.</p>
      <button type="button" className="theme-apply" onClick={() => { changeTheme(draft); close(); }}>Pakai tampilan ini<FiCheck aria-hidden="true" /></button>
    </dialog>
  </>;
}
