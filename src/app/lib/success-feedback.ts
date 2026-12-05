import type { ConfirmedDelivery } from './offline-queue';

export type FeedbackKind = 'expense' | 'savings' | 'income' | 'edit' | 'delete' | 'sync';

export function deliveryFeedback(delivery: ConfirmedDelivery): { message: string; kind: FeedbackKind } {
  if (delivery.count > 1) return { message: `${delivery.count} catatan tersinkron!`, kind: 'sync' };
  switch (delivery.kind) {
    case 'income-create': return { message: 'Uang saku sudah masuk!', kind: 'income' };
    case 'update': return { message: 'Catatan diperbarui!', kind: 'edit' };
    case 'income-update': return { message: 'Pemasukan diperbarui!', kind: 'edit' };
    case 'delete': return { message: 'Catatan dihapus!', kind: 'delete' };
    case 'income-delete': return { message: 'Pemasukan dihapus!', kind: 'delete' };
    default: return delivery.tipe === 'tabungan' ? { message: 'Tabungan tersimpan!', kind: 'savings' } : { message: 'Catatan tersimpan!', kind: 'expense' };
  }
}
