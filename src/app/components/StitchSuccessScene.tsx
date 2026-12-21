import Image from './FestiveImage';
import type { FeedbackKind } from '../lib/success-feedback';

export default function StitchSuccessScene({ kind }: { kind: FeedbackKind }) {
  return <span className={`stitch-success-scene success-${kind}`} aria-hidden="true">
    <Image src="/stickers/stitchblue3.png" alt="" width={64} height={76} sizes="64px" loading="eager" className="success-stitch" />
    <svg className="success-prop" viewBox="0 0 100 90" fill="none" focusable="false">
      <ellipse cx="66" cy="82" rx="29" ry="4" fill="#bfa0d72b" />
      {kind === 'savings' ? <>
        <path d="M53 44h34v8l4 7v19q-20 8-42 0V59l4-7Z" fill="var(--scene-light, #eadcf4)" fillOpacity=".88" stroke="var(--scene-deep, #b293c7)" strokeWidth="1.5" />
        <path d="M53 44q17-5 34 0v5H53Z" fill="var(--scene-mid, #bea0d3)" /><path d="M58 56v17" stroke="var(--scene-light, #fff8ff)" strokeWidth="3" strokeLinecap="round" />
        <path d="m69 66 2 4 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z" fill="var(--scene-mid, #c5a5d7)" />
        <g className="success-star"><circle cx="44" cy="23" r="13" fill="#ecc06e" stroke="#fff0be" strokeWidth="2"/><path d="m44 12 3 7 8 1-6 5 2 8-7-4-6 4 1-8-6-5 8-1Z" fill="#fff5cd" /></g>
      </> : kind === 'income' ? <>
        <rect x="51" y="51" width="42" height="29" rx="4" fill="var(--scene-mid, #d5b8e5)" stroke="var(--scene-deep, #b08cc6)" strokeWidth="1.5" /><path d="M68 51h8v29h-8Z" fill="#fff2e7" />
        <g className="success-gift-lid"><rect x="48" y="44" width="48" height="10" rx="3" fill="var(--scene-light, #e8d1ef)" stroke="var(--scene-deep, #b08cc6)" strokeWidth="1.5" /><path d="M72 44q-28 0-18-12 10-4 18 12Zm0 0q28 0 18-12-10-4-18 12Z" fill="var(--scene-light, #f8eafa)" stroke="var(--scene-mid, #c5a4d4)" strokeWidth="1.5" /></g>
        <path className="success-heart" d="M72 22c-8-11-19 3 0 14 19-11 8-25 0-14Z" fill="var(--scene-mid, #d9a7cc)" />
      </> : kind === 'sync' ? <>
        <path d="M52 66c-16-3-12-23 2-22 3-18 29-16 30 2 19-1 21 22 4 24H53" fill="var(--scene-light, #e5d4f0)" stroke="var(--scene-mid, #ba9ccc)" strokeWidth="1.5" />
        <path className="success-note-check" d="m58 54 8 8 15-18" stroke="var(--scene-deep, #9d77b8)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </> : <>
        {kind === 'expense' && <g className="pet-bag"><path d="M39 55h49l5 29H35Z" fill="var(--scene-mid,#ceb0e4)" stroke="var(--scene-deep,#9670be)" strokeWidth="2"/><path d="M46 58v-7a10 10 0 0 1 20 0v7" stroke="var(--scene-deep,#9670be)" strokeWidth="3"/></g>}
        <g className={kind === 'delete' ? 'success-paper' : undefined}><rect x="53" y="33" width="37" height="46" rx="5" fill="var(--scene-light, #fff6fe)" stroke="var(--scene-mid, #bb9ccd)" strokeWidth="1.5" /><path d="M62 45h19m-19 7h12" stroke="var(--scene-mid, #d4bcdf)" strokeWidth="2" strokeLinecap="round" />
          {kind !== 'delete' && <path className="success-note-check" d="m63 64 6 6 12-13" stroke="var(--scene-deep, #ac84c4)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}</g>
        {kind === 'delete' ? <path d="M46 69h14l5 7h15l5-7h11v12H46Z" fill="var(--scene-mid, #cbb0df)" stroke="var(--scene-mid, #b596c9)" strokeWidth="1.5" /> : kind === 'edit' && <g className="success-pencil"><path d="m78 47 5 5-16 16-7 2 2-7Z" fill="var(--scene-mid, #d0aedf)" stroke="var(--scene-deep, #af8ac3)" strokeWidth="1.2" /><path d="m78 47 4-4 5 5-4 4" fill="#f2d5dc" /><path d="m60 70 2-7 5 5Z" fill="#e9cfac" /></g>}
      </>}
    </svg>
  </span>;
}
