import Image from './FestiveImage';

/** Existing character art plus separate little paws, so the greeting can wave. */
export default function CharacterPuppet({ className = '', variant = 'default' }: { className?: string; variant?: 'default' | 'peek' }) {
  return <span className={`character-puppet ${className}${variant === 'peek' ? ' puppet-peek-art' : ''}`} aria-hidden="true">
    <span className="puppet-head"><Image src={variant === 'peek' ? '/stickers/stitchblue2.png' : '/stickers/stitchblue3.png'} alt="" width={132} height={154} sizes="132px" loading="eager" /></span>
    {['left', 'right'].map(side => <svg key={side} className={`puppet-paw paw-${side}`} viewBox="0 0 36 30" fill="none"><path d="M6 27C1 23 2 15 6 14 1 5 7 1 12 10 9-2 17-2 19 9 20-1 28 2 25 13 33 7 38 16 29 24 24 29 13 30 6 27Z" fill="var(--paw-fill, #9cc6df)" stroke="var(--paw-line, #557f9f)" strokeWidth="1.3"/><path d="m10 18 2 4m7-6 1 5m7-4-2 4" stroke="var(--paw-line, #557f9f)" strokeWidth="1.1" strokeLinecap="round" /></svg>)}
    <svg className="puppet-keepsake" viewBox="0 0 40 40" fill="none"><path d="m20 4 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2Z" fill="var(--scene-mid, #d8b6ed)" stroke="var(--scene-light, #fff4ff)" strokeWidth="2"/></svg>
  </span>;
}
