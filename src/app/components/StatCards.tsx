'use client';

import AnimatedBalance from './AnimatedBalance';
import MiniWorld from './MiniWorld';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { openHistoryTool } from '../lib/history-tools';
import type { TransactionSource } from '../lib/transaction-source-preference';
import Image from './FestiveImage';
import { ChristmasTrim } from './ChristmasDecor';
import AddUangSakuModal from './AddUangSakuModal';
import type { Wallet } from '@prisma/client';

export default function StatCards({
  wallets,
}: {
  wallets: { rafaWallet: Wallet | null; monikWallet: Wallet | null };
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<'Saya' | 'Pacar_Saya' | null>(null);

  const hold = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pressed = useRef(false);
  const cancel = () => clearTimeout(hold.current);
  useEffect(() => cancel, []);
  const gesture = (owner: TransactionSource) => ({
    onPointerDown(event: PointerEvent<HTMLDivElement>) {
      cancel(); pressed.current = false;
      if (event.button !== 0 || !event.isPrimary) return;
      const { clientX, clientY } = event;
      origin.current = { clientX, clientY };
      hold.current = setTimeout(() => {
        pressed.current = true;
        openHistoryTool({ owner, replay: false });
      }, 490);
    },
    onPointerMove(event: PointerEvent<HTMLDivElement>) {
      if (Math.hypot(event.clientX - origin.current.clientX, event.clientY - origin.current.clientY) > 10) cancel();
    },
    onPointerLeave: cancel, onPointerCancel: cancel, onPointerUp: cancel,
    onClickCapture(event: React.MouseEvent) {
      if (pressed.current && event.detail > 0) { event.stopPropagation(); event.preventDefault(); }
      pressed.current = false;
    },
  });
  const origin = useRef({ clientX: 0, clientY: 0 });
  const handleCardClick = (person: 'Saya' | 'Pacar_Saya') => {
    setSelectedPerson(person);
    setIsModalOpen(true);
  };

  return (
    <>
      <div className="space-y-3">
        {/* Header Section: Singkat "Wallets" */}
        <div className="wallet-world-heading px-1">
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Wallets
          </h2>
          <MiniWorld />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {/* Kartu Dompet 1: Puskasw (Saya / Rafa) */}
          <div 
            data-wallet-person="Saya" role="button" tabIndex={0} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); handleCardClick('Saya'); } }}
            {...gesture('Saya')} onClick={() => handleCardClick('Saya')}
            className="group relative bg-gradient-to-br from-[#3b126d] via-[#4c1d86] to-[#250849] text-white p-4 sm:p-5 rounded-[26px] shadow-lg shadow-purple-950/20 border border-purple-700/50 cursor-pointer transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] overflow-hidden flex flex-col justify-between min-h-[120px] sm:min-h-[135px]"
            title="Klik untuk tambah uang saku Puskasw"
          >
            <ChristmasTrim />
            {/* Hiasan Stitch Blue di background pojok */}
            <div className="absolute -bottom-2 -right-2 opacity-25 group-hover:opacity-40 transition-opacity pointer-events-none">
              <Image
                src="/stickers/stitchblue2.png"
                alt="Stitch"
                width={75}
                height={75}
                className="object-contain"
              />
            </div>

            {/* Header Kartu: Avatar & Nama */}
            <div className="flex items-center gap-2.5 relative z-10">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border border-purple-300/80 shadow-xs flex-shrink-0">
                <Image
                  src="/rafa.png"
                  alt="Puskasw"
                  width={36}
                  height={36}
                  className="object-cover w-full h-full"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-white truncate">
                  Puskasw
                </p>
              </div>
            </div>

            {/* Saldo Angka */}
            <div className="mt-3 relative z-10">
              <p className="text-[10px] sm:text-[11px] text-purple-300 font-semibold uppercase tracking-wider">
                Sisa Saldo
              </p>
              <p className="text-base sm:text-xl font-black text-white tracking-tight mt-0.5 wallet-balance-line">
                <AnimatedBalance value={wallets.rafaWallet?.balance ?? 0} />
              </p>
            </div>
          </div>

          {/* Kartu Dompet 2: Miskasw (Pacar_Saya / Monik) */}
          <div 
            data-wallet-person="Pacar_Saya" role="button" tabIndex={0} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); handleCardClick('Pacar_Saya'); } }}
            {...gesture('Pacar_Saya')} onClick={() => handleCardClick('Pacar_Saya')}
            className="group relative bg-white/95 text-slate-900 p-4 sm:p-5 rounded-[26px] shadow-lg shadow-purple-200/40 border-2 border-[#d9b3ff] cursor-pointer transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] overflow-hidden flex flex-col justify-between min-h-[120px] sm:min-h-[135px]"
            title="Klik untuk tambah uang saku Miskasw"
          >
            <ChristmasTrim />
            {/* Hiasan Stitch Pink di background pojok */}
            <div className="absolute -bottom-2 -right-2 opacity-25 group-hover:opacity-40 transition-opacity pointer-events-none">
              <Image
                src="/stickers/stitchpink1.png"
                alt="Angel"
                width={75}
                height={75}
                className="object-contain"
              />
            </div>

            {/* Header Kartu: Avatar & Nama */}
            <div className="flex items-center gap-2.5 relative z-10">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border border-pink-300/80 shadow-xs flex-shrink-0">
                <Image
                  src="/monik.png"
                  alt="Miskasw"
                  width={36}
                  height={36}
                  className="object-cover w-full h-full"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                  Miskasw
                </p>
              </div>
            </div>

            {/* Saldo Angka */}
            <div className="mt-3 relative z-10">
              <p className="text-[10px] sm:text-[11px] text-purple-700 font-semibold uppercase tracking-wider">
                Sisa Saldo
              </p>
              <p className="text-base sm:text-xl font-black text-[#431478] tracking-tight mt-0.5 wallet-balance-line">
                <AnimatedBalance value={wallets.monikWallet?.balance ?? 0} />
              </p>
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && selectedPerson && (
        <AddUangSakuModal
          person={selectedPerson}
          personName={selectedPerson === 'Saya' ? 'Rafa (Puskasw)' : 'Monik (Miskasw)'}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </>
  );
}
