import { formatNaira } from '../../lib/money';
import type { ReceiptPhase } from '../ReceiptView';
import type { Txn } from '../../demo/types';

/** The line under the Mark on a transfer receipt. A pending transfer says who it's waiting on, like bills do. */
export function transferStatusText(
  phase: ReceiptPhase,
  status: Txn['status'] | undefined,
  bank: string,
  total: number,
): string {
  if (phase === 'waiting') return 'Sending to ' + bank;
  if (phase === 'failed') return 'Transfer didn’t go through';
  if (phase === 'refunded') return formatNaira(total) + ' refunded';
  return status === 'pending' ? 'Pending with ' + bank : 'Sent';
}
