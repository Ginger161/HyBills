import { useEffect, useRef, useState } from 'react';
import { Screen, KV } from '../common';
import { Keypad } from '../../ui/Keypad';
import { SlideToPay } from '../../ui/SlideToPay';
import { PinPad } from '../../ui/PinPad';
import { Button } from '../../ui/Button';
import { ListRow } from '../../ui/ListRow';
import { ReceiptView, type ReceiptPhase } from '../ReceiptView';
import { Odometer } from '../../ui/Odometer';
import { Bolt, Phone, Check, Chat, Share } from '../../design/icons';
import { useDemo } from '../../demo/store';
import { useNav, useRoute } from '../../nav/Navigator';
import { receiptRoll, failedCopy } from './receipt';
import { formatNaira } from '../../lib/money';
import type { Txn } from '../../demo/types';
import '../../ui/anim.css';

type Service = 'electricity' | 'airtime';
type Step = 'pick' | 'details' | 'amount' | 'review' | 'pin' | 'result';

const DISCOS = [
  { id: 'ikeja', name: 'Ikeja Electric', area: 'Lagos mainland' },
  { id: 'eko', name: 'Eko Electric', area: 'Lagos island' },
  { id: 'abuja', name: 'Abuja Electric', area: 'FCT, Niger, Kogi, Nasarawa' },
  { id: 'ibadan', name: 'Ibadan Electric', area: 'Oyo, Ogun, Osun, Kwara' },
  { id: 'phed', name: 'Port Harcourt Electric', area: 'Rivers, Bayelsa, Akwa Ibom, Cross River' },
];
const METERS = [
  {
    label: 'Home · Ikeja',
    no: '4501 2877 309',
    name: 'TOLU ADEBAYO',
    addr: '12 Allen Avenue, Ikeja',
  },
  {
    label: 'Shop · Yaba',
    no: '4502 1190 044',
    name: 'ADEBAYO TOLULOPE',
    addr: '3 Herbert Macaulay Way, Yaba',
  },
  {
    label: 'Mum · Surulere',
    no: '4510 7765 218',
    name: 'FOLAKE ADEBAYO',
    addr: '45 Adeniran Ogunsanya St, Surulere',
  },
];
const NETWORKS: { name: string; prefixes: string[] }[] = [
  {
    name: 'MTN',
    prefixes: [
      '0803',
      '0806',
      '0703',
      '0706',
      '0813',
      '0816',
      '0810',
      '0814',
      '0903',
      '0906',
      '0913',
      '0916',
    ],
  },
  {
    name: 'Airtel',
    prefixes: ['0802', '0808', '0708', '0812', '0701', '0902', '0901', '0904', '0907', '0912'],
  },
  { name: 'Glo', prefixes: ['0805', '0807', '0705', '0815', '0811', '0905', '0915'] },
  { name: '9mobile', prefixes: ['0809', '0818', '0817', '0909', '0908'] },
];
const detectNet = (num: string) =>
  NETWORKS.find((n) => n.prefixes.includes(num.replace(/\D/g, '').slice(0, 4)))?.name;
const groupPhone = (d: string) =>
  [d.slice(0, 4), d.slice(4, 7), d.slice(7, 11)].filter(Boolean).join(' ');
const token = () =>
  Array.from({ length: 5 }, () => String(Math.floor(1000 + Math.random() * 9000))).join(' ');

