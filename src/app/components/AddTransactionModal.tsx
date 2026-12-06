'use client';

import TransactionCompose from './TransactionCompose';
import { useOfflineTransactions } from './WalletContext';
import { useQueuedFormSave } from './useQueuedFormSave';

export default function AddTransactionModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const queue = useOfflineTransactions();
  const saving = useQueuedFormSave();
  return isOpen ? <TransactionCompose retryOnly={saving.retryOnly} onClose={onClose} onSave={input => saving.save(input, () => queue.enqueue(input))} /> : null;
}
