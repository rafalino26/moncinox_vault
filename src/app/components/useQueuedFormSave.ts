'use client';

import { useRef, useState } from 'react';
import { useOfflineTransactions } from './WalletContext';
import type { PendingInput } from '../lib/offline-queue';

/** Keep the same durable receipt when a response is lost; retry never enqueues a duplicate. */
export function useQueuedFormSave() {
  const queue = useOfflineTransactions();
  const receipt = useRef<{ id: string; signature: string } | null>(null);
  const [retryOnly, setRetryOnly] = useState(false);
  const reset = () => { receipt.current = null; setRetryOnly(false); };
  const save = async (input: PendingInput, stage: () => Promise<{ id: string }>) => {
    const signature = JSON.stringify(input);
    if (receipt.current && receipt.current.signature !== signature) throw Error('Catatan sebelumnya masih menunggu konfirmasi. Tutup form dan periksa history.');
    if (!receipt.current) { const item = await stage(); receipt.current = { id: item.id, signature }; }
    try { await queue.flush(receipt.current.id); reset(); }
    catch (error) {
      setRetryOnly(true);
      throw Error(`${error instanceof Error ? error.message : 'Belum tersimpan di server.'} Coba lagi untuk mengirim catatan yang sama, atau tutup form untuk melihat antreannya.`);
    }
  };
  return { save, retryOnly, reset };
}
