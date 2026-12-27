import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Screen, KV } from '../common';
import { Keypad } from '../../ui/Keypad';
import { SlideToPay } from '../../ui/SlideToPay';
import { PinPad } from '../../ui/PinPad';
import { Button } from '../../ui/Button';
import { Switch } from '../../ui/Switch';
import { Sheet } from '../../ui/Sheet';
import { Avatar } from '../../ui/Avatar';
import { Mark } from '../../design/Mark';
import { Check, Search, Chevron } from '../../design/icons';
import { ReceiptView, type ReceiptPhase } from '../ReceiptView';
import { BalanceRoll } from '../pay/BillFlow';
import { receiptRoll, failedCopy } from '../pay/receipt';
import { useDemo, isDuplicate } from '../../demo/store';
import { useNav, useRoute, RouteCtx } from '../../nav/Navigator';
import { BANKS, bankByCode, digitsOnly, lookupName, rankBanks } from '../../lib/banks';
import { formatNaira } from '../../lib/money';
import { when } from '../../lib/format';
import { matchRecipients } from './match';
import { transferStatusText } from './status';
import { useTransferDraft, type TransferStep } from './draft';
import type { Recipient, Txn } from '../../demo/types';
import '../../ui/anim.css';
import { usePane } from '../../shell/workspace/panes';

/** Route objects whose params have already filled the draft. The navigation model keeps the same object across remounts. */
const seeded = new WeakSet<object>();

const groupAcct = (d: string) =>
  [d.slice(0, 3), d.slice(3, 6), d.slice(6, 10)].filter(Boolean).join(' ');

