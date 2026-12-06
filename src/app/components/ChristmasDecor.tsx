import type { CSSProperties } from 'react';
import type { DecorationIntensity } from '../lib/theme';

/** Small, local SVG decorations: no image downloads or animation runtime. */
export function ChristmasSnow({ local = false, intensity = 'normal' }: { local?: boolean; intensity?: DecorationIntensity }) {
  const counts = local ? { calm: 4, normal: 12, lively: 20 } : { calm: 18, normal: 56, lively: 80 };
  return <div className={local ? 'christmas-modal-snow' : 'christmas-snow'} aria-hidden="true">
    {Array.from({ length: counts[intensity] }, (_, index) => <span key={index} className="christmas-flake" style={{
      '--snow-x': `${(index * 37 + 7) % 100}%`,
      '--snow-size': `${2 + index % 4}px`,
      '--snow-duration': `${10 + index % 9}s`,
      '--snow-delay': `${-(index * 13 % 23)}s`,
      '--snow-drift': `${(index % 2 ? 1 : -1) * (18 + index % 5 * 12)}px`,
      '--snow-opacity': .35 + index % 4 * .13,
    } as CSSProperties} />)}
  </div>;
}

export function ChristmasFieldDecoration({ variant = 'sprig' }: { variant?: 'sprig' | 'gift' | 'bell' }) {
  return <svg className={`christmas-field-decoration christmas-field-${variant}`} viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false">
    {variant === 'sprig' ? <>
      <path d="M9 30 29 10M16 23l-8-2m13-3-1-9m2 9 9 1m-14 4 2 9" stroke="var(--scene-mid, #b09bc7)" strokeWidth="2" strokeLinecap="round" />
      <path d="m11 26-6-9q10 0 12 6m7-10 1-9q8 5 4 11m-8 4q8-5 13 2l-9 3" fill="var(--scene-mid, #c5afd8)" />
      <g fill="var(--scene-mid, #d1a7c7)"><circle cx="14" cy="27" r="3" /><circle cx="19" cy="28" r="3" /><circle cx="17" cy="23" r="3" /></g>
      <path d="m29 27 1-3 1 3 3 1-3 1-1 3-1-3-3-1Z" fill="#e2c69e" />
    </> : variant === 'gift' ? <>
      <rect x="7" y="16" width="26" height="18" rx="4" fill="var(--scene-mid, #ccb1df)" stroke="var(--scene-deep, #af8cc8)" />
      <path d="M20 16v18M7 22h26" stroke="var(--scene-light, #fff9ff)" strokeWidth="3" />
      <path d="M20 16q-17 0-11-8 7-5 11 8Zm0 0q17 0 11-8-7-5-11 8Z" fill="var(--scene-light, #eee0f7)" stroke="var(--scene-deep, #b391c9)" strokeWidth="1.5" />
      <path d="M6 17q14-4 28 0" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </> : <g className="christmas-bell">
      <path d="M18 9V6h5v3" stroke="var(--scene-deep, #ae8fbb)" strokeWidth="2" /><path d="M10 27q4-5 4-12 6-11 13 0 0 7 4 12Z" fill="#e9d3b5" stroke="#cbb08f" strokeWidth="1.5" />
      <path d="M10 27h21" stroke="#fffbf4" strokeWidth="3" strokeLinecap="round" /><circle cx="21" cy="31" r="3" fill="var(--scene-mid, #b79acb)" />
      <path d="m17 10-8-4 1 8 8-2m6-2 8-4-1 8-8-2" fill="var(--scene-mid, #cbb0df)" /><circle cx="21" cy="10" r="3" fill="var(--scene-deep, #b28cc8)" />
    </g>}
  </svg>;
}

