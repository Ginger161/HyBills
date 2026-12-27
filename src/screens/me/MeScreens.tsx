import { useEffect, useRef, useState } from 'react';
import { Screen, KV } from '../common';
import { Switch } from '../../ui/Switch';
import { ListRow } from '../../ui/ListRow';
import { Button } from '../../ui/Button';
import { SoonSheet } from '../../ui/Soon';
import { Mark } from '../../design/Mark';
import { Phone, Lock, Fingerprint } from '../../design/icons';

function usePref(key: string, init: boolean): [boolean, (v: boolean) => void] {
  const k = 'hb-pref-' + key;
  const [v, setV] = useState(() => {
    const s = localStorage.getItem(k);
    return s == null ? init : s === '1';
  });
  return [
    v,
    (n: boolean) => {
      setV(n);
      localStorage.setItem(k, n ? '1' : '0');
    },
  ];
}

export function Profile() {
  const [saved, setSaved] = useState(false);
  return (
    <Screen
      title="Profile"
      footer={
        <Button
          block
          onClick={() => {
            setSaved(true);
            setTimeout(() => setSaved(false), 1600);
          }}
        >
          {saved ? 'Saved' : 'Save changes'}
        </Button>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 4 }}>
        <div className="field">
          <label>Full name</label>
          <input aria-label="Full name" className="input" defaultValue="Tolu Adebayo" />
        </div>
        <div className="field">
          <label>Phone</label>
          <input
            aria-label="Phone"
            className="input mono"
            defaultValue="0803 412 7781"
            disabled
            style={{ opacity: 0.6 }}
          />
        </div>
        <div className="field">
          <label>Email</label>
          <input aria-label="Email" className="input" defaultValue="tolu.adebayo@mail.ng" />
        </div>
        <div className="field">
          <label>Home address</label>
          <input
            aria-label="Home address"
            className="input"
            defaultValue="12 Allen Avenue, Ikeja, Lagos"
          />
        </div>
        <p className="faint" style={{ fontSize: 12, margin: 0 }}>
          Your phone number is your login. Changing it needs a call with support.
        </p>
      </div>
    </Screen>
  );
}

export function Security() {
  const [bio, setBio] = usePref('bio', true);
  const [hide, setHide] = usePref('hide-balance', false);
  const [soon, setSoon] = useState(false);
  const [ipad, setIpad] = useState(true);
  return (
    <Screen title="Security">
      <ListRow
        icon={<Lock size={18} />}
        title="Change PIN"
        sub="Last changed 2 Nov"
        chevron
        onClick={() => setSoon(true)}
      />
      <ListRow
        icon={<Fingerprint size={18} />}
        title="Pay with fingerprint"
        sub="Use it instead of your PIN"
        end={<Switch on={bio} onChange={setBio} label="Pay with fingerprint" />}
      />
      <ListRow
        icon={<Lock size={18} />}
        title="Hide balance on open"
        sub="Tap the eye to show it"
        end={<Switch on={hide} onChange={setHide} label="Hide balance on open" />}
      />
      <div className="section-h">
        <h2>Signed-in devices</h2>
      </div>
      <ListRow
        icon={<Phone size={18} />}
        title="This phone"
        sub="Lagos · active now"
        end={
          <span className="mint" style={{ fontSize: 12 }}>
            Current
          </span>
        }
      />
      {ipad && (
        <ListRow
          icon={<Phone size={18} />}
          title="iPad"
          sub="Lagos · 3 days ago"
          end={
            <button
              className="btn btn-ghost"
              style={{ height: 32, fontSize: 13, color: 'var(--amber-ink)' }}
              onClick={() => setIpad(false)}
            >
              Sign out
            </button>
          }
        />
      )}
      <SoonSheet
        feature="PIN change"
        blurb="Change your PIN with a code sent to your phone, without calling support."
        open={soon}
        onClose={() => setSoon(false)}
      />
    </Screen>
  );
}

