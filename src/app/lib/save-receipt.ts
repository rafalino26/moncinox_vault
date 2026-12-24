import { calendarDateLabel } from './dates';
import { money, ownerName, type Entry } from './timeline';

// Render locally, including wrapped descriptions. No upload or screen capture.
export async function saveReceipt(entry: Entry, honey: boolean) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error();
  const font = 'bold 20px system-ui';
  ctx.font = font;
  const lines: string[] = [];
  let line = '';
  for (const char of entry.title) {
    if (char === '\n' || ctx.measureText(line + char).width > 322) {
      lines.push(line); line = '';
    }
    if (char !== '\n') line += char;
  }
  lines.push(line);
  const offset = lines.length * 28;
  const height = 494 + offset;
  canvas.width = 840; canvas.height = height * 2;
  ctx.scale(2,2);
  ctx.fillStyle = honey ? '#ffe9ad' : '#ead8ff';
  ctx.fillRect(0,0,420,height);
  ctx.fillStyle = '#fffefa'; ctx.fillRect(24,24,372,height-48);
  const ink = honey ? '#724918' : '#533575';
  ctx.fillStyle = ink; ctx.textAlign = 'center';
  ctx.font = 'bold 15px system-ui'; ctx.fillText('RaMon Vault',210,67);
  ctx.font = font; lines.forEach((text,index) => ctx.fillText(text,210,109+index*28,326));
  ctx.translate(0, offset);
  ctx.font = 'bold 30px system-ui'; ctx.fillText(money(Math.abs(entry.delta)),210,140,324);
  ctx.font = '16px system-ui';
  const fields = [['Tanggal',calendarDateLabel(entry.day)],['Jenis',entry.kind],
    [entry.delta > 0 ? 'Penerima' : 'Sumber saldo', ownerName(entry.source)]];
  fields.forEach(([name,value],i) => {
    ctx.textAlign='left'; ctx.fillText(name,50,202+i*32);
    ctx.textAlign='right'; ctx.fillText(value,370,202+i*32);
  });
  for (const y of [165,290]) for (let i=50; i<370; i+=10) ctx.fillRect(i,y,5,1);
  const art = new Image();
  art.src = honey ? '/nailong/sticker-berdiri.webp' : '/stickers/stitchblue3.png';
  try {
    await art.decode();
    const w = art.naturalWidth * 78 / art.naturalHeight;
    ctx.drawImage(art,210-w/2,304,w,78);
  } catch { /* Allow a text-only receipt if the sticker is unavailable. */ }
  ctx.textAlign='center'; ctx.fillText('sudah tercatatww',210,405);
  for (let x=110; x<310; x+=6) ctx.fillRect(x,425,1+x%5,20);
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve,'image/png'));
  if (!blob) throw Error();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'Struk-' + entry.day + '-' + entry.id.slice(-6) + '.png';
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href),30000);
}
