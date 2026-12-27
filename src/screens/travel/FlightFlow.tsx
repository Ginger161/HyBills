import { useMemo, useState } from 'react';
import { Screen, KV } from '../common';
import { Button } from '../../ui/Button';
import { SlideToPay } from '../../ui/SlideToPay';
import { PinPad } from '../../ui/PinPad';
import { SoonSheet } from '../../ui/Soon';
import { Mark } from '../../design/Mark';
import { Swap, Plane } from '../../design/icons';
import { ReceiptView } from '../ReceiptView';
import { RouteArc } from './RouteArc';
import { bookingPhase } from './booking';
import { AIRPORTS, searchFlights, type Flight } from './flights';
import { useDemo } from '../../demo/store';
import { useNav } from '../../nav/Navigator';
import { formatNaira } from '../../lib/money';
import { dayMonth } from '../../lib/format';
import type { Txn } from '../../demo/types';

type Step =
  | 'search'
  | 'results'
  | 'passenger'
  | 'seat'
  | 'review'
  | 'pin'
  | 'paying'
  | 'done'
  | 'failed'
  | 'pending';
const DAY = 86_400_000;
const ROWS = 22,
  COLS = ['A', 'B', 'C', 'D', 'E', 'F'];
const taken = (r: number, c: string) => (r * 7 + c.charCodeAt(0) * 3) % 5 < 2;

