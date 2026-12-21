import type { MonthlyRecap } from './monthly-recap';
import { calendarDateLabel } from './dates';

// One local image, generated only on demand. Keep descriptions out of the shareable copy.
export async function savePoster(key: string, label: string, data: MonthlyRecap, honey: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080; canvas.height = 1440;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error('Canvas unavailable');
  ctx.scale(2, 2);
  const ink = honey ? '#684218' : '#57336e', accent = honey ? '#ffdd84' : '#dac1f6';
  const bg = ctx.createLinearGradient(0, 0, 450, 720);
  bg.addColorStop(0, '#fffaf5'); bg.addColorStop(1, accent);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 540, 720);
  ctx.fillStyle = '#ffffffaa'; ctx.beginPath(); ctx.roundRect(26, 26, 488, 668, 40); ctx.fill();
  const text = (s: string, x: number, y: number, size: number, max = 420, right = false) => {
    ctx.font = 'bold ' + size + 'px system-ui, sans-serif';
    ctx.textAlign = right ? 'right' : 'left';
    ctx.fillStyle = ink; ctx.fillText(s, x, y, max);
  };
  text('MONTHLY WRAPPED', 58, 90, 15);
  text(label, 58, 139, 33, 289);
  const art = new Image();
  art.src = honey ? '/nailong/sticker-hati.webp' : '/stickers/stitchbareng.png';
  try {
    await art.decode();
    const w = 110 * art.naturalWidth / art.naturalHeight;
    ctx.drawImage(art, 420 - w / 2, 49, w, 110);
  } catch { /* The poster also works without the optional sticker offline. */ }
  const money = (n: number) => 'Rp ' + n.toLocaleString('id-ID');
  const rows = [
    ['Pemasukan', money(data.received)], ['Pengeluaran', money(data.spent)], ['Tabungan', money(data.saved)],
    ['Puskasw', money(data.savings.Saya)], ['Miskasw', money(data.savings.Pacar_Saya)],
    [data.peak ? calendarDateLabel(data.peak) : 'Hari terboros', data.peak ? money(data.peakAmount) : '—'],
    ['Transaksi terbesar', data.largest ? money(data.largest.jumlah) : '—'],
  ];
  rows.forEach(([name, value], index) => {
    const y = 204 + index * 54 + (index >= 3 ? 40 : 0) + (index >= 5 ? 40 : 0);
    if (index === 3 || index === 5) {
      ctx.fillStyle = accent; ctx.fillRect(58, y - 67, 424, 2);
      text(index === 3 ? 'TABUNGAN BERDUA' : 'PENGELUARAN TERTINGGI', 58, y - 40, 13);
    }
    text(name, 58, y, 17, 174); text(value, 482, y, 22, 235, true);
  });
  text('RaMon Vault   ·   ' + data.count + ' catatan tersinkron', 58, 660, 15);
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw Error('PNG unavailable');
  const link = document.createElement('a');
  link.download = 'Wrapped-' + key + '.png'; link.href = URL.createObjectURL(blob);
  link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
