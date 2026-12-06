'use client';

import TransactionCompose from './TransactionCompose';
import { useOfflineTransactions } from './WalletContext';
import { useQueuedFormSave } from './useQueuedFormSave';

export default function AddUangSakuModal({ person, personName, onClose }: {
  person: 'Saya' | 'Pacar_Saya'; personName: string; onClose: () => void;
}) {
  const queue = useOfflineTransactions();
  const saving = useQueuedFormSave();
  return <TransactionCompose income retryOnly={saving.retryOnly} title="Tambah pemasukan" subtitle={personName} submitLabel="Simpan pemasukan"
    onClose={onClose} onSave={input => saving.save(input, () => queue.enqueue({ ...input, sumber: person, tanggal: new Date().toISOString(), keterangan: 'Uang saku' }, 'income-create'))} />;
}
