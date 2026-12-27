import { Page, Section, NairaField } from './parts';
import { useDemo } from '../../demo/store';
import type { Fees } from '../../demo/types';

const FEES: [Exclude<keyof Fees, 'storeCommissionPct'>, string][] = [
  ['transfer', 'Transfer fee'],
  ['airtime', 'Airtime fee'],
  ['data', 'Data fee'],
  ['electricity', 'Electricity fee'],
  ['tv', 'Cable TV fee'],
  ['flight', 'Flight booking fee'],
  ['bus', 'Bus booking fee'],
  ['delivery', 'Store delivery'],
  ['withdraw', 'Withdrawal fee'],
  ['payoutFee', 'Vendor payout fee'],
];

export function OpsPricing() {
  const fees = useDemo((s) => s.fees),
    setFee = useDemo((s) => s.setFee);
  return (
    <Page
      title="Pricing"
      sub="Placeholder rates. Swap in the real ones any time; the app updates straight away."
    >
      <Section title="Fees per payment">
        <div className="ops-grid">
          {FEES.map(([k, l]) => (
            <NairaField key={k} label={l} kobo={fees[k]} onSet={(v) => setFee(k, v)} />
          ))}
        </div>
      </Section>
      <Section title="Store">
        <div className="ops-grid">
          <label className="own-field">
            <span>Store commission</span>
            <span className="own-input">
              <input
                inputMode="decimal"
                value={fees.storeCommissionPct}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (Number.isFinite(n)) setFee('storeCommissionPct', Math.min(30, n));
                }}
                aria-label="Store commission percent"
              />
              <span>%</span>
            </span>
          </label>
        </div>
      </Section>
    </Page>
  );
}
