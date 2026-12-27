import { OrbitBg } from '../../design/OrbitBg';
import { useMemo, useRef, useState } from 'react';
import { Mark } from '../../design/Mark';
import {
  Bell,
  Plus,
  Phone,
  Wifi,
  Bolt,
  Bank,
  More,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
} from '../../design/icons';
import { Odometer } from '../../ui/Odometer';
import { Button } from '../../ui/Button';
import { ListRow } from '../../ui/ListRow';
import { useDemo } from '../../demo/store';
import { useNav } from '../../nav/Navigator';
import { formatNaira } from '../../lib/money';
import { greeting, when, dayMonth } from '../../lib/format';
import { TxnIcon } from '../../lib/txnIcon';
import { usePull } from '../../lib/usePull';
import { Notifications } from './Notifications';
import { useLaunch } from '../../shell/launch';
import '../../ui/ui.css';
import '../../ui/anim.css';

const QUICK = [
  { label: 'Airtime', I: Phone, go: { name: 'bill', params: { service: 'airtime' } } },
  { label: 'Data', I: Wifi, go: { name: 'service', params: { key: 'data' } } },
  { label: 'Power', I: Bolt, go: { name: 'bill', params: { service: 'electricity' } } },
  { label: 'Withdraw', I: Bank, go: { name: 'withdraw' } },
  { label: 'More', I: More, go: null },
];

