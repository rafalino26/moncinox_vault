import Image, { type ImageProps } from 'next/image';
import type { CSSProperties } from 'react';
import { SantaHat } from './ChristmasDecor';

// Coordinates follow each original PNG, so hats stay aligned despite transparent padding.
const hats: Record<string, { box: [number, number]; caps: [number, number, number, number?][] }> = {
  'stitchblue.png': { box: [216, 233], caps: [[71, 27, 66, -8]] },
  'stitchblue2.png': { box: [724, 345], caps: [[271, -23, 190, -5]] },
  'stitchblue3.png': { box: [348, 406], caps: [[112, -6, 154, -9]] },
  'stitchpink.png': { box: [194, 259], caps: [[54, -9, 120, 10]] },
  'stitchpink1.png': { box: [450, 555], caps: [[155, 122, 157, 8]] },
  'stitchbareng.png': { box: [320, 320], caps: [[100, 57, 103, -10], [212, 22, 89, 12]] },
  'stitchbareng3.png': { box: [577, 433], caps: [[183, 52, 101, -15], [290, 41, 128, 8]] },
};

export default function FestiveImage({ className = '', style, ...props }: ImageProps) {
  const asset = typeof props.src === 'string' && props.src.startsWith('/stickers/') ? hats[props.src.split('/').pop()!] : undefined;
  if (!asset) return <Image {...props} className={className} style={style} />;

  return <span className={`festive-sticker ${className}`} style={{
    '--sticker-width': `${props.width}px`, '--sticker-height': `${props.height}px`, ...style,
  } as CSSProperties}>
    <Image {...props} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
    <svg className="festive-sticker-hats" viewBox={`0 0 ${asset.box.join(' ')}`} aria-hidden="true" focusable="false">
      {asset.caps.map(([x, y, width, angle = 0], index) => <g key={index} transform={`translate(${x} ${y}) rotate(${angle} ${width / 2} ${width * .7}) scale(${width / 100})`}><SantaHat /></g>)}
    </svg>
  </span>;
}
