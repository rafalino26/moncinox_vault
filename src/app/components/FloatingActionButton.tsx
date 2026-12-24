'use client';

import { FiPlus } from 'react-icons/fi';
import { useEffect, useRef, type PointerEvent } from 'react';
import { usePathname } from 'next/navigation';
import type { TransactionSource } from '../lib/transaction-source-preference';
import Image from './FestiveImage';

export type Launch = { x: number; y: number; source?: TransactionSource };

export default function FloatingActionButton({ onClick }: { onClick: (origin: Launch) => void }) {
  const home = usePathname() === '/';
  const drag = useRef<{ id: number; x: number; y: number; node: HTMLElement; targets: { el: HTMLElement; rect: DOMRect }[] } | null>(null);
  const moved = useRef(false);
  const reset = () => {
    const current = drag.current;
    if (!current) return;
    current.node.style.removeProperty('translate');
    delete current.node.dataset.dragging;
    current.targets.forEach(({ el }) => delete el.dataset.drop);
    drag.current = null;
  };
  useEffect(() => reset, [home]);
  const move = (event: PointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    const x = event.clientX, y = event.clientY;
    const dx = x - current.x, dy = y - current.y;
    if (!moved.current && Math.hypot(dx, dy) < 10) return;
    moved.current = true;
    current.node.dataset.dragging = 'true';
    current.node.style.translate = `${dx}px ${dy}px`;
    const hit = current.targets.find(({ rect }) => x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom);
    for (const { el } of current.targets) el.dataset.drop = el === hit?.el ? 'active' : 'ready';
    return hit?.el.dataset.walletPerson;
  };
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
        title={home ? 'Ketuk atau tarik ke wallet' : 'Tambah transaksi'}
        style={{ touchAction: home ? 'none' : 'manipulation' }}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          moved.current = false;
          if (!home) return;
          const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-wallet-person]'),
            el => ({ el, rect: el.getBoundingClientRect() })).filter(({ rect }) => rect.bottom > 58 && rect.top < innerHeight);
          if (!targets.length) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, node: event.currentTarget.parentElement!, targets };
        }}
        onPointerMove={move}
        onPointerUp={event => {
          if (event.pointerId !== drag.current?.id) return;
          const source = move(event);
          reset();
          if (source === 'Saya' || source === 'Pacar_Saya') onClick({ x: event.clientX, y: event.clientY, source });
        }}
        onPointerCancel={reset} onLostPointerCapture={reset}
        onContextMenu={event => { if (drag.current) event.preventDefault(); }}
        onClick={event => {
          if (moved.current && event.detail !== 0) { event.preventDefault(); return; }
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