export function Home() {
  const nav = useNav();
  const { justLaunched } = useLaunch();
  const balance = useDemo((s) => s.balance);
  const txns = useDemo((s) => s.txns);
  const notifs = useDemo((s) => s.notifs);
  const [shown, setShown] = useState(true);
  const [sheet, setSheet] = useState(false);
  const [busy, setBusy] = useState<'idle' | 'busy' | 'fresh'>('idle');
  const freshIds = useRef<Set<string>>(new Set());
  const seenTop = useRef(txns[0]?.id);

  const todayIn = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return txns
      .filter((t) => t.at >= d.getTime() && t.amount > 0 && t.status === 'success')
      .reduce((a, t) => a + t.amount, 0);
  }, [txns]);
  const trip = useMemo(
    () =>
      txns.find(
        (t) =>
          t.kind === 'flight' &&
          t.status === 'success' &&
          Number(t.detail.Date) >= Date.now() - 86_400_000,
      ),
    [txns],
  );
  const unread = notifs.filter((n) => !n.read).length;

  if (txns[0] && txns[0].id !== seenTop.current) {
    freshIds.current.add(txns[0].id);
    seenTop.current = txns[0].id;
  }

  const refresh = () => new Promise<void>((r) => setTimeout(r, 1500));
  const pull = usePull(refresh);
  const tapBalance = () => {
    if (busy === 'busy') return;
    setBusy('busy');
    setTimeout(() => {
      setBusy('fresh');
      setTimeout(() => setBusy('idle'), 2600);
    }, 1500);
  };
  const rise = (i: number) =>
    justLaunched ? { className: 'rise', style: { animationDelay: 120 + i * 60 + 'ms' } } : {};

  return (
    <div ref={pull.ref} className="scroll" style={{ paddingTop: 'max(16px, var(--safe-top))' }}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 'max(16px, var(--safe-top))',
          height: 0,
          display: 'flex',
          justifyContent: 'center',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      >
        <div
          style={{
            marginTop: Math.max(0, pull.pull - 64) / 2 + 52,
            opacity: pull.phase === 'idle' ? 0 : Math.min(1, pull.pull / 40),
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
          }}
        >
          <Mark
            mode={
              pull.phase === 'loading' ? 'loading' : pull.phase === 'success' ? 'success' : 'manual'
            }
            progress={pull.progress}
            width={64}
          />
          <span style={{ fontSize: 12, color: 'var(--ink-3)' }}>
            {pull.phase === 'loading'
              ? 'Updating'
              : pull.phase === 'success'
                ? 'Up to date'
                : pull.progress >= 1
                  ? 'Release to refresh'
                  : ''}
          </span>
        </div>
      </div>
      <div
        style={{
          padding: '0 20px 28px',
          transform: `translateY(${pull.pull}px)`,
          position: 'relative',
          zIndex: 1,
          background: 'var(--bg)',
        }}
      >
        <OrbitBg height={360} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 44 }}>
          <span
            data-launch-slot
            style={{
              width: 46,
              display: 'flex',
              opacity: justLaunched ? 0 : 1,
              animation: justLaunched ? 'fadeIn .01s linear 750ms both' : undefined,
            }}
          >
            <Mark mode="static" width={46} />
          </span>
          <span
            style={{
              flex: 1,
              fontSize: 16,
              fontWeight: 600,
              display: 'flex',
              alignItems: 'baseline',
              gap: 8,
            }}
          >
            {greeting()}, Tolu
          </span>
          <span
            style={{
              fontSize: 11,
              color: 'var(--ink-3)',
              fontWeight: 500,
              letterSpacing: 0.2,
              marginRight: 2,
            }}
          >
            Preview
          </span>
          <button
            className="icon-btn"
            aria-label={`Notifications${unread ? `, ${unread} new` : ''}`}
            onClick={() => setSheet(true)}
          >
            <Bell size={20} />
            {unread > 0 && (
              <span
                key={unread}
                style={{
                  position: 'absolute',
                  top: 11,
                  right: 12,
                  width: 7,
                  height: 7,
                  borderRadius: 4,
                  background: 'var(--mint)',
                  boxShadow: '0 0 0 2px var(--raised)',
                  animation: 'fill .3s var(--ease-over)',
                }}
              />
            )}
          </button>
        </div>

        <div {...rise(0)}>
          <div style={{ display: 'flex', flexDirection: 'column', marginTop: 26 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="label">Wallet balance</span>
              <button
                onClick={() => setShown(!shown)}
                aria-label={shown ? 'Hide balance' : 'Show balance'}
                style={{
                  width: 44,
                  height: 32,
                  marginRight: -12,
                  border: 0,
                  background: 'transparent',
                  color: 'var(--ink-2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                {shown ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>
            </div>
            <button
              onClick={tapBalance}
              aria-label="Refresh balance"
              style={{
                border: 0,
                background: 'transparent',
                padding: 0,
                textAlign: 'left',
                cursor: 'pointer',
                fontWeight: 600,
                letterSpacing: -1.2,
                position: 'relative',
                alignSelf: 'flex-start',
              }}
            >
              <Odometer kobo={balance} size={40} hidden={!shown} />
            </button>
            <div
              style={{
                height: 28,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 13,
                color: 'var(--ink-2)',
              }}
            >
              {busy === 'busy' ? (
                <>
                  <Mark mode="loading" width={34} />
                  <span>Updating balance</span>
                </>
              ) : busy === 'fresh' ? (
                <span className="rise-sm" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Check size={14} style={{ color: 'var(--accent-ink)' }} strokeWidth={2} />
                  <span>Updated just now</span>
                </span>
              ) : todayIn > 0 ? (
                <>
                  <ArrowUp size={14} style={{ color: 'var(--accent-ink)' }} strokeWidth={2} />
                  <span>
                    <span style={{ color: 'var(--ink)' }}>{formatNaira(todayIn)}</span> added today
                  </span>
                </>
              ) : (
                <span>Spend across bills, travel and the store from one wallet</span>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
            <Button style={{ flex: 1, height: 48 }} onClick={() => nav.push({ name: 'transfer' })}>
              <ArrowUp size={18} strokeWidth={2} />
              Transfer
            </Button>
            <Button
              variant="secondary"
              style={{ flex: 1, height: 48 }}
              onClick={() => nav.push({ name: 'add-money' })}
            >
              <Plus size={18} strokeWidth={2} />
              Add money
            </Button>
          </div>
        </div>

        <div
          {...rise(1)}
          style={{
            ...(rise(1).style ?? {}),
            display: 'grid',
            gridTemplateColumns: 'repeat(5, minmax(0,1fr))',
            gap: 6,
            marginTop: 28,
          }}
        >
          {QUICK.map((q) => (
            <button
              key={q.label}
              className="quick"
              onClick={(e) => {
                if (!q.go) return nav.tab('pay');
                const r = (
                  e.currentTarget.firstElementChild as HTMLElement
                ).getBoundingClientRect();
                nav.push(q.go, { from: r });
              }}
            >
              <span className="quick-tile">
                <q.I size={22} />
              </span>
              {q.label}
            </button>
          ))}
        </div>

        {trip && (
          <div {...rise(2)}>
            <button
              className="card trip-card"
              onClick={() => nav.push({ name: 'trip', params: { txnId: trip.id } })}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                <span className="muted">
                  {dayMonth(Number(trip.detail.Date))} · {trip.detail.Airline} {trip.detail.Flight}
                </span>
                <span className="mint" style={{ fontWeight: 600 }}>
                  On time
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 24, fontWeight: 600, letterSpacing: -0.5 }}>
                    {trip.detail.From}
                  </span>
                  <span className="muted" style={{ fontSize: 13 }}>
                    {trip.detail.Departs}
                  </span>
                </div>
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 2,
                  }}
                >
                  <svg
                    width="100%"
                    height="34"
                    viewBox="0 0 150 34"
                    preserveAspectRatio="none"
                    aria-hidden
                  >
                    <path
                      d="M4 30 Q75 -6 146 30"
                      fill="none"
                      stroke="var(--line-strong)"
                      strokeWidth="1.4"
                      strokeDasharray="3 4"
                    />
                    <circle cx="4" cy="30" r="3" fill="var(--accent-ink)" />
                    <circle
                      cx="146"
                      cy="30"
                      r="3"
                      fill="none"
                      stroke="var(--accent-ink)"
                      strokeWidth="1.4"
                    />
                  </svg>
                  <span style={{ fontSize: 11, color: 'var(--ink-3)' }}>
                    {trip.detail.Duration} · Direct
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                  <span style={{ fontSize: 24, fontWeight: 600, letterSpacing: -0.5 }}>
                    {trip.detail.To}
                  </span>
                  <span className="muted" style={{ fontSize: 13 }}>
                    {trip.detail.Arrives}
                  </span>
                </div>
              </div>
              <div className="divider" />
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 13,
                }}
              >
                <span className="muted">
                  Check-in opens{' '}
                  {new Date(Number(trip.detail.Date) - 86_400_000).toDateString() ===
                  new Date().toDateString()
                    ? 'today'
                    : 'tomorrow'}
                  , {trip.detail.Departs}
                </span>
                <span className="mint" style={{ fontWeight: 600 }}>
                  Trip details
                </span>
              </div>
            </button>
          </div>
        )}

        <div {...rise(3)}>
          <div className="section-h">
            <h2>Recent activity</h2>
            <button onClick={() => nav.push({ name: 'activity' })}>See all</button>
          </div>
          {txns.slice(0, 4).map((t) => (
            <div
              key={t.id}
              className={freshIds.current.has(t.id) ? 'wash' : ''}
              style={{ borderRadius: 12 }}
            >
              <ListRow
                icon={<TxnIcon txn={t} />}
                title={t.title}
                sub={`${when(t.at)} · ${t.meta}`}
                end={
                  <>
                    <span style={{ color: t.amount > 0 ? 'var(--accent-ink)' : undefined }}>
                      {t.amount > 0 ? '+' : '−'}
                      {formatNaira(Math.abs(t.amount))}
                    </span>
                    {t.status !== 'success' && (
                      <span style={{ fontSize: 12, color: 'var(--amber-ink)' }}>
                        {t.status === 'pending' ? 'Pending' : 'Failed'}
                      </span>
                    )}
                  </>
                }
                onClick={() => nav.push({ name: 'receipt', params: { txnId: t.id } })}
              />
            </div>
          ))}
        </div>
      </div>
      <Notifications open={sheet} onClose={() => setSheet(false)} />
    </div>
  );
}
