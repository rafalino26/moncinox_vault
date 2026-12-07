import Image from './FestiveImage';

export default function EmptyHistory({ hint = 'Coba pilih periode lain atau tambah catatan lewat tombol +.' }: { hint?: string }) {
  return <div className="empty-history">
    <div className="empty-character" aria-hidden="true"><span className="empty-character-peek"><Image src="/stickers/stitchblue3.png" alt="" width={78} height={90} sizes="64px" /></span><span className="empty-character-edge" /></div>
    <p>belum ada catatan di siniww</p><small>{hint}</small>
  </div>;
}
