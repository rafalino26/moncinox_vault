'use client';

import Link from './OfflineLink';
import { useRef, useEffect } from 'react';
import { motionAllowed } from '../lib/motion-preferences';
import { RouteRunner } from './PlayfulMotion';
import { usePathname } from 'next/navigation';
import Image from './FestiveImage';
import PwaControls from './PwaControls';
import CharacterSwitch from './CharacterSwitch';
import ThemePicker from './ThemePicker';

const navItems = [
  { href: '/', label: 'Dashboard' },
  { href: '/pengeluaran', label: 'Pengeluaran' },
  { href: '/pemasukan', label: 'Pemasukan' },
];

export default function Navbar() {
  const pathname = usePathname();
  const activeIndex = navItems.findIndex((item) => pathname === item.href);
  const hold = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const revealed = useRef(false);
  const release = () => clearTimeout(hold.current);
  useEffect(() => release, []);

  return (
    <header className="app-navbar sticky top-0 z-40 border-b">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo & Stitch Brand */}
          <Link href="/" className="brand-home flex items-center gap-2"
            onPointerDown={event => {
              release(); revealed.current = false;
              if (event.button !== 0 || !event.isPrimary || !motionAllowed()) return;
              hold.current = setTimeout(() => {
                revealed.current = true;
                window.dispatchEvent(new Event('moncinox:hello'));
              }, 800);
            }}
            onPointerCancel={release} onPointerLeave={release} onPointerUp={release}
            onContextMenu={event => { if ('pointerType' in event.nativeEvent && event.nativeEvent.pointerType === 'touch') event.preventDefault(); }}
            onClick={event => { if (revealed.current && event.detail > 0) event.preventDefault(); revealed.current = false; }}>
            <Image
              src="/ramonvault.png"
              alt="Ramon's Vault Logo"
              width={105}
              height={34}
              priority
              className="brand-logo object-contain"
            />
            <div className="navbar-companion flex items-center">
              <Image
                src="/stickers/stitchblue.png"
                alt="Stitch"
                width={24}
                height={24}
                className="object-contain drop-shadow-xs"
              />
            </div>
          </Link>

          <div className="navbar-actions"><CharacterSwitch /><ThemePicker /><PwaControls /></div>

          {/* Desktop Navigation (Layar Lebih Besar) */}
          <nav aria-label="Navigasi utama" className="glass-nav glass-nav-desktop hidden md:grid">
            <RouteRunner index={activeIndex} />
            {activeIndex >= 0 && <span
              aria-hidden="true"
              className="glass-nav-indicator"
              style={{
                transform: `translateX(${activeIndex * 100}%)`,
              }}
            />}

            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className="glass-nav-link px-4 text-xs font-semibold"
                >
                  <span className="block">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
