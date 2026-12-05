/** Small, local SVG decorations: no image downloads or animation runtime. */
export function SantaHat() {
  return <>
    <path d="M10 64C14 34 24 9 50 7c21-2 32 13 39 33L75 47C66 29 59 31 57 44l-2 21Z" fill="#9865bc" stroke="#75469a" strokeWidth="2" />
    <path d="M19 55c7-24 14-35 26-39" fill="none" stroke="#c7a2e1" strokeWidth="4" strokeLinecap="round" />
    <rect x="5" y="59" width="64" height="17" rx="8.5" fill="#fffafc" stroke="#e3d5ef" strokeWidth="2" />
    <circle cx="84" cy="47" r="10" fill="#fffafc" stroke="#e3d5ef" strokeWidth="2" />
  </>;
}

export function ChristmasTree({ className = '' }: { className?: string }) {
  return <svg className={`christmas-tree ${className}`} viewBox="0 0 80 100" fill="none" aria-hidden="true" focusable="false">
    <path d="m40 5 3 7 8 1-6 5 1 8-6-4-7 4 2-8-6-5 8-1Z" fill="#e7c9a3" />
    <path d="m40 23 17 23h-9l17 23H54l18 22H8l18-22H15l17-23h-9Z" fill="#b399cf" stroke="#9273b0" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M31 39q9 5 19 0M24 61q16 8 32 0M17 81q22 9 46 0" stroke="#faf4ff" strokeWidth="3" strokeLinecap="round" />
    <g fill="#f8e6cf"><circle cx="37" cy="48" r="3" /><circle cx="48" cy="69" r="3" /><circle cx="30" cy="76" r="3" /></g>
    <path d="M35 92h10v7H35Z" fill="#ab83a1" />
  </svg>;
}

export function ChristmasTrim() {
  return <svg className="christmas-trim" viewBox="0 0 360 36" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path d="M-4 2Q45 22 90 3q45 21 90 0 45 21 90 0 45 21 94-1" stroke="#b19acb" strokeWidth="1.5" fill="none" />
    <g stroke="#b19acb" strokeWidth="1"><path d="M44 12v7M135 13v5M225 13v6M316 12v5" /></g>
    <g className="christmas-lights" fill="#e5c8a3" stroke="#fff9ed" strokeWidth="1.5">
      <circle cx="44" cy="22" r="3.5" /><circle cx="135" cy="21" r="3" /><circle cx="225" cy="22" r="3.5" /><circle cx="316" cy="20" r="3" />
    </g>
    <path d="M0 0h360v3Q320 7 290 4t-50 1-65-1-70 1T0 4Z" fill="#fff" fillOpacity=".8" />
  </svg>;
}

export function ChristmasOrnaments() {
  return <span className="christmas-ornaments" aria-hidden="true">
    <svg viewBox="0 0 66 46" fill="none" focusable="false">
      <path d="M18 0v17M46 0v25" stroke="#a58abf" strokeWidth="1.2" />
      <g className="christmas-bauble"><path d="M15 17h6v4h-6Z" fill="#d7b891" /><circle cx="18" cy="29" r="10" fill="#ac87c7" stroke="#8d68ad" /><path d="M10 27q8 7 16 0" stroke="#eee1f7" strokeWidth="2" /><path d="m16 23-3 3" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></g>
      <g className="christmas-bauble"><path d="M43 25h6v4h-6Z" fill="#d7b891" /><circle cx="46" cy="35" r="8" fill="#e3d1ee" stroke="#b391ca" /><path d="M40 35h12M46 29v12" stroke="#fff9ff" strokeWidth="1.5" /></g>
    </svg>
  </span>;
}

export function SantaSleigh() {
  return <svg viewBox="0 0 380 145" fill="none" aria-hidden="true" focusable="false">
    {/* Two reindeer, facing the direction of travel. */}
    {[0, 95].map((offset, index) => <g key={offset} transform={`translate(${offset} ${index ? 7 : 0})`} stroke="#a184b6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="m31 77 9 23-12 15m45-37 11 18-4 17" />
      <path d="M29 66q3-13 25-10l20 5q15 12 0 23H45Q27 80 29 66Z" fill="#c7afdb" />
      <path d="m34 62-10-22q-10-8-15 0l-4 9q-1 10 16 10l9 15" fill="#c7afdb" />
      <path d="m16 35-2-17m0 8-8-5m9 2 5-8M25 35l5-18m-3 9 8-3" />
      <path d="m25 59 13 9" stroke="#f8e8cf" strokeWidth="5" />
      <circle cx="8" cy="49" r="3" fill="#9d719e" stroke="none" /><circle cx="19" cy="43" r="2" fill="#624178" stroke="none" />
      <path d="m76 65 9-8" />
    </g>)}
    <path d="M38 70q80 31 185 1" stroke="#c5a1cc" strokeWidth="1.5" />
    {/* Santa, presents, and sleigh. */}
    <path d="M285 74q-10-42 16-45 39 9 29 48" fill="#cbb4de" stroke="#a98abf" strokeWidth="2" />
    <path d="m301 35 9-11 6 13" fill="#d7c2e8" />
    <rect x="306" y="58" width="30" height="25" rx="3" fill="#ead9f3" /><path d="M321 58v25m-15-16h30" stroke="#b48bc9" strokeWidth="4" />
    <path d="M243 65q-15-9-13 15l-2 13h54l-3-29Z" fill="#9363af" />
    <path d="m240 72-15 5-14-7" stroke="#9363af" strokeWidth="10" strokeLinecap="round" />
    <circle cx="255" cy="48" r="19" fill="#f1d8d2" />
    <g transform="translate(226 4) scale(.55)"><SantaHat /></g>
    <path d="M237 48q-4 33 19 32 23-6 17-32l-9 10-10-2-8 1Z" fill="#fffafc" />
    <path d="M249 48h1m13 0h1" stroke="#64477b" strokeWidth="2.5" strokeLinecap="round" />
    <ellipse cx="256" cy="54" rx="5" ry="3.5" fill="#dfb5c2" />
    <path d="M215 78q10 17 22 10h91l7-17q9-12 17-2-12 12-9 26-49 23-112 7Z" fill="#a47cbb" stroke="#81579c" strokeWidth="3" />
    <path d="M235 93q38 12 84 0" stroke="#d8bddf" strokeWidth="3" />
    <path d="m243 105-4 12m83-16-4 16m-97 0h119q17 0 19-13" stroke="#d7b88f" strokeWidth="4" strokeLinecap="round" />
    <path d="m362 78 3-6 2 6 6 2-6 2-2 6-3-6-6-2Zm-5 34 2-4 2 4 4 1-4 2-2 4-2-4-4-2Z" fill="#e4c7a6" />
  </svg>;
}
