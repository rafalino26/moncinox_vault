export type TransactionSource = 'Saya' | 'Pacar_Saya';

const storageKey = 'moncinox:transaction-source:v1';

/** A device preference, separate from transaction data and the shared offline queue. */
export function readTransactionSource(): TransactionSource {
  if (typeof window === 'undefined') return 'Saya';
  try {
    const value = window.localStorage.getItem(storageKey);
    return value === 'Pacar_Saya' ? value : 'Saya';
  } catch {
    return 'Saya';
  }
}

export function rememberTransactionSource(source: TransactionSource): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey, source);
  } catch {
    // Restricted/full storage must never prevent choosing a wallet or saving a transaction.
  }
}