export function Transfer() {
  const nav = useNav();
  const { params } = useRoute<{ account?: string; bankCode?: string; amount?: string }>();
  const d = useTransferDraft();
  const pane = usePane();
  const inPane = pane.inPane && !pane.list;
  const recipients = useDemo((s) => s.recipients);
  const balance = useDemo((s) => s.balance);
  const fee = useDemo((s) => s.fees.transfer);
  const sendMoney = useDemo((s) => s.sendMoney);
  const txns = useDemo((s) => s.txns);
  const [looking, setLooking] = useState(false);
  const [allBanks, setAllBanks] = useState(false);
  const [phase, setPhase] = useState<ReceiptPhase>('waiting');
  const [txn, setTxn] = useState<Txn>();
  const [err, setErr] = useState('');
  const startBal = useRef(balance);
  const lookupSeq = useRef(0);

  // "Send again" and recipient taps arrive with params: start from them.
  const routeObj = useContext(RouteCtx);
  useEffect(() => {
    if (!params.account || !params.bankCode) return;
    // Fill the person in once per opened screen. A remount (resize across a layout, rotate, unfold) keeps what was typed.
    if (seeded.has(routeObj)) return;
    seeded.add(routeObj);
    const r = recipients.find(
      (x) => x.account === params.account && x.bankCode === params.bankCode,
    );
    d.clear();
    d.set({
      query: params.account,
      account: params.account,
      bankCode: params.bankCode,
      name: r?.name.toUpperCase() ?? '',
      amount: params.amount ?? '',
      step: r ? 'amount' : 'account',
    });
    if (!r) choose(params.account, params.bankCode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeObj, params.account, params.bankCode, params.amount]);

  const typed = d.query;
  const digits = digitsOnly(typed);
  const isNumber = typed.trim() !== '' && !/[a-z]/i.test(typed);
  const suggestions = useMemo(() => matchRecipients(typed, recipients), [typed, recipients]);
  const recents = useMemo(
    () => [...recipients].sort((a, b) => (b.lastSentAt ?? 0) - (a.lastSentAt ?? 0)).slice(0, 6),
    [recipients],
  );
  const saved = recipients.filter((r) => r.saved);
  const banks = useMemo(
    () => (digits.length === 10 ? rankBanks(digits, recipients) : []),
    [digits, recipients],
  );
  const known = recipients.find((r) => r.account === d.account && r.bankCode === d.bankCode);
  const bank = bankByCode(d.bankCode);
  const kobo = Number(d.amount || 0) * 100;
  const total = kobo + fee;
  const go = (step: TransferStep) => d.set({ step });

  async function choose(account: string, code: string) {
    const seq = ++lookupSeq.current;
    d.set({ account, bankCode: code, name: '' });
    setLooking(true);
    const name = await lookupName(account, code, recipients);
    if (seq !== lookupSeq.current) return;
    setLooking(false);
    d.set({ name });
  }
  const pick = (r: Recipient) => {
    lookupSeq.current++;
    setLooking(false);
    d.set({
      query: r.account,
      account: r.account,
      bankCode: r.bankCode,
      name: r.name.toUpperCase(),
      step: 'amount',
    });
  };
  const onType = (v: string) => {
    lookupSeq.current++;
    setLooking(false);
    const letters = /[a-z]/i.test(v);
    d.set({ query: letters ? v : digitsOnly(v).slice(0, 10), account: '', bankCode: '', name: '' });
  };

  const submit = async () => {
    go('result');
    setPhase('waiting');
    setErr('');
    startBal.current = useDemo.getState().balance;
    try {
      const t = await sendMoney({
        recipient: {
          name: known?.name ?? titleCase(d.name),
          bankCode: d.bankCode,
          account: d.account,
          saved: false,
        },
        amount: kobo,
        note: d.note.trim(),
        save: d.save,
        bankName: bank?.short,
      });
      setTxn(t);
      setPhase(t.status === 'failed' ? 'failed' : 'done');
      navigator.vibrate?.(t.status === 'failed' ? [30, 40, 30] : 20);
    } catch (e) {
      setErr(
        (e as Error).message === 'INSUFFICIENT'
          ? 'Your balance changed and no longer covers this transfer.'
          : 'Another payment is still going through. Try again in a moment.',
      );
      go('review');
    }
  };
  useEffect(() => {
    if (phase !== 'failed' || !txn) return;
    if (txns.some((t) => t.kind === 'refund' && t.ref === txn.ref)) setPhase('refunded');
  }, [txns, phase, txn]);

  const order: TransferStep[] = ['account', 'amount', 'review', 'pin', 'result'];
  const back = () => {
    if (d.step === 'dup') return go('review');
    const i = order.indexOf(d.step);
    if (i <= 0 || d.step === 'result') {
      if (d.step === 'result') d.clear();
      nav.back();
    } else go(order[i - 1]);
  };
  const dup =
    d.step === 'review' || d.step === 'dup'
      ? isDuplicate(txns, d.account, kobo, Date.now())
      : undefined;
  const recipientName = known?.name ?? titleCase(d.name);

  const body = (() => {
    switch (d.step) {
      case 'account':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {!inPane && !typed && recents.length > 0 && (
              <div>
                <div className="label" style={{ marginBottom: 8 }}>
                  Recent
                </div>
                <div
                  style={{
                    display: 'flex',
                    gap: 14,
                    overflowX: 'auto',
                    margin: '0 -20px',
                    padding: '0 20px 4px',
                  }}
                >
                  {recents.map((r) => (
                    <button
                      key={r.id}
                      data-row
                      onClick={() => pick(r)}
                      style={{
                        border: 0,
                        background: 'transparent',
                        color: 'var(--ink)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 6,
                        cursor: 'pointer',
                        width: 60,
                        flex: 'none',
                        padding: 0,
                      }}
                    >
                      <Avatar name={r.name} size={50} />
                      <span
                        style={{
                          fontSize: 12,
                          maxWidth: 60,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {/^(Mr|Mrs|Ms|Dr)\b/.test(r.name) ? r.name : r.name.split(' ')[0]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="field">
              <label htmlFor="acct">Account number or name</label>
              <input
                id="acct"
                data-search
                className={'input' + (isNumber ? ' mono' : '')}
                inputMode={isNumber || !typed ? 'numeric' : 'text'}
                autoComplete="off"
                placeholder="10-digit account number"
                value={isNumber ? groupAcct(digits) : typed}
                onChange={(e) => onType(e.target.value)}
              />
            </div>

            {/* Name or partial number: people you've paid */}
            {typed &&
              digits.length < 10 &&
              (suggestions.length ? (
                <div>
                  {suggestions.map((r) => (
                    <PersonRow key={r.id} r={r} onClick={() => pick(r)} />
                  ))}
                </div>
              ) : (
                <p className="faint" style={{ fontSize: 13, margin: 0 }}>
                  {isNumber
                    ? `${10 - digits.length} more digit${10 - digits.length === 1 ? '' : 's'}`
                    : 'No one you’ve paid matches. Type their account number instead.'}
                </p>
              ))}

            {/* Full number: the banks it can belong to */}
            {digits.length === 10 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {banks.length ? (
                  <span className="muted" style={{ fontSize: 13 }}>
                    {banks.length === 1
                      ? 'This number fits one bank'
                      : `This number fits ${banks.length} banks. Pick one:`}
                  </span>
                ) : (
                  <span className="amber" style={{ fontSize: 13 }}>
                    Check the account number. It doesn’t match any bank.
                  </span>
                )}
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                  {banks.map(({ bank: b, sentBefore }, i) => (
                    <button
                      key={b.code}
                      data-row
                      onClick={() => choose(digits, b.code)}
                      aria-pressed={d.bankCode === b.code}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '12px 14px',
                        border: 0,
                        borderTop: i ? '1px solid var(--line)' : 0,
                        background: d.bankCode === b.code ? 'var(--raised-2)' : 'transparent',
                        color: 'var(--ink)',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <Avatar name={b.short} size={32} />
                      <span style={{ flex: 1, fontSize: 15 }}>{b.short}</span>
                      {sentBefore && (
                        <span
                          className="soon"
                          style={{
                            background: 'color-mix(in srgb, var(--accent-ink) 14%, transparent)',
                            color: 'var(--accent-ink)',
                          }}
                        >
                          You’ve sent here before
                        </span>
                      )}
                      {d.bankCode === b.code && (
                        <Check size={18} style={{ color: 'var(--accent-ink)' }} />
                      )}
                    </button>
                  ))}
                  <button
                    onClick={() => setAllBanks(true)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 14px',
                      border: 0,
                      borderTop: banks.length ? '1px solid var(--line)' : 0,
                      background: 'transparent',
                      color: 'var(--ink-2)',
                      cursor: 'pointer',
                      fontSize: 14,
                    }}
                  >
                    {banks.length ? 'Not listed? All banks' : 'Choose from all banks'}
                    <Chevron size={16} />
                  </button>
                </div>
                {(looking || d.name) && (
                  <div
                    className="card rise-sm"
                    aria-live="polite"
                    style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px' }}
                  >
                    {looking ? (
                      <>
                        <Mark mode="loading" width={40} />
                        <span className="muted" style={{ fontSize: 14 }}>
                          Checking the name with {bank?.short}…
                        </span>
                      </>
                    ) : (
                      <>
                        <Avatar name={d.name} size={36} />
                        <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
                          <span style={{ fontWeight: 600 }}>{d.name}</span>
                          <span className="muted" style={{ fontSize: 12 }}>
                            {bank?.short} · name confirmed
                          </span>
                        </span>
                        <Check size={20} style={{ color: 'var(--accent-ink)' }} />
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            {!inPane && !typed && saved.length > 0 && (
              <div>
                <div className="label" style={{ marginBottom: 4 }}>
                  Saved
                </div>
                {saved.map((r) => (
                  <PersonRow key={r.id} r={r} onClick={() => pick(r)} />
                ))}
              </div>
            )}
          </div>
        );
      case 'amount':
        return (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                justifyContent: 'center',
                marginTop: 2,
              }}
            >
              <Avatar name={recipientName} size={32} />
              <span style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: 600, fontSize: 14 }}>{recipientName}</span>
                <span className="muted" style={{ fontSize: 12 }}>
                  {bank?.short} · {groupAcct(d.account)}
                </span>
              </span>
            </div>
            <Keypad
              value={d.amount}
              onChange={(v) => d.set({ amount: v })}
              max={balance - fee}
              note={`Wallet balance ${formatNaira(balance)}${fee ? ` · fee ${formatNaira(fee)}` : ''}`}
              chips={[5000, 10000, 20000]}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 6 }}>
              <input
                className="input"
                aria-label="What's it for? (optional)"
                placeholder="What’s it for? (optional)"
                maxLength={60}
                value={d.note}
                onChange={(e) => d.set({ note: e.target.value })}
                style={{ height: 44, fontSize: 15 }}
              />
              {!known && (
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: 14,
                  }}
                >
                  Save as beneficiary
                  <Switch
                    on={d.save}
                    onChange={(v) => d.set({ save: v })}
                    label="Save as beneficiary"
                  />
                </label>
              )}
            </div>
          </div>
        );
      case 'review':
        return (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ textAlign: 'center', margin: '8px 0 20px' }}>
              <div className="muted" style={{ fontSize: 13 }}>
                You’re sending
              </div>
              <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: -1.2, marginTop: 4 }}>
                {formatNaira(kobo)}
              </div>
            </div>
            <KV k="To" v={recipientName} />
            <KV k="Bank" v={bank?.name} />
            <KV k="Account" v={groupAcct(d.account)} />
            {d.note.trim() && <KV k="Note" v={d.note.trim()} />}
            <KV k="Fee" v={fee ? formatNaira(fee) : 'Free'} />
            <KV k="Total" v={formatNaira(total)} />
            <KV k="Paid from" v={`Wallet · ${formatNaira(balance)}`} />
            {err && (
              <p className="amber" style={{ fontSize: 13, marginTop: 14 }}>
                {err}
              </p>
            )}
          </div>
        );
      case 'dup':
        return (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: 12,
              paddingTop: 60,
            }}
          >
            <Avatar name={recipientName} size={64} />
            <h2 style={{ margin: 0, fontSize: 20 }}>Send this again?</h2>
            <p
              className="muted"
              style={{ margin: 0, fontSize: 15, lineHeight: 1.5, maxWidth: 300 }}
            >
              You sent {formatNaira(kobo)} to {recipientName.split(' ')[0]}{' '}
              {dup ? when(dup.at).toLowerCase() : 'a moment ago'}. Sending again makes it two
              transfers.
            </p>
          </div>
        );
      case 'pin':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: 520, paddingTop: 24 }}>
            <PinPad
              title="Confirm with your PIN"
              sub={`${formatNaira(total)} to ${recipientName}`}
              check={(p) => p !== '0000'}
              onComplete={submit}
            />
          </div>
        );
      case 'result':
        return (
          <ReceiptView
            txn={phase === 'waiting' ? undefined : txn}
            phase={phase}
            title={recipientName}
            amount={-kobo}
            sub={`${bank?.short} · ${groupAcct(d.account)}`}
            statusText={transferStatusText(phase, txn?.status, bank?.short ?? 'the bank', total)}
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
                  {failedCopy(bank?.short ?? 'The bank', total)}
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
                        total,
                        now: balance,
                      })}
                    />
                  </div>
                )
              )
            }
          />
        );
    }
  })();

  const footer = (() => {
    switch (d.step) {
      case 'account':
        return (
          <Button block disabled={!d.name || looking} onClick={() => go('amount')}>
            Continue
          </Button>
        );
      case 'amount':
        return (
          <Button block disabled={!kobo || total > balance} onClick={() => go('review')}>
            {total > balance && kobo ? 'More than your balance' : 'Continue'}
          </Button>
        );
      case 'review':
        return (
          <SlideToPay
            enabled={total <= balance}
            label={`Slide to send ${formatNaira(kobo, { kobo: false })}`}
            onComplete={() => go(dup ? 'dup' : 'pin')}
          />
        );
      case 'dup':
        return (
          <div style={{ display: 'flex', gap: 10 }}>
            <Button variant="secondary" style={{ flex: 1 }} onClick={() => go('review')}>
              Don’t send
            </Button>
            <Button style={{ flex: 1 }} onClick={() => go('pin')}>
              Send again
            </Button>
          </div>
        );
      case 'result':
        return phase === 'waiting' ? undefined : phase === 'failed' || phase === 'refunded' ? (
          <div style={{ display: 'flex', gap: 10 }}>
            <Button
              variant="secondary"
              style={{ flex: 1 }}
              onClick={() => {
                d.clear();
                nav.back();
              }}
            >
              Close
            </Button>
            <Button style={{ flex: 1 }} onClick={() => go('review')}>
              Try again
            </Button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 10 }}>
            <Button
              variant="secondary"
              style={{ flex: 1 }}
              onClick={() => {
                d.set({ step: 'amount', amount: '', note: '' });
              }}
            >
              Send again
            </Button>
            <Button
              style={{ flex: 1 }}
              onClick={() => {
                d.clear();
                nav.back();
              }}
            >
              Done
            </Button>
          </div>
        );
    }
  })();

  const title = {
    account: 'Transfer',
    amount: 'Amount',
    review: 'Review',
    dup: '',
    pin: '',
    result: 'Transfer',
  }[d.step];
  return (
    <Screen
      title={title}
      onBack={inPane && d.step === 'account' ? undefined : back}
      close={d.step === 'result'}
      footer={footer}
    >
      <div key={d.step} style={{ animation: 'stepIn .34s cubic-bezier(.2,.8,.2,1) both' }}>
        {body}
      </div>
      <AllBanks
        open={allBanks}
        onClose={() => setAllBanks(false)}
        onPick={(code) => {
          setAllBanks(false);
          choose(digits, code);
        }}
      />
    </Screen>
  );
}

