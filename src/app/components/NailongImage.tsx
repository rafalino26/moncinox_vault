import Image, { type ImageProps } from 'next/image';
import { SantaHat } from './ChristmasDecor';

const caps: Record<string, [number, number, number, number, number]> = {
  'sticker-berdiri.webp': [202, 256, 45, -58, 145],
  'sticker-semangat.webp': [198, 256, 38, -68, 155],
  'sticker-bunga.webp': [256, 239, 75, -40, 165],
  'sticker-hati.webp': [163, 256, 28, -65, 140],
  'sticker-headphone.webp': [225, 256, 29, -53, 150],
};

export default function NailongImage({ className = '', style, ...props }: ImageProps) {
  const cap = typeof props.src === 'string' ? caps[props.src.split('/').pop()!] : undefined;
  return <span className={`nailong-image-frame ${className}`} style={{ width: Number(props.width), height: Number(props.height), ...style }}>
    <Image {...props} alt={props.alt} unoptimized loading="eager" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
    {cap && <svg className="nailong-santa-hat" viewBox={`0 0 ${cap[0]} ${cap[1]}`} aria-hidden="true" focusable="false"><g transform={`translate(${cap[2]} ${cap[3]}) rotate(-7 ${cap[4]/2} ${cap[4]*.7}) scale(${cap[4]/100})`}><SantaHat /></g></svg>}
  </span>;
}
