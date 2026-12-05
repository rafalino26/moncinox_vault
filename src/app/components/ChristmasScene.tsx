'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { SantaSleigh } from './ChristmasDecor';

export default function ChristmasScene() {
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
    <div className="christmas-snow">
      {Array.from({ length: 44 }, (_, index) => <span key={index} className="christmas-flake" style={{
        '--snow-x': `${(index * 37 + 7) % 100}%`,
        '--snow-size': `${2 + index % 4}px`,
        '--snow-duration': `${10 + index % 9}s`,
        '--snow-delay': `${-(index * 13 % 23)}s`,
        '--snow-drift': `${(index % 2 ? 1 : -1) * (18 + index % 5 * 12)}px`,
        '--snow-opacity': .35 + index % 4 * .13,
      } as CSSProperties} />)}
    </div>
    <div className="christmas-sleigh christmas-sleigh-out"><SantaSleigh /></div>
    <div className="christmas-sleigh christmas-sleigh-back"><SantaSleigh /></div>
  </div>;
}