export function NotifSettings() {
  const rows: [string, string, string, boolean][] = [
    ['money', 'Money in and out', 'Every credit and debit', true],
    ['bills', 'Bill reminders', 'Before a subscription renews', true],
    ['travel', 'Trip updates', 'Check-in, gate changes, delays', true],
    ['orders', 'Order updates', 'Packed, shipped, delivered', true],
    ['offers', 'Offers', 'Cashback and partner deals, at most weekly', false],
  ];
  return (
    <Screen title="Notifications">
      {rows.map(([k, t, s, d]) => (
        <PrefRow key={k} k={k} t={t} s={s} d={d} />
      ))}
      <p className="faint" style={{ fontSize: 12, marginTop: 14 }}>
        Security alerts and receipts are always on.
      </p>
    </Screen>
  );
}
function PrefRow({ k, t, s, d }: { k: string; t: string; s: string; d: boolean }) {
  const [on, set] = usePref('n-' + k, d);
  return <ListRow title={t} sub={s} end={<Switch on={on} onChange={set} label={t} />} />;
}

type M = { who: 'me' | 'them'; text: string; name?: string };
export function Support() {
  const [msgs, setMsgs] = useState<M[]>([
    {
      who: 'them',
      name: 'HyBills',
      text: 'Hi Tolu. Tell us what happened and we’ll sort it out. Payments and refunds usually take under 5 minutes.',
    },
  ]);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [msgs, typing]);
  const send = (t: string) => {
    if (!t.trim()) return;
    const first = msgs.filter((m) => m.who === 'me').length === 0;
    setMsgs((m) => [...m, { who: 'me', text: t }]);
    setText('');
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [
        ...m,
        first
          ? {
              who: 'them',
              name: 'Ada · HyBills',
              text: 'Thanks, Tolu. I’m Ada and I’ve got this. I can see your recent payments, give me a moment to check.',
            }
          : {
              who: 'them',
              name: 'Ada · HyBills',
              text: 'Done. I’ve noted it on your account. Anything else I can help with?',
            },
      ]);
    }, 1500);
  };
  return (
    <Screen
      title="Support"
      pad={false}
      footer={
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(text);
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
        >
          <div
            style={{
              display: 'flex',
              gap: 8,
              overflowX: 'auto',
              margin: '0 -20px',
              padding: '0 20px',
            }}
          >
            {['A payment failed', 'Refund status', 'Change my phone number'].map((p) => (
              <button type="button" key={p} className="chip" onClick={() => send(p)}>
                {p}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="input"
              placeholder="Write a message"
              value={text}
              onChange={(e) => setText(e.target.value)}
              aria-label="Message"
            />
            <button
              className="btn btn-primary"
              style={{ width: 52, padding: 0, flex: 'none' }}
              aria-label="Send"
              disabled={!text.trim()}
            >
              ↑
            </button>
          </div>
        </form>
      }
    >
      <div style={{ padding: '8px 20px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {msgs.map((m, i) => (
          <div
            key={i}
            className="rise-sm"
            style={{
              alignSelf: m.who === 'me' ? 'flex-end' : 'flex-start',
              maxWidth: '82%',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            {m.name && (
              <span className="faint" style={{ fontSize: 11, marginLeft: 4 }}>
                {m.name}
              </span>
            )}
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 18,
                borderBottomRightRadius: m.who === 'me' ? 6 : 18,
                borderBottomLeftRadius: m.who === 'them' ? 6 : 18,
                background: m.who === 'me' ? 'var(--mint)' : 'var(--raised)',
                color: m.who === 'me' ? 'var(--on-mint)' : 'var(--ink)',
                border: m.who === 'them' ? '1px solid var(--line)' : 0,
                fontSize: 15,
                lineHeight: 1.45,
              }}
            >
              {m.text}
            </div>
          </div>
        ))}
        {typing && (
          <div style={{ alignSelf: 'flex-start', width: 54 }}>
            <Mark mode="loading" width={54} />
          </div>
        )}
        <div ref={end} />
      </div>
    </Screen>
  );
}

export function Legal() {
  return (
    <Screen title="Terms and privacy">
      <KV k="Terms of use" v="Updated 1 Dec 2026" />
      <KV k="Privacy policy" v="Updated 1 Dec 2026" />
      <KV k="Licences" v="Open-source notices" />
      <p className="muted" style={{ fontSize: 14, lineHeight: 1.6, marginTop: 18 }}>
        HyBills keeps your money in a wallet held with a licensed partner bank. We never sell your
        data, and we only share what a provider needs to complete a payment you asked for.
      </p>
    </Screen>
  );
}