export function BillFlow() {
  const nav = useNav();
  const { params } = useRoute<{ service: Service }>();
  const service: Service = params.service === 'airtime' ? 'airtime' : 'electricity';
  const balance = useDemo((s) => s.balance);
  const fee = useDemo((s) => s.fees[service]);
  const pay = useDemo((s) => s.pay);
  const txns = useDemo((s) => s.txns);

  const [step, setStep] = useState<Step>(service === 'electricity' ? 'pick' : 'details');
  const [dir, setDir] = useState(1);
  const [disco, setDisco] = useState(DISCOS[0]);
  const [meterType, setMeterType] = useState<'Prepaid' | 'Postpaid'>('Prepaid');
  const [meter, setMeter] = useState('');
  const [resolved, setResolved] = useState<(typeof METERS)[number] | null>(null);
  const [resolving, setResolving] = useState(false);
  const [phone, setPhone] = useState('08034127781');
  const [amount, setAmount] = useState('');
  const [phase, setPhase] = useState<ReceiptPhase>('waiting');
  const [txn, setTxn] = useState<Txn | undefined>();
  const [err, setErr] = useState('');
  const startBal = useRef(balance);

  const go = (s: Step, d = 1) => {
    setDir(d);
    setStep(s);
  };
  const order: Step[] =
    service === 'electricity'
      ? ['pick', 'details', 'amount', 'review', 'pin', 'result']
      : ['details', 'amount', 'review', 'pin', 'result'];
  const back = () => {
    const i = order.indexOf(step);
    if (i <= 0 || step === 'result') nav.back();
    else go(order[i - 1], -1);
  };

  // meter name lookup
  useEffect(() => {
    const digits = meter.replace(/\D/g, '');
    setResolved(null);
    if (digits.length < 11) {
      setResolving(false);
      return;
    }
    setResolving(true);
    const t = setTimeout(() => {
      const hit = METERS.find((m) => m.no.replace(/\D/g, '') === digits) ?? {
        label: '',
        no: meter,
        name: 'CHIOMA OKAFOR',
        addr: '8 Ogunlana Drive, Surulere',
      };
      setResolved(hit);
      setResolving(false);
    }, 650);
    return () => clearTimeout(t);
  }, [meter]);

  // watch the refund land after a failure
  useEffect(() => {
    if (phase !== 'failed' || !txn) return;
    const refund = txns.find((t) => t.kind === 'refund' && t.ref === txn.ref);
    if (refund) setPhase('refunded');
  }, [txns, phase, txn]);

  const title =
    service === 'electricity' ? disco.name : (detectNet(phone) ?? 'Airtime') + ' Airtime';
  const sub =
    service === 'electricity'
      ? `${meterType} · Meter ${resolved?.no ?? meter}`
      : groupPhone(phone.replace(/\D/g, ''));
  const kobo = Number(amount || 0) * 100;
  const min = service === 'electricity' ? 1000 : 50;

  const submit = async () => {
    go('result');
    setPhase('waiting');
    setErr('');
    startBal.current = useDemo.getState().balance;
    const units = (kobo / 100 / 152.75).toFixed(1);
    const detail: Record<string, string> =
      service === 'electricity'
        ? {
            Meter: resolved?.no ?? meter,
            Name: resolved?.name ?? '',
            Type: meterType,
            Token: meterType === 'Prepaid' ? token() : '',
            Units: units + ' kWh',
          }
        : { Number: groupPhone(phone.replace(/\D/g, '')), Network: detectNet(phone) ?? '' };
    if (!detail.Token) delete detail.Token;
    try {
      const t = await pay({
        kind: 'bill',
        title,
        meta:
          service === 'electricity' ? meterType + ' token' : groupPhone(phone.replace(/\D/g, '')),
        amount: kobo,
        detail,
        feeKey: service,
        icon: service === 'electricity' ? 'bolt' : 'phone',
      });
      setTxn(t);
      setPhase(t.status === 'failed' ? 'failed' : 'done');
      navigator.vibrate?.(t.status === 'failed' ? [30, 40, 30] : 20);
    } catch (e) {
      setErr(
        (e as Error).message === 'INSUFFICIENT'
          ? 'Your balance changed and no longer covers this payment.'
          : 'Another payment is still going through. Try again in a moment.',
      );
      go('review', -1);
    }
  };

  const body = (() => {
    switch (step) {
      case 'pick':
        return (
          <div>
            <p className="muted" style={{ margin: '4px 0 12px', fontSize: 14 }}>
              Choose your electricity company
            </p>
            {DISCOS.map((d) => (
              <ListRow
                key={d.id}
                icon={<Bolt size={18} />}
                title={d.name}
                sub={d.area}
                chevron
                onClick={() => {
                  setDisco(d);
                  go('details');
                }}
              />
            ))}
          </div>
        );
      case 'details':
        return service === 'electricity' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div
              style={{
                display: 'flex',
                padding: 3,
                borderRadius: 12,
                background: 'var(--raised)',
                gap: 2,
              }}
            >
              {(['Prepaid', 'Postpaid'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setMeterType(t)}
                  style={{
                    flex: 1,
                    height: 38,
                    borderRadius: 10,
                    border: 0,
                    background: meterType === t ? 'var(--raised-2)' : 'transparent',
                    color: meterType === t ? 'var(--ink)' : 'var(--ink-3)',
                    font: '600 14px var(--font)',
                    cursor: 'pointer',
                    transition: 'background-color .2s, color .2s',
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="field">
              <label htmlFor="meter">Meter number</label>
              <input
                id="meter"
                className="input mono"
                inputMode="numeric"
                placeholder="11 digits"
                value={meter}
                onChange={(e) => setMeter(e.target.value)}
                autoComplete="off"
              />
              <div
                style={{
                  minHeight: 22,
                  fontSize: 13,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                {resolving && (
                  <>
                    <span className="skel" style={{ width: 120, height: 12 }} />
                  </>
                )}
                {resolved && (
                  <span
                    className="rise-sm"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      color: 'var(--accent-ink)',
                    }}
                  >
                    <Check size={14} strokeWidth={2} />
                    {resolved.name} · {resolved.addr}
                  </span>
                )}
              </div>
            </div>
            <div>
              <div className="label" style={{ marginBottom: 4 }}>
                Saved meters
              </div>
              {METERS.map((m) => (
                <ListRow
                  key={m.no}
                  icon={<Bolt size={18} />}
                  title={m.label}
                  sub={m.no}
                  onClick={() => setMeter(m.no)}
                  end={
                    meter === m.no ? (
                      <Check size={18} style={{ color: 'var(--accent-ink)' }} />
                    ) : undefined
                  }
                />
              ))}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="field">
              <label htmlFor="phone">Phone number</label>
              <input
                id="phone"
                className="input mono"
                inputMode="tel"
                value={groupPhone(phone.replace(/\D/g, ''))}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 11))}
              />
              <div
                style={{
                  minHeight: 22,
                  fontSize: 13,
                  color: detectNet(phone) ? 'var(--accent-ink)' : 'var(--ink-3)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                {detectNet(phone) ? (
                  <>
                    <Check size={14} strokeWidth={2} />
                    {detectNet(phone)} line
                  </>
                ) : phone.length >= 4 ? (
                  'We couldn’t tell the network from this number'
                ) : (
                  ''
                )}
              </div>
            </div>
            <div>
              <div className="label" style={{ marginBottom: 4 }}>
                Recent
              </div>
              {[
                ['My number', '08034127781'],
                ['Mum', '08055512340'],
                ['Kunle', '08123456781'],
              ].map(([n, p]) => (
                <ListRow
                  key={p}
                  icon={<Phone size={18} />}
                  title={n}
                  sub={groupPhone(p) + ' · ' + detectNet(p)}
                  onClick={() => setPhone(p)}
                  end={
                    phone === p ? (
                      <Check size={18} style={{ color: 'var(--accent-ink)' }} />
                    ) : undefined
                  }
                />
              ))}
            </div>
          </div>
        );
      case 'amount':
        return (
          <div>
            <p className="muted" style={{ textAlign: 'center', margin: '0', fontSize: 13 }}>
              {sub}
              {resolved ? ' · ' + resolved.name : ''}
            </p>
            <Keypad
              value={amount}
              onChange={setAmount}
              max={balance - fee}
              note={`Wallet balance ${formatNaira(balance)}`}
              chips={service === 'airtime' ? [500, 1000, 2000] : [5000, 10000, 15000]}
            />
          </div>
        );
      case 'review':
        return (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ textAlign: 'center', margin: '8px 0 20px' }}>
              <div className="muted" style={{ fontSize: 13 }}>
                You’re paying
              </div>
              <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: -1.2, marginTop: 4 }}>
                {formatNaira(kobo + fee)}
              </div>
            </div>
            <KV k="To" v={title} />
            {service === 'electricity' ? (
              <>
                <KV k="Meter" v={resolved?.no ?? meter} />
                <KV k="Name" v={resolved?.name} />
                <KV k="Type" v={meterType} />
              </>
            ) : (
              <>
                <KV k="Number" v={groupPhone(phone)} />
                <KV k="Network" v={detectNet(phone)} />
              </>
            )}
            <KV k="Amount" v={formatNaira(kobo)} />
            <KV k="Fee" v={fee ? formatNaira(fee) : 'Free'} />
            <KV k="Paid from" v={`Wallet · ${formatNaira(balance)}`} />
            {err && (
              <p className="amber" style={{ fontSize: 13, marginTop: 14 }}>
                {err}
              </p>
            )}
          </div>
        );
      case 'pin':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: 520, paddingTop: 24 }}>
            <PinPad
              title="Confirm with your PIN"
              sub={`${formatNaira(kobo + fee)} to ${title}`}
              check={(p) => p !== '0000'}
              onComplete={submit}
            />
          </div>
        );
      case 'result':
        return (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <ReceiptView
              txn={phase === 'waiting' ? undefined : txn}
              phase={phase}
              title={title}
              amount={kobo}
              sub={sub}
              statusText={
                phase === 'failed'
                  ? 'Payment didn’t go through'
                  : phase === 'refunded'
                    ? formatNaira(kobo + fee) + ' refunded'
                    : undefined
              }
              after={
                phase === 'failed' ? (
                  <p
                    className="rise-sm muted"
                    style={{
                      textAlign: 'center',
                      fontSize: 14,
                      lineHeight: 1.5,
                      margin: '16px 8px 0',
                    }}
                  >
                    {failedCopy(title, kobo + fee)}
                  </p>
                ) : (
                  (phase === 'done' || phase === 'refunded') && (
                    <div
                      className="rise"
                      style={{
                        marginTop: 14,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '6px 12px',
                        borderRadius: 12,
                        background: 'var(--raised)',
                        animationDelay: '250ms',
                      }}
                    >
                      <span className="muted" style={{ fontSize: 13 }}>
                        {phase === 'refunded' ? 'Back in your wallet' : 'Wallet balance'}
                      </span>
                      <BalanceRoll
                        {...receiptRoll({
                          phase: phase === 'refunded' ? 'refunded' : 'done',
                          before: startBal.current,
                          total: kobo + fee,
                          now: balance,
                        })}
                      />
                    </div>
                  )
                )
              }
            />
          </div>
        );
    }
  })();

  const stepTitle = {
    pick: 'Electricity',
    details: service === 'electricity' ? disco.name : 'Buy airtime',
    amount: 'Amount',
    review: 'Review',
    pin: '',
    result: service === 'electricity' ? 'Electricity' : 'Airtime',
  }[step];
  const footer = (() => {
    if (step === 'details') {
      const ok =
        service === 'electricity'
          ? !!resolved
          : phone.replace(/\D/g, '').length === 11 && !!detectNet(phone);
      return (
        <Button block disabled={!ok} onClick={() => go('amount')}>
          Continue
        </Button>
      );
    }
    if (step === 'amount') {
      const ok = kobo >= min * 100 && kobo + fee <= balance;
      return (
        <Button block disabled={!ok} onClick={() => go('review')}>
          {kobo && kobo < min * 100
            ? `Minimum ${formatNaira(min * 100, { kobo: false })}`
            : 'Continue'}
        </Button>
      );
    }
    if (step === 'review')
      return (
        <SlideToPay
          enabled
          label={`Slide to pay ${formatNaira(kobo + fee, { kobo: false })}`}
          onComplete={() => go('pin')}
        />
      );
    if (step === 'result') {
      if (phase === 'waiting') return null;
      if (phase === 'failed' || phase === 'refunded')
        return (
          <div style={{ display: 'flex', gap: 10 }}>
            <Button
              variant="secondary"
              style={{ flex: 1 }}
              onClick={() => nav.push({ name: 'support' })}
            >
              <Chat size={18} />
              Get help
            </Button>
            <Button
              style={{ flex: 1 }}
              onClick={() => {
                setTxn(undefined);
                go('review', -1);
              }}
            >
              Try again
            </Button>
          </div>
        );
      return (
        <div style={{ display: 'flex', gap: 10 }}>
          <Button
            variant="secondary"
            style={{ flex: 1 }}
            onClick={() =>
              navigator
                .share?.({ title: 'HyBills receipt', text: `${title} · ${txn?.ref}` })
                .catch(() => {})
            }
          >
            <Share size={18} />
            Share
          </Button>
          <Button style={{ flex: 1 }} onClick={() => nav.back()}>
            Done
          </Button>
        </div>
      );
    }
    return null;
  })();

  return (
    <Screen title={stepTitle} onBack={back} close={step === 'result'} footer={footer ?? undefined}>
      <div
        key={step}
        style={{
          animation: `${dir > 0 ? 'stepIn' : 'stepBack'} .34s cubic-bezier(.2,.8,.2,1) both`,
        }}
      >
        {body}
      </div>
    </Screen>
  );
}

export function BalanceRoll({ from, to }: { from: number; to: number }) {
  const [v, setV] = useState(from);
  useEffect(() => {
    const t = setTimeout(() => setV(to), 250);
    return () => clearTimeout(t);
  }, [to]);
  return (
    <span style={{ fontWeight: 600 }}>
      <Odometer kobo={v} size={15} />
    </span>
  );
}