export function FlightFlow() {
  const nav = useNav();
  const balance = useDemo((s) => s.balance);
  const fee = useDemo((s) => s.fees.flight);
  const pay = useDemo((s) => s.pay);
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }, []);
  const [step, setStep] = useState<Step>('search');
  const [from, setFrom] = useState('LOS');
  const [to, setTo] = useState('ABV');
  const [date, setDate] = useState(today + 4 * DAY);
  const [pax, setPax] = useState(1);
  const [flight, setFlight] = useState<Flight>();
  const [seat, setSeat] = useState('14C');
  const [txn, setTxn] = useState<Txn>();
  const [landed, setLanded] = useState(false);
  const [soon, setSoon] = useState(false);
  const res = useMemo(() => searchFlights(from, to, date), [from, to, date]);
  const A = AIRPORTS.find((a) => a.code === from)!,
    B = AIRPORTS.find((a) => a.code === to)!;
  const total = flight ? flight.price * pax + fee : 0;
  const order: Step[] = ['search', 'results', 'passenger', 'seat', 'review', 'pin'];
  const back = () => {
    const i = order.indexOf(step);
    if (i <= 0 || step === 'done' || step === 'failed' || step === 'pending') nav.back();
    else setStep(order[i - 1]);
  };

  const submit = async () => {
    if (!flight) return;
    setStep('paying');
    try {
      const t = await pay({
        kind: 'flight',
        title: `${flight.airline} ${flight.code}`,
        meta: `${A.city} → ${B.city}`,
        amount: flight.price * pax,
        feeKey: 'flight',
        icon: 'plane',
        detail: {
          Booking: Math.random().toString(36).slice(2, 8).toUpperCase(),
          From: A.code,
          To: B.code,
          FromCity: A.city,
          ToCity: B.city,
          Departs: flight.dep,
          Arrives: flight.arr,
          Date: String(date),
          Seat: seat,
          Flight: flight.code,
          Airline: flight.airline,
          Duration: flight.dur,
          Passenger: 'Tolu Adebayo',
          Gate: 'B' + (2 + (seat.charCodeAt(seat.length - 1) % 6)),
        },
      });
      setTxn(t);
      setStep(bookingPhase(t.status));
    } catch {
      setStep('review');
    }
  };

  const title: Record<Step, string> = {
    search: 'Flights',
    results: `${from} → ${to}`,
    passenger: 'Passenger',
    seat: 'Choose a seat',
    review: 'Review',
    pin: '',
    paying: '',
    done: 'Booked',
    failed: 'Flights',
    pending: 'Flights',
  };
  const footer =
    step === 'search' ? (
      <Button
        block
        disabled={from === to}
        onClick={() => (res.international ? setSoon(true) : setStep('results'))}
      >
        Search flights
      </Button>
    ) : step === 'passenger' ? (
      <Button block onClick={() => setStep('seat')}>
        Continue
      </Button>
    ) : step === 'seat' ? (
      <Button block onClick={() => setStep('review')}>
        Continue with seat {seat}
      </Button>
    ) : step === 'review' ? (
      total <= balance ? (
        <SlideToPay
          enabled
          label={`Slide to pay ${formatNaira(total, { kobo: false })}`}
          onComplete={() => setStep('pin')}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span className="amber" style={{ fontSize: 13, textAlign: 'center' }}>
            You need {formatNaira(total - balance)} more for this booking
          </span>
          <Button block onClick={() => nav.push({ name: 'add-money' })}>
            Add money to continue
          </Button>
        </div>
      )
    ) : step === 'pending' ? (
      <Button
        block
        variant="secondary"
        onClick={() => nav.replace({ name: 'trip', params: { txnId: txn!.id } })}
      >
        View booking
      </Button>
    ) : step === 'done' ? (
      <Button block onClick={() => nav.replace({ name: 'trip', params: { txnId: txn!.id } })}>
        View trip
      </Button>
    ) : step === 'failed' ? (
      <Button block onClick={() => setStep('review')}>
        Try again
      </Button>
    ) : undefined;

  return (
    <Screen
      title={title[step]}
      onBack={back}
      close={step === 'done' || step === 'failed' || step === 'pending'}
      footer={footer}
    >
      <div key={step} style={{ animation: 'stepIn .34s cubic-bezier(.2,.8,.2,1) both' }}>
        {step === 'search' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 4 }}>
            <div className="card" style={{ padding: 0, position: 'relative' }}>
              {[
                ['From', from, setFrom],
                ['To', to, setTo],
              ].map(([l, v, set], i) => (
                <label
                  key={l as string}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                    padding: '12px 16px',
                    borderTop: i ? '1px solid var(--line)' : 0,
                  }}
                >
                  <span className="label" style={{ fontSize: 12 }}>
                    {l as string}
                  </span>
                  <select
                    value={v as string}
                    onChange={(e) => (set as (s: string) => void)(e.target.value)}
                    style={{
                      background: 'transparent',
                      border: 0,
                      color: 'var(--ink)',
                      fontSize: 17,
                      fontWeight: 600,
                      padding: 0,
                      appearance: 'none',
                      outline: 'none',
                    }}
                  >
                    {AIRPORTS.map((a) => (
                      <option key={a.code} value={a.code} style={{ background: 'var(--raised)' }}>
                        {a.city} ({a.code}){a.intl ? ' · international' : ''}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <button
                className="icon-btn"
                aria-label="Swap"
                onClick={() => {
                  setFrom(to);
                  setTo(from);
                }}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'var(--raised-2)',
                  borderRadius: 22,
                }}
              >
                <Swap size={18} />
              </button>
            </div>
            <div>
              <div className="label" style={{ marginBottom: 6 }}>
                Date
              </div>
              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  overflowX: 'auto',
                  margin: '0 -20px',
                  padding: '0 20px',
                }}
              >
                {Array.from({ length: 10 }, (_, i) => today + (i + 1) * DAY).map((d) => (
                  <button
                    key={d}
                    className="chip"
                    aria-pressed={d === date}
                    onClick={() => setDate(d)}
                    style={{
                      height: 52,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      borderRadius: 14,
                      minWidth: 58,
                    }}
                  >
                    <span style={{ fontSize: 11, color: 'inherit' }}>
                      {new Date(d).toLocaleDateString('en-GB', { weekday: 'short' })}
                    </span>
                    <span style={{ fontSize: 15, fontWeight: 600 }}>{new Date(d).getDate()}</span>
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>Passengers</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <button
                  className="icon-btn"
                  aria-label="Fewer passengers"
                  onClick={() => setPax(Math.max(1, pax - 1))}
                >
                  −
                </button>
                <span
                  className="mono"
                  style={{ fontWeight: 600, minWidth: 12, textAlign: 'center' }}
                >
                  {pax}
                </span>
                <button
                  className="icon-btn"
                  aria-label="More passengers"
                  onClick={() => setPax(Math.min(6, pax + 1))}
                >
                  +
                </button>
              </span>
            </div>
            {res.international && (
              <p className="amber" style={{ fontSize: 13, margin: 0 }}>
                International flights are launching soon. Domestic routes are open now.
              </p>
            )}
          </div>
        )}
        {step === 'results' && (
          <div>
            <p className="muted" style={{ fontSize: 13, margin: '0 0 10px' }}>
              {dayMonth(date)} · {pax} passenger{pax > 1 ? 's' : ''} · cheapest first
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {res.flights.map((f, i) => (
                <button
                  key={f.id}
                  className="card rise-sm"
                  onClick={() => {
                    setFlight(f);
                    setStep('passenger');
                  }}
                  style={{
                    animationDelay: i * 40 + 'ms',
                    textAlign: 'left',
                    cursor: 'pointer',
                    color: 'var(--ink)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                    <span className="muted">
                      {f.airline} · {f.code}
                    </span>
                    {f.seatsLeft < 6 ? (
                      <span className="amber">{f.seatsLeft} seats left</span>
                    ) : (
                      <span className="faint">{f.cabin}</span>
                    )}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: 20, fontWeight: 600 }}>{f.dep}</span>
                    <span
                      style={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        color: 'var(--ink-3)',
                        fontSize: 11,
                      }}
                    >
                      <span style={{ flex: 1, height: 1, background: 'var(--line-strong)' }} />
                      {f.dur}
                      <span style={{ flex: 1, height: 1, background: 'var(--line-strong)' }} />
                    </span>
                    <span style={{ fontSize: 20, fontWeight: 600 }}>{f.arr}</span>
                    <span
                      style={{ fontSize: 16, fontWeight: 600, minWidth: 92, textAlign: 'right' }}
                    >
                      {formatNaira(f.price, { kobo: false })}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
        {step === 'passenger' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="field">
              <label>Full name, as on your ID</label>
              <input
                aria-label="Full name, as on your ID"
                className="input"
                defaultValue="Tolu Adebayo"
              />
            </div>
            <div className="field">
              <label>Email for your e-ticket</label>
              <input
                aria-label="Email for your e-ticket"
                className="input"
                defaultValue="tolu.adebayo@mail.ng"
              />
            </div>
            <div className="field">
              <label>Phone</label>
              <input aria-label="Phone" className="input mono" defaultValue="0803 412 7781" />
            </div>
            <p className="faint" style={{ fontSize: 12, margin: 0 }}>
              Saved from your profile. Changes apply to this booking only.
            </p>
          </div>
        )}
        {step === 'seat' && (
          <div>
            <div
              style={{ display: 'flex', gap: 16, fontSize: 12, marginBottom: 12 }}
              className="muted"
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span
                  style={{ width: 14, height: 14, borderRadius: 4, background: 'var(--raised-2)' }}
                />
                Free
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: 4,
                    background: 'var(--line)',
                    opacity: 0.5,
                  }}
                />
                Taken
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span
                  style={{ width: 14, height: 14, borderRadius: 4, background: 'var(--mint)' }}
                />
                Yours
              </span>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr) 24px repeat(3, 1fr)',
                gap: 6,
                maxWidth: 300,
                margin: '0 auto',
              }}
            >
              {Array.from({ length: ROWS }, (_, r) => r + 1).flatMap((r) => [
                ...COLS.slice(0, 3).map((c) => (
                  <SeatBtn
                    key={r + c}
                    id={`${r}${c}`}
                    busy={taken(r, c)}
                    mine={seat === `${r}${c}`}
                    pick={setSeat}
                  />
                )),
                <span
                  key={'n' + r}
                  style={{
                    fontSize: 11,
                    color: 'var(--ink-3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {r}
                </span>,
                ...COLS.slice(3).map((c) => (
                  <SeatBtn
                    key={r + c}
                    id={`${r}${c}`}
                    busy={taken(r, c)}
                    mine={seat === `${r}${c}`}
                    pick={setSeat}
                  />
                )),
              ])}
            </div>
          </div>
        )}
        {step === 'review' && flight && (
          <div>
            <div
              className="card"
              style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}
            >
              <span className="row-icon">
                <Plane size={18} />
              </span>
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span style={{ fontWeight: 600 }}>
                  {A.city} → {B.city}
                </span>
                <span className="muted" style={{ fontSize: 13 }}>
                  {dayMonth(date)} · {flight.dep} – {flight.arr} · {flight.airline}
                </span>
              </span>
            </div>
            <KV k="Passenger" v="Tolu Adebayo" />
            <KV k="Seat" v={seat} />
            <KV k={`Fare × ${pax}`} v={formatNaira(flight.price * pax)} />
            <KV k="Booking fee" v={formatNaira(fee)} />
            <KV k="Total" v={formatNaira(total)} />
            <KV k="Paid from" v={`Wallet · ${formatNaira(balance)}`} />
          </div>
        )}
        {step === 'pin' && (
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: 520, paddingTop: 24 }}>
            <PinPad
              title="Confirm with your PIN"
              sub={`${formatNaira(total)} to ${flight?.airline}`}
              check={(p) => p !== '0000'}
              onComplete={submit}
            />
          </div>
        )}
        {step === 'paying' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
              paddingTop: 120,
            }}
          >
            <Mark mode="loading" width={190} />
            <span className="muted">Confirming with {flight?.airline}</span>
          </div>
        )}
        {step === 'done' && txn && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <span className="mint" style={{ fontSize: 14, marginTop: 4 }}>
              You’re booked
            </span>
            <RouteArc
              from={A.code}
              to={B.code}
              fromCity={A.city}
              toCity={B.city}
              onLanded={() => setLanded(true)}
            />
            {landed && (
              <div
                style={{ width: '100%', display: 'flex', flexDirection: 'column', marginTop: 4 }}
              >
                {[
                  ['Flight', `${txn.detail.Airline} ${txn.detail.Flight}`],
                  ['Date', dayMonth(date)],
                  ['Departs', `${txn.detail.Departs} · ${A.name}`],
                  ['Seat', seat],
                  ['Booking reference', txn.detail.Booking],
                ].map(([k, v], i) => (
                  <div key={k} className="rise" style={{ animationDelay: i * 60 + 'ms' }}>
                    <KV k={k} v={v} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {step === 'pending' && txn && (
          <ReceiptView
            txn={txn}
            phase="waiting"
            title={txn.title}
            amount={-txn.amount}
            sub={txn.meta}
            statusText={`Waiting for ${flight?.airline} to confirm your seat`}
          />
        )}
        {step === 'failed' && txn && (
          <ReceiptView
            txn={txn}
            phase="failed"
            title={txn.title}
            amount={-txn.amount}
            sub={txn.meta}
          />
        )}
      </div>
      <SoonSheet
        feature="International flights"
        blurb="Fly to Accra, London, Dubai and 40 more cities, paid in naira from your wallet."
        when="in Q2"
        open={soon}
        onClose={() => setSoon(false)}
      />
    </Screen>
  );
}

function SeatBtn({
  id,
  busy,
  mine,
  pick,
}: {
  id: string;
  busy: boolean;
  mine: boolean;
  pick: (s: string) => void;
}) {
  return (
    <button
      aria-label={`Seat ${id}${busy ? ', taken' : ''}`}
      disabled={busy}
      onClick={() => pick(id)}
      style={{
        height: 34,
        borderRadius: 8,
        border: 0,
        background: mine ? 'var(--mint)' : busy ? 'var(--line)' : 'var(--raised-2)',
        opacity: busy ? 0.5 : 1,
        color: mine ? 'var(--on-mint)' : 'var(--ink-3)',
        font: '600 10px var(--font)',
        cursor: busy ? 'default' : 'pointer',
        transition: 'background-color .2s, transform .2s var(--ease-over)',
        transform: mine ? 'scale(1.06)' : 'none',
      }}
    >
      {mine ? id : ''}
    </button>
  );
}
