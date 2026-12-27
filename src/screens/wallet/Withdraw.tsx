import { useState } from 'react';
import { Screen, KV } from '../common';
import { Keypad } from '../../ui/Keypad';
import { SlideToPay } from '../../ui/SlideToPay';
import { PinPad } from '../../ui/PinPad';
import { Button } from '../../ui/Button';
import { ListRow } from '../../ui/ListRow';
import { ReceiptView, type ReceiptPhase } from '../ReceiptView';
import { Bank, Check } from '../../design/icons';
import { useDemo } from '../../demo/store';
import { useNav } from '../../nav/Navigator';
import { formatNaira } from '../../lib/money';
import type { Txn } from '../../demo/types';

const BANKS = [
  { bank: 'GTBank', no: '0123 454 410', last4: '4410', name: 'Tolu Adebayo' },
  { bank: 'Access Bank', no: '0698 216 789', last4: '6789', name: 'Tolu’s Gadgets' },
];

export function Withdraw() {
  const nav = useNav();
  const balance = useDemo((s) => s.balance);
  const fee = useDemo((s) => s.fees.withdraw);
  const pay = useDemo((s) => s.pay);
  const [step, setStep] = useState<'amount' | 'bank' | 'review' | 'pin' | 'result'>('amount');
  const [amount, setAmount] = useState('');
  const [bank, setBank] = useState(BANKS[0]);
  const [phase, setPhase] = useState<ReceiptPhase>('waiting');
  const [txn, setTxn] = useState<Txn>();
  const kobo = Number(amount || 0) * 100;
  const order = ['amount', 'bank', 'review', 'pin', 'result'] as const;
  const back = () => {
    const i = order.indexOf(step);
    if (i <= 0 || step === 'result') nav.back();
    else setStep(order[i - 1]);
  };
  const submit = async () => {
    setStep('result');
    setPhase('waiting');
    try {
      const t = await pay({
        kind: 'withdraw',
        title: `${bank.bank} ••• ${bank.last4}`,
        meta: bank.name,
        amount: kobo,
        feeKey: 'withdraw',
        icon: 'withdraw',
        detail: { To: `${bank.bank} · ${bank.no}`, Name: bank.name },
      });
      setTxn(t);
      setPhase(t.status === 'failed' ? 'failed' : 'done');
    } catch {
      setStep('review');
    }
  };
  const footer =
    step === 'amount' ? (
      <Button block disabled={kobo < 10000 || kobo + fee > balance} onClick={() => setStep('bank')}>
        Continue
      </Button>
    ) : step === 'bank' ? (
      <Button block onClick={() => setStep('review')}>
        Continue
      </Button>
    ) : step === 'review' ? (
      <SlideToPay
        enabled
        label={`Slide to send ${formatNaira(kobo, { kobo: false })}`}
        onComplete={() => setStep('pin')}
      />
    ) : step === 'result' && phase !== 'waiting' ? (
      <Button block onClick={nav.back}>
        Done
      </Button>
    ) : undefined;
  return (
    <Screen
      title={
        step === 'pin'
          ? ''
          : step === 'result'
            ? 'Withdraw'
            : step === 'bank'
              ? 'Send to'
              : step === 'review'
                ? 'Review'
                : 'Withdraw'
      }
      onBack={back}
      close={step === 'result'}
      footer={footer}
    >
      <div key={step} style={{ animation: 'stepIn .34s cubic-bezier(.2,.8,.2,1) both' }}>
        {step === 'amount' && (
          <Keypad
            value={amount}
            onChange={setAmount}
            max={balance - fee}
            note={`Available ${formatNaira(balance)}`}
            chips={[5000, 10000, 20000]}
          />
        )}
        {step === 'bank' &&
          BANKS.map((b) => (
            <ListRow
              key={b.no}
              icon={<Bank size={18} />}
              title={`${b.bank} ••• ${b.last4}`}
              sub={b.name}
              onClick={() => setBank(b)}
              end={
                bank.no === b.no ? (
                  <Check size={18} style={{ color: 'var(--accent-ink)' }} />
                ) : undefined
              }
            />
          ))}
        {step === 'review' && (
          <div>
            <div style={{ textAlign: 'center', margin: '8px 0 20px' }}>
              <div className="muted" style={{ fontSize: 13 }}>
                You’re sending
              </div>
              <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: -1.2, marginTop: 4 }}>
                {formatNaira(kobo)}
              </div>
            </div>
            <KV k="To" v={`${bank.bank} · ${bank.no}`} />
            <KV k="Name" v={bank.name} />
            <KV k="Fee" v={fee ? formatNaira(fee) : 'Free'} />
            <KV k="Arrives" v="In under a minute" />
          </div>
        )}
        {step === 'pin' && (
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: 520, paddingTop: 24 }}>
            <PinPad
              title="Confirm with your PIN"
              sub={`${formatNaira(kobo)} to ${bank.bank}`}
              check={(p) => p !== '0000'}
              onComplete={submit}
            />
          </div>
        )}
        {step === 'result' && (
          <ReceiptView
            txn={phase === 'waiting' ? undefined : txn}
            phase={phase}
            title={bank.bank}
            amount={kobo}
            sub={`To ${bank.name} · ${bank.bank} ••• ${bank.last4}`}
            statusText={
              phase === 'waiting'
                ? `Sending to ${bank.bank}`
                : phase === 'done'
                  ? 'Sent'
                  : undefined
            }
          />
        )}
      </div>
    </Screen>
  );
}
