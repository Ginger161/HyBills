import { Page, Section, Kpi } from './parts';
import { TxnTable } from './OpsTransactions';
import { Avatar } from '../../ui/Avatar';
import { useDemo } from '../../demo/store';
import { formatNaira } from '../../lib/money';

export function OpsCustomers() {
  const balance = useDemo((s) => s.balance),
    txns = useDemo((s) => s.txns);
  return (
    <Page title="Customers" sub="One customer in this preview.">
      <Section title="Tolu Adebayo">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Avatar name="Tolu Adebayo" size={52} />
          <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontWeight: 600 }}>Tolu Adebayo</span>
            <span className="muted" style={{ fontSize: 13 }}>
              0803 412 7781 · tolu.adebayo@mail.ng
            </span>
          </span>
        </div>
        <div className="ops-kpis">
          <Kpi label="Wallet balance" value={formatNaira(balance)} />
          <Kpi label="Verification" value="Level 2" note="Up to ₦600,000 a day" tone="up" />
          <Kpi label="Payments" value={txns.length} note="All time" />
        </div>
      </Section>
      <Section title="Recent activity">
        <TxnTable txns={txns.slice(0, 6)} />
      </Section>
    </Page>
  );
}
