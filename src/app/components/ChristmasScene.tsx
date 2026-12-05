'use client';

import { useEffect, useState } from 'react';
import { SantaSleigh, ChristmasSnow } from './ChristmasDecor';
import { useTheme } from './ThemeProvider';

export default function ChristmasScene() {
  const { preference } = useTheme();
  const [paused, setPaused] = useState(false);
  const [saveData, setSaveData] = useState(false);

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;
    const visibility = () => setPaused(document.hidden);
    const preference = () => setSaveData(Boolean(connection?.saveData));
    visibility(); preference();
    document.addEventListener('visibilitychange', visibility);
    connection?.addEventListener('change', preference);
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      connection?.removeEventListener('change', preference);
    };
  }, []);

  return <div className="christmas-scene" aria-hidden="true" data-paused={paused} data-save-data={saveData}>
    <ChristmasSnow intensity={preference.decorations} />
    <div className="christmas-sleigh christmas-sleigh-out"><SantaSleigh /></div>
    <div className="christmas-sleigh christmas-sleigh-back"><SantaSleigh /></div>
  </div>;
}
