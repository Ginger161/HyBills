import { formatNaira } from '../../lib/money';

/** Wallet balance roll on a receipt. `before` is the balance captured just before paying. */
export function receiptRoll({
  phase,
  before,
  total,
  now,
}: {
  phase: 'done' | 'refunded';
  before: number;
  total: number;
  now: number;
}) {
  return phase === 'refunded' ? { from: before - total, to: now } : { from: before, to: now };
}

export function failedCopy(provider: string, total: number) {
  return `${provider} didn’t respond in time. We’re returning your ${formatNaira(total)} to your wallet now.`;
}
