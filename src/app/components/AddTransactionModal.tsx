'use client';

import TransactionCompose from './TransactionCompose';
import type { Launch } from './FloatingActionButton';
import { useOfflineTransactions } from './WalletContext';
import { useQueuedFormSave } from './useQueuedFormSave';

export default function AddTransactionModal({ isOpen, onClose, launchOrigin }: { isOpen: boolean; onClose: () => void; launchOrigin?: Launch }) {
  const queue = useOfflineTransactions();
  const saving = useQueuedFormSave();
  return isOpen ? <TransactionCompose launchOrigin={launchOrigin} source={launchOrigin?.source} retryOnly={saving.retryOnly} onClose={onClose} onSave={input => saving.save(input, () => queue.enqueue(input))} /> : null;
}