function PersonRow({ r, onClick }: { r: Recipient; onClick: () => void }) {
  const b = bankByCode(r.bankCode);
  return (
    <button
      data-row
      onClick={onClick}
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '10px 0',
        border: 0,
        borderBottom: '1px solid var(--line)',
        background: 'transparent',
        color: 'var(--ink)',
        cursor: 'pointer',
        textAlign: 'left',
      }}
    >
      <Avatar name={r.name} size={40} />
      <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
        <span style={{ fontWeight: 500 }}>{r.name}</span>
        <span className="muted" style={{ fontSize: 13 }}>
          {b?.short} · {groupAcct(r.account)}
        </span>
      </span>
      {r.saved && (
        <span className="faint" style={{ fontSize: 12 }}>
          Saved
        </span>
      )}
    </button>
  );
}

function AllBanks({
  open,
  onClose,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (code: string) => void;
}) {
  const [q, setQ] = useState('');
  const list = BANKS.filter((b) => (b.name + b.short).toLowerCase().includes(q.toLowerCase())).sort(
    (a, b) => a.short.localeCompare(b.short),
  );
  return (
    <Sheet open={open} onClose={onClose} label="All banks">
      <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Choose a bank</h2>
      <div style={{ position: 'relative' }}>
        <Search
          size={18}
          style={{ position: 'absolute', left: 14, top: 17, color: 'var(--ink-3)' }}
        />
        <input
          className="input"
          aria-label="Search banks"
          placeholder="Search banks"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ paddingLeft: 42 }}
        />
      </div>
      <div style={{ maxHeight: 360, overflowY: 'auto', marginTop: 8 }}>
        {list.map((b) => (
          <button
            key={b.code}
            onClick={() => onPick(b.code)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 0',
              border: 0,
              borderBottom: '1px solid var(--line)',
              background: 'transparent',
              color: 'var(--ink)',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <Avatar name={b.short} size={32} />
            <span style={{ fontSize: 15 }}>{b.name}</span>
          </button>
        ))}
      </div>
    </Sheet>
  );
}

const titleCase = (s: string) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
