'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { applyTheme, defaultTheme, parseTheme, readTheme, saveTheme, themeStorageKey, type ThemePreference } from '../lib/theme';

type ThemeContextValue = { preference: ThemePreference; colorMode: 'light' | 'dark'; systemDark: boolean; changeTheme: (value: ThemePreference) => void };
const ThemeContext = createContext<ThemeContextValue | null>(null);

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState(defaultTheme);
  const [colorMode, setColorMode] = useState<'light' | 'dark'>('light');
  const [systemDark, setSystemDark] = useState(false);
  const current = useRef(defaultTheme);
  const transitionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const media = useRef<MediaQueryList | null>(null);

  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    media.current = query;
    const sync = (value: ThemePreference) => {
      current.current = value; setPreference(value); setSystemDark(query.matches);
      setColorMode(applyTheme(value, query.matches));
    };
    const onSystem = () => sync(current.current);
    const onStorage = (event: StorageEvent) => {
      if (event.key === themeStorageKey || event.key === null) sync(readTheme());
    };
    sync(readTheme());
    query.addEventListener('change', onSystem);
    window.addEventListener('storage', onStorage);
    return () => { if (transitionTimer.current) clearTimeout(transitionTimer.current); delete document.documentElement.dataset.characterTransition; query.removeEventListener('change', onSystem); window.removeEventListener('storage', onStorage); media.current = null; };
  }, []);

  const changeTheme = (value: ThemePreference) => {
    const next = parseTheme(value);
    const switchedCharacter = current.current.theme.startsWith('nailong') !== next.theme.startsWith('nailong');
    if (transitionTimer.current) clearTimeout(transitionTimer.current);
    delete document.documentElement.dataset.characterTransition;
    if (switchedCharacter && next.decorations !== 'calm' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !document.hidden) {
      document.documentElement.dataset.characterTransition = next.theme.startsWith('nailong') ? 'nailong' : 'stitch';
      transitionTimer.current = setTimeout(() => { delete document.documentElement.dataset.characterTransition; transitionTimer.current = null; }, 340);
    }
    current.current = next; setPreference(next); saveTheme(next);
    setColorMode(applyTheme(next, Boolean(media.current?.matches)));
  };
  return <ThemeContext.Provider value={{ preference, colorMode, systemDark, changeTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw Error('Tampilan memerlukan ThemeProvider');
  return context;
}
