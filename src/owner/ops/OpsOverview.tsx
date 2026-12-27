import { useMemo } from 'react';
import { BusinessOverview } from './BusinessOverview';
import { Page, Section, Kpi } from './parts';
import { TxnTable } from './OpsTransactions';
import { kpis } from './stats';
import { useDemo } from '../../demo/store';
import { formatNaira } from '../../lib/money';

export function OpsOverview() {
  const txns = useDemo((s) => s.txns),
    orders = useDemo((s) => s.orders),
    fees = useDemo((s) => s.fees);
  const k = useMemo(() => kpis({ txns, orders, fees }, Date.now()), [txns, orders, fees]);
  return (
    <Page title="Overview" sub="The last 30 days of this preview.">
      <div className="ops-kpis">
        <Kpi
          label="Earned, 30 days"
          value={formatNaira(k.earned, { kobo: false })}
          note={
            k.change == null
              ? 'No earlier month to compare'
              : `${k.change >= 0 ? '+' : ''}${k.change}% on the 30 days before`
          }
          tone={k.change != null && k.change >= 0 ? 'up' : undefined}
        />
        <Kpi
          label="Volume"
          value={formatNaira(k.volume, { kobo: false })}
          note="Money moved through HyBills"
        />
        <Kpi
          label="Success rate"
          value={`${k.successRate}%`}
          note="Payments that went through"
          tone={k.successRate < 95 ? 'warn' : 'up'}
        />
        <Kpi
          label="Refunds pending"
          value={k.refundsPending}
          note={k.refundsPending ? 'Failed and not yet refunded' : 'All refunded'}
          tone={k.refundsPending ? 'warn' : undefined}
        />
      </div>
      <Section title="Earnings by stream">
        <BusinessOverview />
      </Section>
      <Section title="Latest transactions">
        <TxnTable txns={txns.slice(0, 8)} />
      </Section>
    </Page>
  );
}
