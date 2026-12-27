import { useEffect, useRef, useState } from 'react';
import { Screen } from '../common';
import { Mark } from '../../design/Mark';
import { Copy, Check } from '../../design/icons';
import { Odometer } from '../../ui/Odometer';
import { Button } from '../../ui/Button';
import { SoonSheet } from '../../ui/Soon';
import { useDemo } from '../../demo/store';
import { formatNaira } from '../../lib/money';

type Tab = 'transfer' | 'card' | 'ussd';

const USSD: Record<string, string> = {
  GTBank: '*737*000*Amount#',
  Access: '*901*000*Amount#',
  Zenith: '*966*000*Amount#',
  'First Bank': '*894*000*Amount#',
  UBA: '*919*000*Amount#',
  Wema: '*945*000*Amount#',
};

export function AddMoney() {
  const [tab, setTab] = useState<Tab>('transfer');
  const balance = useDemo((s) => s.balance);
  const fund = useDemo((s) => s.fund);
  const [copied, setCopied] = useState(false);
  const [bank, setBank] = useState('GTBank');
  const [arrived, setArrived] = useState(false);
  const [shownBal, setShownBal] = useState(balance);
  const [wave, setWave] = useState(0);
  const [soon, setSoon] = useState<null | 'card' | 'ussd'>(null);
  const fired = useRef(false);

  useEffect(() => {
    if (!arrived) setShownBal(balance);
  }, [balance, arrived]);
  useEffect(() => {
    if (tab !== 'transfer' || fired.current) return;
    const t = setTimeout(async () => {
      fired.current = true;
      const before = useDemo.getState().balance;
      setShownBal(before);
      await fund(5_000_000, 'GTBank · Tolu Adebayo');
      setArrived(true);
      setWave((w) => w + 1);
      navigator.vibrate?.(20);
      setTimeout(() => setShownBal(useDemo.getState().balance), 350);
    }, 6000);
    return () => clearTimeout(t);
  }, [tab, fund]);

  const copy = () => {
    navigator.clipboard?.writeText('7781204593').catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <Screen title="Add money">
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 20,
          background: 'var(--raised)',
          border: '1px solid var(--line)',
          padding: '16px 16px 14px',
          marginTop: 4,
        }}
      >
        <span className="label">Wallet balance</span>
        <div style={{ fontWeight: 600, letterSpacing: -0.8, marginTop: 4 }}>
          <Odometer kobo={shownBal} size={30} />
        </div>
        {wave > 0 && <span key={wave} className="wave-sweep" aria-hidden />}
      </div>

      <div
        style={{
          display: 'flex',
          padding: 3,
          borderRadius: 12,
          background: 'var(--raised)',
          gap: 2,
          margin: '18px 0',
        }}
        role="tablist"
      >
        {(
          [
            ['transfer', 'Bank transfer'],
            ['card', 'Card'],
            ['ussd', 'USSD'],
          ] as const
        ).map(([k, l]) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            style={{
              flex: 1,
              height: 38,
              borderRadius: 10,
              border: 0,
              background: tab === k ? 'var(--raised-2)' : 'transparent',
              color: tab === k ? 'var(--ink)' : 'var(--ink-3)',
              font: '600 14px var(--font)',
              cursor: 'pointer',
              transition: 'background-color .2s, color .2s',
            }}
          >
            {l}
          </button>
        ))}
      </div>

      {tab === 'transfer' && (
        <div
          key="t"
          className="rise-sm"
          style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <p className="muted" style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>
            Send money from any bank app to your HyBills account. It lands in seconds, any time of
            day.
          </p>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span className="label">Account number</span>
                <span
                  className="mono"
                  style={{ fontSize: 26, fontWeight: 600, letterSpacing: 0.5 }}
                >
                  7781 204 593
                </span>
              </div>
              <button
                onClick={copy}
                className="btn btn-sm"
                style={{
                  background: copied ? 'var(--raised-2)' : 'var(--mint)',
                  color: copied ? 'var(--accent-ink)' : 'var(--on-mint)',
                  minWidth: 96,
                }}
              >
                {copied ? <Check size={15} strokeWidth={2} /> : <Copy size={15} strokeWidth={2} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <div className="divider" />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
              <span className="muted">Bank</span>
              <span style={{ fontWeight: 500 }}>Wema Bank</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
              <span className="muted">Name</span>
              <span style={{ fontWeight: 500 }}>HyBills / Tolu Adebayo</span>
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '12px 14px',
              borderRadius: 16,
              border: '1px dashed var(--line-strong)',
            }}
          >
            <span style={{ width: 44, flex: 'none' }}>
              <Mark mode={arrived ? 'success' : 'loading'} width={44} />
            </span>
            <span
              key={String(arrived)}
              className="rise-sm"
              style={{ fontSize: 14, color: arrived ? 'var(--accent-ink)' : 'var(--ink-2)' }}
            >
              {arrived
                ? `${formatNaira(5_000_000)} arrived from GTBank · Tolu Adebayo`
                : 'Waiting for your transfer. You can leave this screen.'}
            </span>
          </div>
        </div>
      )}
      {tab === 'card' && (
        <div
          key="c"
          className="rise-sm"
          style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <div className="field">
            <label>Amount</label>
            <input className="input mono" inputMode="numeric" defaultValue="₦10,000" />
          </div>
          <div className="field">
            <label>Card number</label>
            <input className="input mono" inputMode="numeric" placeholder="0000 0000 0000 0000" />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <div className="field" style={{ flex: 1 }}>
              <label>Expiry</label>
              <input className="input mono" placeholder="MM/YY" />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label>CVV</label>
              <input className="input mono" placeholder="123" />
            </div>
          </div>
          <p className="faint" style={{ fontSize: 12, margin: 0 }}>
            1.4% card fee, capped at ₦2,000. Bank transfer is free.
          </p>
          <Button block onClick={() => setSoon('card')}>
            Add ₦10,000.00
          </Button>
        </div>
      )}
      {tab === 'ussd' && (
        <div
          key="u"
          className="rise-sm"
          style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <div className="label">Your bank</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {Object.keys(USSD).map((b) => (
              <button key={b} className="chip" aria-pressed={bank === b} onClick={() => setBank(b)}>
                {b}
              </button>
            ))}
          </div>
          <div className="card" style={{ textAlign: 'center' }}>
            <span className="label">Dial</span>
            <div className="mono" style={{ fontSize: 24, fontWeight: 600, marginTop: 6 }}>
              {USSD[bank]}
            </div>
          </div>
          <Button block onClick={() => setSoon('ussd')}>
            I’ve dialled the code
          </Button>
        </div>
      )}
      <SoonSheet
        feature={soon === 'card' ? 'Card top-up' : 'USSD top-up'}
        blurb={
          soon === 'card'
            ? 'Fund your wallet with any Naira debit card, with your card saved for next time.'
            : 'Fund your wallet from any bank with a USSD code, no data needed.'
        }
        open={!!soon}
        onClose={() => setSoon(null)}
      />
    </Screen>
  );
}
