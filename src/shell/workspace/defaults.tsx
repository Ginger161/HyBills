import { useMemo, type ComponentType } from 'react';
import { Spending, CategoryBars } from '../../screens/home/Spending';
import { useActivity } from '../../screens/home/activityState';
import { searchTxns } from '../../lib/search';
import { useDemo } from '../../demo/store';
import { formatNaira } from '../../lib/money';
import { PayoutCard } from '../../screens/vendor/Vendor';
import { Pay, Box, Tag } from '../../design/icons';
import { OrbitBg } from '../../design/OrbitBg';
import type { Route } from '../../nav/routes';
import type { Section } from '../../nav/sections';

function Empty({ icon: I, title, sub }: { icon: typeof Pay; title: string; sub: string }) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        isolation: 'isolate',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        textAlign: 'center',
        padding: 32,
      }}
    >
      <OrbitBg faint height="60%" />
      <span className="row-icon" style={{ width: 52, height: 52, borderRadius: 16 }}>
        <I size={24} />
      </span>
      <h2 style={{ margin: '6px 0 0', fontSize: 18 }}>{title}</h2>
      <p className="muted" style={{ margin: 0, fontSize: 14, maxWidth: 300, lineHeight: 1.5 }}>
        {sub}
      </p>
    </div>
  );
}

function ActivitySummary() {
  const txns = useDemo((s) => s.txns);
  const { query, filters } = useActivity();
  const r = useMemo(() => searchTxns(txns, query, filters, Date.now()), [txns, query, filters]);
  return (
    <div className="scroll">
      <div style={{ padding: '28px 32px 40px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div>
          <div className="muted" style={{ fontSize: 13 }}>
            {query.trim() ? `Results for “${query.trim()}”` : 'Everything shown'}
          </div>
          <h2 style={{ margin: '4px 0 0', fontSize: 20, letterSpacing: -0.3 }}>
            {r.results.length} transaction{r.results.length === 1 ? '' : 's'}
          </h2>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 1,
            background: 'var(--line)',
            borderRadius: 14,
            overflow: 'hidden',
          }}
        >
          {[
            ['Money out', r.out, ''],
            ['Money in', r.in, 'var(--accent-ink)'],
          ].map(([l, v, c]) => (
            <div
              key={l as string}
              style={{
                background: 'var(--bg)',
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <span className="muted" style={{ fontSize: 12 }}>
                {l}
              </span>
              <span style={{ fontSize: 22, fontWeight: 600, color: (c as string) || undefined }}>
                {formatNaira(v as number, { kobo: false })}
              </span>
            </div>
          ))}
        </div>
        <div>
          <div className="label" style={{ marginBottom: 12 }}>
            Where it went
          </div>
          <CategoryBars txns={r.results} />
        </div>
        <p className="faint" style={{ fontSize: 12, margin: 0 }}>
          Pick a transaction to see its receipt here. Press / to search.
        </p>
      </div>
    </div>
  );
}

function Payouts() {
  return (
    <div className="scroll">
      <div style={{ padding: '28px 32px 40px' }}>
        <h2 style={{ margin: 0, fontSize: 20 }}>Pay out</h2>
        <PayoutCard />
      </div>
    </div>
  );
}

/** What the detail pane shows before anything is picked: a component, or a route rendered as a screen. */
export const DEFAULT_DETAIL: Record<Section, ComponentType | Route> = {
  home: Spending,
  transfer: { name: 'transfer' },
  pay: () => (
    <Empty
      icon={Pay}
      title="Pick a service"
      sub="Airtime, data, electricity and TV. The payment runs right here."
    />
  ),
  activity: ActivitySummary,
  travel: { name: 'flights' },
  store: { name: 'cart' },
  me: { name: 'profile' },
  'v-overview': { name: 'v-order' },
  'v-orders': () => (
    <Empty
      icon={Box}
      title="Choose an order"
      sub="Its status, buyer and the next step show here."
    />
  ),
  'v-products': () => (
    <Empty icon={Tag} title="Choose a product" sub="Editing and adding products are coming soon." />
  ),
  'v-payouts': Payouts,
};
