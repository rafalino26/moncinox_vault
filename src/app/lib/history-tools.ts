import type { Transaction, Pemasukan } from '@prisma/client';
import type { Owner } from './timeline';

export type HistoryTool = { receipt: Transaction | Pemasukan } | { owner: Owner; replay: boolean };
export function openHistoryTool(tool: HistoryTool) {
  window.dispatchEvent(new CustomEvent('moncinox:history-tool', { detail: tool }));
}
