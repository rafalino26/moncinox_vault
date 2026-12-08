'use client';

import { FiPlus } from 'react-icons/fi';
import Image from './FestiveImage';

interface FABProps {
  onClick: (origin: { x: number; y: number }) => void;
}

export default function FloatingActionButton({ onClick }: FABProps) {
  return (
    <div className="fixed bottom-[calc(6rem+env(safe-area-inset-bottom,0px))] right-4 md:bottom-8 sm:right-8 z-40 group">
      {/* Stitch sticker kecil di atas FAB */}
      <div className="fab-character absolute -top-7 -right-1 pointer-events-none transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-1">
        <Image
          src="/stickers/stitchblue.png"
          alt="Stitch peek"
          width={34}
          height={34}
          className="object-contain drop-shadow-md"
        />
      </div>

      <button
        type="button"
        onClick={event => {
          const button = event.currentTarget;
          const rect = button.getBoundingClientRect();
          if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            button.animate([{ transform: 'scale(.88)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 280, easing: 'ease-out' });
            button.querySelector('svg')?.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(180deg)' }], { duration: 280, easing: 'ease-out' });
          }
          onClick({ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });
        }}
        className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#5c2799] to-[#8b46e3] text-white shadow-2xl shadow-purple-950/40 flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 focus:outline-none focus:ring-4 focus:ring-purple-300"
        aria-label="Tambah Transaksi Baru"
      >
        <FiPlus size={28} className="stroke-[2.5]" />
      </button>
    </div>
  );
}