export function ChristmasCardIllustration({ variant, className = '' }: { variant: 'gifts' | 'santa' | 'snowman'; className?: string }) {
  return <svg className={`christmas-card-art ${className}`} viewBox="0 0 110 90" fill="none" aria-hidden="true" focusable="false">
    <ellipse cx="55" cy="82" rx="50" ry="6" fill="var(--scene-light, #eee4f5)" />
    {variant === 'gifts' ? <>
      <path d="m77 6 2 5 6 1-4 4 1 5-5-3-5 3 1-5-4-4 6-1Z" fill="#e6c89e" />
      <path d="m77 22 15 21h-8l15 22H55l14-22h-7Z" fill="var(--scene-mid, #cab4dc)" stroke="var(--scene-mid, #b198c4)" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M68 40q9 5 18 0m-23 18q14 7 29 0" stroke="var(--scene-light, #fffaff)" strokeWidth="3" strokeLinecap="round" />
      <path d="M73 66h8v15h-8Z" fill="var(--scene-mid, #bea1c6)" />
      <rect x="13" y="52" width="36" height="29" rx="5" fill="var(--scene-mid, #b996d0)" stroke="var(--scene-deep, #a582bf)" /><path d="M31 52v29M13 63h36" stroke="var(--scene-light, #f8edf9)" strokeWidth="4" />
      <path d="M31 52q-20-1-15-10 8-6 15 10Zm0 0q21-1 15-10-7-6-15 10Z" fill="var(--scene-light, #e5d5ef)" stroke="var(--scene-mid, #b99acb)" strokeWidth="1.5" />
      <g className="christmas-present-bob"><rect x="44" y="61" width="25" height="21" rx="4" fill="#e8d6bb" stroke="#d4b994" /><path d="M57 61v21m-13-14h25" stroke="#fffbf5" strokeWidth="3" /></g>
    </> : variant === 'santa' ? <>
      <g className="christmas-santa-wave"><path d="m68 60 11-12 4-14" stroke="var(--scene-deep, #a47bbf)" strokeWidth="12" strokeLinecap="round" /><path d="m79 39 8 1" stroke="var(--scene-light, #fff9ff)" strokeWidth="5" /><circle cx="84" cy="31" r="6" fill="#efd7d0" /></g>
      <path d="M27 81V65q0-18 24-18 24 0 24 18v16Z" fill="var(--scene-deep, #b18dca)" stroke="var(--scene-deep, #9574b0)" strokeWidth="1.5" />
      <path d="M30 72h42" stroke="var(--scene-light, #e6d5ed)" strokeWidth="5" /><rect x="47" y="69" width="9" height="7" rx="2" fill="#dbc19f" />
      <circle cx="51" cy="35" r="19" fill="#f0d8d1" />
      <g transform="translate(24 -1) scale(.58)"><SantaHat /></g>
      <path d="M32 36q-2 31 19 31 23-7 18-31l-9 9-10-3-9 3Z" fill="var(--scene-light, #fffafc)" stroke="var(--scene-light, #ede0f0)" />
      <path d="M43 35h1m14 0h1" stroke="var(--scene-deep, #775386)" strokeWidth="2.5" strokeLinecap="round" /><ellipse cx="51" cy="41" rx="5" ry="3.5" fill="var(--scene-mid, #dfb7c4)" />
      <path d="M50 51q4 3 7-1" stroke="var(--scene-deep, #b58aa5)" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="10" y="66" width="23" height="17" rx="4" fill="var(--scene-mid, #d9c6e8)" stroke="var(--scene-mid, #bca3cf)" /><path d="M21 66v17m-11-9h23" stroke="var(--scene-light, #fffaff)" strokeWidth="3" />
    </> : <>
      <ellipse cx="54" cy="66" rx="24" ry="18" fill="var(--scene-light, #fffcff)" stroke="var(--scene-light, #dfd0eb)" strokeWidth="1.5" />
      <circle cx="54" cy="38" r="17" fill="var(--scene-light, #fffcff)" stroke="var(--scene-light, #dfd0eb)" strokeWidth="1.5" />
      <g transform="translate(32 5) scale(.48)"><SantaHat /></g>
      <path d="m32 63-14-8m57 8 13-10" stroke="var(--scene-mid, #b7a0c4)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M40 51q13 6 28 0m-5 3 3 12" stroke="var(--scene-mid, #bfa2d2)" strokeWidth="6" strokeLinecap="round" />
      <path d="M48 38h1m12 0h1" stroke="var(--scene-deep, #9273a7)" strokeWidth="2.5" strokeLinecap="round" /><path d="m54 42 8 2-8 2Z" fill="#d5b692" />
      <g fill="var(--scene-mid, #c0a7d3)"><circle cx="54" cy="64" r="2" /><circle cx="54" cy="73" r="2" /></g>
    </>}
    <path className="christmas-lights" d="m96 23 2 4 5 1-5 1-2 5-1-5-5-1 5-1Zm-81 4 1 3 4 1-4 1-1 4-1-4-4-1 4-1Z" fill="#e5ccaa" />
  </svg>;
}

export function SantaHat() {
  return <>
    <path d="M10 64C14 34 24 9 50 7c21-2 32 13 39 33L75 47C66 29 59 31 57 44l-2 21Z" fill="var(--santa-red, #9865bc)" stroke="var(--santa-edge, #75469a)" strokeWidth="2" />
    <path d="M19 55c7-24 14-35 26-39" fill="none" stroke="var(--santa-highlight, #c7a2e1)" strokeWidth="4" strokeLinecap="round" />
    <rect x="5" y="59" width="64" height="17" rx="8.5" fill="var(--scene-light, #fffafc)" stroke="var(--scene-light, #e3d5ef)" strokeWidth="2" />
    <circle cx="84" cy="47" r="10" fill="var(--scene-light, #fffafc)" stroke="var(--scene-light, #e3d5ef)" strokeWidth="2" />
  </>;
}

export function ChristmasTree({ className = '' }: { className?: string }) {
  return <svg className={`christmas-tree ${className}`} viewBox="0 0 80 100" fill="none" aria-hidden="true" focusable="false">
    <path d="m40 5 3 7 8 1-6 5 1 8-6-4-7 4 2-8-6-5 8-1Z" fill="#e7c9a3" />
    <path d="m40 23 17 23h-9l17 23H54l18 22H8l18-22H15l17-23h-9Z" fill="var(--scene-mid, #b399cf)" stroke="var(--scene-deep, #9273b0)" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M31 39q9 5 19 0M24 61q16 8 32 0M17 81q22 9 46 0" stroke="var(--scene-light, #faf4ff)" strokeWidth="3" strokeLinecap="round" />
    <g fill="#f8e6cf"><circle cx="37" cy="48" r="3" /><circle cx="48" cy="69" r="3" /><circle cx="30" cy="76" r="3" /></g>
    <path d="M35 92h10v7H35Z" fill="var(--scene-deep, #ab83a1)" />
  </svg>;
}

export function ChristmasTrim() {
  return <svg className="christmas-trim" viewBox="0 0 360 36" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path d="M-4 2Q45 22 90 3q45 21 90 0 45 21 90 0 45 21 94-1" stroke="var(--scene-mid, #b19acb)" strokeWidth="1.5" fill="none" />
    <g stroke="var(--scene-mid, #b19acb)" strokeWidth="1"><path d="M44 12v7M135 13v5M225 13v6M316 12v5" /></g>
    <g className="christmas-lights" fill="#e5c8a3" stroke="#fff9ed" strokeWidth="1.5">
      <circle cx="44" cy="22" r="3.5" /><circle cx="135" cy="21" r="3" /><circle cx="225" cy="22" r="3.5" /><circle cx="316" cy="20" r="3" />
    </g>
    <path d="M0 0h360v3Q320 7 290 4t-50 1-65-1-70 1T0 4Z" fill="#fff" fillOpacity=".8" />
  </svg>;
}

export function ChristmasOrnaments() {
  return <span className="christmas-ornaments" aria-hidden="true">
    <svg viewBox="0 0 66 46" fill="none" focusable="false">
      <path d="M18 0v17M46 0v25" stroke="var(--scene-deep, #a58abf)" strokeWidth="1.2" />
      <g className="christmas-bauble"><path d="M15 17h6v4h-6Z" fill="#d7b891" /><circle cx="18" cy="29" r="10" fill="var(--scene-deep, #ac87c7)" stroke="var(--scene-deep, #8d68ad)" /><path d="M10 27q8 7 16 0" stroke="var(--scene-light, #eee1f7)" strokeWidth="2" /><path d="m16 23-3 3" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></g>
      <g className="christmas-bauble"><path d="M43 25h6v4h-6Z" fill="#d7b891" /><circle cx="46" cy="35" r="8" fill="var(--scene-light, #e3d1ee)" stroke="var(--scene-mid, #b391ca)" /><path d="M40 35h12M46 29v12" stroke="var(--scene-light, #fff9ff)" strokeWidth="1.5" /></g>
    </svg>
  </span>;
}

export function SantaSleigh() {
  return <svg viewBox="0 0 380 145" fill="none" aria-hidden="true" focusable="false">
    {/* Two reindeer, facing the direction of travel. */}
    {[0, 95].map((offset, index) => <g key={offset} transform={`translate(${offset} ${index ? 7 : 0})`} stroke="var(--scene-deep, #a184b6)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="m31 77 9 23-12 15m45-37 11 18-4 17" />
      <path d="M29 66q3-13 25-10l20 5q15 12 0 23H45Q27 80 29 66Z" fill="var(--scene-mid, #c7afdb)" />
      <path d="m34 62-10-22q-10-8-15 0l-4 9q-1 10 16 10l9 15" fill="var(--scene-mid, #c7afdb)" />
      <path d="m16 35-2-17m0 8-8-5m9 2 5-8M25 35l5-18m-3 9 8-3" />
      <path d="m25 59 13 9" stroke="#f8e8cf" strokeWidth="5" />
      <circle cx="8" cy="49" r="3" fill="var(--scene-deep, #9d719e)" stroke="none" /><circle cx="19" cy="43" r="2" fill="var(--scene-deep, #624178)" stroke="none" />
      <path d="m76 65 9-8" />
    </g>)}
    <path d="M38 70q80 31 185 1" stroke="var(--scene-mid, #c5a1cc)" strokeWidth="1.5" />
    {/* Santa, presents, and sleigh. */}
    <path d="M285 74q-10-42 16-45 39 9 29 48" fill="var(--scene-mid, #cbb4de)" stroke="var(--scene-deep, #a98abf)" strokeWidth="2" />
    <path d="m301 35 9-11 6 13" fill="var(--scene-mid, #d7c2e8)" />
    <rect x="306" y="58" width="30" height="25" rx="3" fill="var(--scene-light, #ead9f3)" /><path d="M321 58v25m-15-16h30" stroke="var(--scene-deep, #b48bc9)" strokeWidth="4" />
    <path d="M243 65q-15-9-13 15l-2 13h54l-3-29Z" fill="var(--santa-red, #9363af)" />
    <path d="m240 72-15 5-14-7" stroke="var(--santa-red, #9363af)" strokeWidth="10" strokeLinecap="round" />
    <circle cx="255" cy="48" r="19" fill="#f1d8d2" />
    <g transform="translate(226 4) scale(.55)"><SantaHat /></g>
    <path d="M237 48q-4 33 19 32 23-6 17-32l-9 10-10-2-8 1Z" fill="var(--scene-light, #fffafc)" />
    <path d="M249 48h1m13 0h1" stroke="var(--scene-deep, #64477b)" strokeWidth="2.5" strokeLinecap="round" />
    <ellipse cx="256" cy="54" rx="5" ry="3.5" fill="var(--scene-mid, #dfb5c2)" />
    <path d="M215 78q10 17 22 10h91l7-17q9-12 17-2-12 12-9 26-49 23-112 7Z" fill="var(--scene-deep, #a47cbb)" stroke="var(--scene-deep, #81579c)" strokeWidth="3" />
    <path d="M235 93q38 12 84 0" stroke="var(--scene-mid, #d8bddf)" strokeWidth="3" />
    <path d="m243 105-4 12m83-16-4 16m-97 0h119q17 0 19-13" stroke="#d7b88f" strokeWidth="4" strokeLinecap="round" />
    <path d="m362 78 3-6 2 6 6 2-6 2-2 6-3-6-6-2Zm-5 34 2-4 2 4 4 1-4 2-2 4-2-4-4-2Z" fill="#e4c7a6" />
  </svg>;
}
