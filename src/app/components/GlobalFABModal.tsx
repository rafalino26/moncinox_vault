'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import FloatingActionButton from './FloatingActionButton';
import { CompanionGuide } from './CompanionTravel';
import AddTransactionModal from './AddTransactionModal';

export default function GlobalFABModal() {
  const [origin, setOrigin] = useState<{ x: number; y: number } | null>(null);
  const pathname = usePathname();

  return (
    <>
      {pathname !== '/pemasukan' && <FloatingActionButton onClick={setOrigin} />}
      {origin && <CompanionGuide origin={origin} />}
      {origin && <AddTransactionModal
        isOpen={true}
        launchOrigin={origin}
        onClose={() => setOrigin(null)}
      />}
    </>
  );
}
