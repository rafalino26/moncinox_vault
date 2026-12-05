'use client';

import TransactionCompose from './TransactionCompose';
import { useOfflineTransactions } from './WalletContext';
import { transactionInput, type HistoryTransaction } from '../lib/transaction-history';
import { calendarDateKey } from '../lib/dates';

export default function EditTransactionModal({ transaction, onClose, onSuccess, income = false }: {
  transaction: HistoryTransaction; onClose: () => void; onSuccess: () => void; income?: boolean;
}) {
  const queue = useOfflineTransactions();
  const isIncome = income || transaction.syncKind?.startsWith('income') === true;
  return <TransactionCompose income={isIncome} incomeDetails={isIncome} title={isIncome ? 'Edit pemasukan' : 'Edit transaksi'} subtitle="mizukuzuw & puzukuzuw" submitLabel="Simpan perubahan"
    initial={{ jumlah: transaction.jumlah, tipe: transaction.tipe, sumber: transaction.sumber,
      tanggal: new Date(transaction.tanggal).toISOString(), keterangan: transaction.keterangan }}
    onClose={onClose} onSave={async input => {
      const data = isIncome && input.tanggal === calendarDateKey(transaction.tanggal) ? { ...input, tanggal: new Date(transaction.tanggal).toISOString() } : input;
      if (transaction.syncState) {
        if (!transaction.syncEditable || transaction.syncRevision === undefined) throw Error('Catatan sedang menunggu konfirmasi server.');
        await queue.edit(transaction.syncQueueId || transaction.id, data, transaction.syncRevision);
        void queue.sync();
      } else {
        await queue.enqueue(data, isIncome ? 'income-update' : 'update', { id: transaction.id, expected: transactionInput(transaction) });
        void queue.sync();
      }
      onSuccess();
    }} />;
}
