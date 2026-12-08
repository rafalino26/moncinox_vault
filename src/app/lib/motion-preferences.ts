export function motionAllowed(): boolean {
  if (typeof window === 'undefined' || document.hidden || document.documentElement.dataset.decorations === 'calm') return false;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !connection?.saveData && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
