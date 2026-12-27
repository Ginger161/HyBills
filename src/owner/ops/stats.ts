import type { DemoData, Txn } from '../../demo/types';

const DAY = 86_400_000;
/** HyBills' own earnings in [from, to): payment fees plus store commission. */
export function earned(s: Pick<DemoData, 'txns' | 'orders' | 'fees'>, from: number, to: number) {
  let k = 0;
  for (const t of s.txns) if (t.status === 'success' && t.at >= from && t.at < to) k += t.fee;
  for (const o of s.orders)
    if (o.at >= from && o.at < to) k += Math.round((o.total * s.fees.storeCommissionPct) / 100);
  return k;
}
const paid = (t: Txn) => t.kind !== 'refund' && t.kind !== 'fund' && t.amount < 0;

export function kpis(s: Pick<DemoData, 'txns' | 'orders' | 'fees'>, now: number) {
  const a = earned(s, now - 30 * DAY, now + 1),
    b = earned(s, now - 60 * DAY, now - 30 * DAY);
  const recent = s.txns.filter((t) => now - t.at <= 30 * DAY);
  const volume = recent
    .filter((t) => t.status !== 'failed' && t.kind !== 'refund')
    .reduce((x, t) => x + Math.abs(t.amount), 0);
  const tries = recent.filter(paid);
  const ok = tries.filter((t) => t.status === 'success').length;
  const refunded = new Set(s.txns.filter((t) => t.kind === 'refund').map((t) => t.ref));
  const refundsPending = s.txns.filter((t) => t.status === 'failed' && !refunded.has(t.ref)).length;
  return {
    earned: a,
    change: b ? Math.round(((a - b) / b) * 100) : null,
    volume,
    successRate: tries.length ? Math.round((ok / tries.length) * 100) : 100,
    refundsPending,
  };
}
