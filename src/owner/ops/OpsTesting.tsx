import { useState } from 'react';
import { Page, Section, NairaField } from './parts';
import { useDemo } from '../../demo/store';
import { formatNaira } from '../../lib/money';
import type { Outcome } from '../../demo/types';

export function OpsTesting() {
  const s = useDemo();
  const [sent, setSent] = useState(false);
  const [confirm, setConfirm] = useState(false);
  return (
    <Page
      title="Payment testing"
      sub="Changes reach HyBills open in this browser instantly. To test on a phone, open both on that phone."
    >
      <Section title="Next payment" sub="What happens the next time Tolu pays for something">
        <div className="own-seg" role="radiogroup" aria-label="Next payment outcome">
          {(['success', 'fail', 'pending'] as Outcome[]).map((o) => (
            <button
              key={o}
              role="radio"
              aria-checked={s.nextOutcome === o}
              onClick={() => s.setOutcome(o)}
            >
              {o === 'success'
                ? 'Succeeds'
                : o === 'fail'
                  ? 'Fails, then refunds'
                  : 'Stays pending'}
            </button>
          ))}
        </div>
        <label className="own-field">
          <span>Provider response time · {(s.latencyMs / 1000).toFixed(1)}s</span>
          <input
            type="range"
            min={400}
            max={5000}
            step={100}
            value={s.latencyMs}
            onChange={(e) => s.setLatency(Number(e.target.value))}
            aria-label="Provider response time"
          />
        </label>
      </Section>
      <Section title="Tolu’s wallet">
        <div className="ops-grid">
          <NairaField label="Balance" kobo={s.balance} onSet={s.setBalance} />
        </div>
        <button
          className="own-btn"
          style={{ alignSelf: 'flex-start' }}
          disabled={sent}
          onClick={() => {
            s.receiveTransfer(2_000_000, 'Tolu Adebayo', 'GTBank');
            setSent(true);
            setTimeout(() => setSent(false), 1200);
          }}
        >
          {sent ? 'Sent' : 'Send Tolu a ₦20,000 transfer'}
        </button>
      </Section>
      <Section title="Reset">
        {!confirm ? (
          <button
            className="own-btn ghost"
            style={{ alignSelf: 'flex-start' }}
            onClick={() => setConfirm(true)}
          >
            Reset the preview
          </button>
        ) : (
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="own-btn danger"
              onClick={() => {
                s.reset();
                setConfirm(false);
              }}
            >
              Yes, start over
            </button>
            <button className="own-btn ghost" onClick={() => setConfirm(false)}>
              Keep it
            </button>
          </div>
        )}
        <p className="own-note">
          Balance {formatNaira(s.balance)} · {s.txns.length} payments ·{' '}
          {s.orders.filter((o) => o.buyer === 'Tolu A.').length} store orders
        </p>
      </Section>
    </Page>
  );
}
