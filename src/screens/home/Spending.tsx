import { useMemo } from 'react';
import { SalesChart } from '../vendor/SalesChart';
import { useDemo } from '../../demo/store';
import { formatNaira } from '../../lib/money';
import type { Txn } from '../../demo/types';

const DAY = 86_400_000;
const CAT: Record<string, string> = {
  transfer: 'Transfers',
  bill: 'Bills',
  flight: 'Travel',
  bus: 'Travel',
  store: 'Store',
  withdraw: 'Withdrawals',
};

/** Money out by category, largest first. Failed payments don't count. */
export function byCategory(txns: Txn[]) {
  const m = new Map<string, number>();
  for (const t of txns)
    if (t.amount < 0 && t.status !== 'failed') {
      const c = CAT[t.kind] ?? 'Other';
      m.set(c, (m.get(c) ?? 0) - t.amount);
    }
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

export function CategoryBars({ txns }: { txns: Txn[] }) {
  const cats = byCategory(txns);
  const max = cats[0]?.[1] ?? 1;
  if (!cats.length)
    return (
      <p className="muted" style={{ fontSize: 14 }}>
        No money out in this view.
      </p>
    );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {cats.map(([c, v]) => (
        <div key={c} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
            <span>{c}</span>
            <span style={{ fontWeight: 600 }}>{formatNaira(v, { kobo: false })}</span>
          </div>
          <div
            style={{
              height: 6,
              borderRadius: 3,
              background: 'var(--raised-2)',
              overflow: 'hidden',
            }}
          >
            <div
              className="grow-x"
              style={{
                width: `${(v / max) * 100}%`,
                height: '100%',
                borderRadius: 3,
                background: 'var(--accent-ink)',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Workspace Home's default detail: where the money went this month. */
export function Spending() {
  const txns = useDemo((s) => s.txns);
  const month = useMemo(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  }, []);
  const mine = useMemo(() => txns.filter((t) => t.at >= month), [txns, month]);
  const days = useMemo(() => {
    const t0 = new Date();
    t0.setHours(0, 0, 0, 0);
    const arr = Array(30).fill(0);
    for (const t of txns)
      if (t.amount < 0 && t.status !== 'failed') {
        const d = Math.floor((t0.getTime() + DAY - t.at) / DAY);
        if (d >= 0 && d < 30) arr[29 - d] -= t.amount;
      }
    return arr;
  }, [txns]);
  return (
    <div className="scroll">
      <div style={{ padding: '28px 32px 40px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        <h2 style={{ margin: 0, fontSize: 20, letterSpacing: -0.3 }}>Spending this month</h2>
        <SalesChart days={days} title="Money out" />
        <div>
          <div className="label" style={{ marginBottom: 12 }}>
            By category
          </div>
          <CategoryBars txns={mine} />
        </div>
      </div>
    </div>
  );
}
