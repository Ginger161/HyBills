import { useEffect, useRef, useState } from 'react';
import { Screen } from '../common';
import { Mark } from '../../design/Mark';
import { SoonSheet } from '../../ui/Soon';
import { useDemo } from '../../demo/store';
import { formatNaira } from '../../lib/money';
import { dayMonth } from '../../lib/format';

type Msg = { who: 'me' | 'hb'; text: string; action?: string };
const PROMPTS = ['What’s my balance?', 'Cheapest 10 GB data?', 'When is my next trip?'];

export function Assistant() {
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      who: 'hb',
      text: 'Hi Tolu. I can check your money, find the best price on a bill, and keep track of your trips. Try one of these.',
    },
  ]);
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState('');
  const [soon, setSoon] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [msgs, typing]);

  const answer = (q: string): Msg => {
    const s = useDemo.getState();
    if (/balance/i.test(q)) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      const inToday = s.txns
        .filter((t) => t.at >= d.getTime() && t.amount > 0)
        .reduce((a, t) => a + t.amount, 0);
      return {
        who: 'hb',
        text: `You have ${formatNaira(s.balance)} in your wallet.${inToday ? ` ${formatNaira(inToday)} came in today.` : ''}`,
      };
    }
    if (/data|10 ?gb/i.test(q))
      return {
        who: 'hb',
        text: 'Glo has 10 GB for 30 days at ₦4,500, the cheapest this week. MTN is ₦5,000 and Airtel ₦5,000.',
        action: 'Buy Glo 10 GB for ₦4,500',
      };
    if (/trip|flight|travel/i.test(q)) {
      const t = s.txns.find((x) => x.kind === 'flight' && x.status === 'success');
      return t
        ? {
            who: 'hb',
            text: `${t.detail.Airline} ${t.detail.Flight}, ${t.detail.FromCity} to ${t.detail.ToCity} on ${dayMonth(Number(t.detail.Date))}. Departs ${t.detail.Departs}, seat ${t.detail.Seat}. Check-in opens 24 hours before.`,
          }
        : { who: 'hb', text: 'You have no trips booked.' };
    }
    return {
      who: 'hb',
      text: 'I’m still learning that one. For now, try one of the suggestions below.',
    };
  };
  const ask = (q: string) => {
    if (!q.trim() || typing) return;
    setMsgs((m) => [...m, { who: 'me', text: q }]);
    setText('');
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, answer(q)]);
    }, 1100);
  };
  return (
    <Screen
      title="Ask HyBills"
      right={<span className="soon">Soon</span>}
      pad={false}
      footer={
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div
            style={{
              display: 'flex',
              gap: 8,
              overflowX: 'auto',
              margin: '0 -20px',
              padding: '0 20px',
            }}
          >
            {PROMPTS.map((p) => (
              <button key={p} className="chip" onClick={() => ask(p)}>
                {p}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(text);
            }}
            style={{ display: 'flex', gap: 8 }}
          >
            <input
              className="input"
              placeholder="Ask about your money"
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
          </form>
        </div>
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
              gap: 8,
            }}
          >
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 18,
                borderBottomRightRadius: m.who === 'me' ? 6 : 18,
                borderBottomLeftRadius: m.who === 'hb' ? 6 : 18,
                background: m.who === 'me' ? 'var(--mint)' : 'var(--raised)',
                color: m.who === 'me' ? 'var(--on-mint)' : 'var(--ink)',
                border: m.who === 'hb' ? '1px solid var(--line)' : 0,
                fontSize: 15,
                lineHeight: 1.45,
              }}
            >
              {m.text}
            </div>
            {m.action && (
              <button
                className="btn btn-secondary btn-sm"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => setSoon(true)}
              >
                {m.action}
              </button>
            )}
          </div>
        ))}
        {typing && (
          <div style={{ alignSelf: 'flex-start', width: 54 }}>
            <Mark mode="loading" width={54} />
          </div>
        )}
        <div ref={end} />
      </div>
      <SoonSheet
        feature="HyBills Assistant"
        blurb="Ask in plain words and the assistant pays, compares and reminds for you, always confirming with your PIN first."
        when="in Q1"
        open={soon}
        onClose={() => setSoon(false)}
      />
    </Screen>
  );
}
