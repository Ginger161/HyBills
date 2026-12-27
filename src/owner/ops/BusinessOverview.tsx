import { useMemo } from 'react';
import { SalesChart } from '../../screens/vendor/SalesChart';
import { useDemo } from '../../demo/store';
import { formatNaira } from '../../lib/money';

const DAY = 86_400_000;
const STREAM: Record<string, string> = {
  electricity: 'Bills',
  airtime: 'Bills',
  data: 'Bills',
  tv: 'Bills',
  flight: 'Travel',
  bus: 'Travel',
  store: 'Store',
  withdraw: 'Withdrawals',
  transfer: 'Transfers',
};

/** What HyBills itself earns: fees on every payment plus the store commission on shipped orders. */
export function BusinessOverview() {
  const txns = useDemo((s) => s.txns);
  const orders = useDemo((s) => s.orders);
  const pct = useDemo((s) => s.fees.storeCommissionPct);
  const { days, streams, total } = useMemo(() => {
    const t0 = new Date();
    t0.setHours(0, 0, 0, 0);
    const days = Array(30).fill(0);
    const streams: Record<string, number> = {
      Transfers: 0,
      Bills: 0,
      Travel: 0,
      Store: 0,
      Withdrawals: 0,
    };
    const add = (at: number, v: number, s: string) => {
      const d = Math.floor((t0.getTime() + DAY - at) / DAY);
      if (d >= 0 && d < 30) {
        days[29 - d] += v;
        streams[s] = (streams[s] ?? 0) + v;
      }
    };
    for (const t of txns)
      if (t.status === 'success' && t.fee > 0) add(t.at, t.fee, STREAM[t.kind] ?? 'Bills');
    for (const o of orders) add(o.at, Math.round((o.total * pct) / 100), 'Store');
    return { days, streams, total: Object.values(streams).reduce((a, b) => a + b, 0) };
  }, [txns, orders, pct]);
  return (
    <div className="ops-earn">
      <div style={{ minWidth: 0 }}>
        <SalesChart days={days} title="HyBills earnings" />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignSelf: 'center' }}>
        {Object.entries(streams)
          .sort((a, b) => b[1] - a[1])
          .map(([k, v]) => (
            <div
              key={k}
              style={{
                display: 'grid',
                gridTemplateColumns: '92px 1fr 84px',
                alignItems: 'center',
                gap: 10,
                fontSize: 13,
              }}
            >
              <span className="muted">{k}</span>
              <span
                style={{
                  height: 6,
                  borderRadius: 3,
                  background: 'var(--raised-2)',
                  overflow: 'hidden',
                }}
              >
                <span
                  style={{
                    display: 'block',
                    height: '100%',
                    width: `${total ? (v / total) * 100 : 0}%`,
                    background: 'var(--accent-ink)',
                    borderRadius: 3,
                    transition: 'width .6s var(--ease)',
                  }}
                />
              </span>
              <span style={{ textAlign: 'right', fontWeight: 600 }}>
                {formatNaira(v, { kobo: false })}
              </span>
            </div>
          ))}
      </div>
      <p className="faint" style={{ fontSize: 12, margin: 0, gridColumn: '1 / -1' }}>
        Last 30 days of this preview’s activity. Fees and commission use the placeholder rates in
        Pricing.
      </p>
    </div>
  );
}
