import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import GlobalFABModal from './components/GlobalFABModal';
import ChristmasScene from './components/ChristmasScene';
import AppWelcome from './components/AppWelcome';
import HistoryTools from './components/HistoryTools';
import { Atmosphere } from './components/PlayfulMotion';
import ConfirmedLanding from './components/CompanionTravel';
import ThemeProvider from './components/ThemeProvider';
import { themeBootstrap } from './lib/theme';
import { WalletProvider, FinanceCacheNotice } from './components/WalletContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'moncinox vaults',
  description: 'Shared financial vault for couple',
  applicationName: 'Moncinox Vault',
  appleWebApp: { capable: true, title: 'Moncinox', statusBarStyle: 'default' },
  icons: { icon: '/icons/icon-192.png', apple: '/icons/apple-touch-icon.png' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#f5efff',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" data-theme="christmas" data-color-mode="light" data-decorations="normal" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeBootstrap }} /></head>
      <body className={`${inter.className} app-body min-h-screen overflow-x-hidden antialiased`}>
        <ThemeProvider>
        <WalletProvider>
          <Atmosphere /><AppWelcome /><ConfirmedLanding />
          <ChristmasScene />
          <Navbar />
          <main className="max-w-5xl mx-auto p-3 sm:p-6 lg:p-8 pb-[calc(7rem+env(safe-area-inset-bottom,0px))] md:pb-16 overflow-x-hidden">
            <FinanceCacheNotice />
            {children}
          </main>

          {/* Floating Liquid Glass Navigation (Mobile) */}
          <BottomNav />

          {/* Global Floating Action Button (+) & Modal Transaksi (Ada di semua halaman) */}
          <GlobalFABModal />
          <HistoryTools />
        </WalletProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
