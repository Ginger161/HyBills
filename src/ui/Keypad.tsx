import { useState } from 'react';
import './anim.css';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', 'del'];
const fmt = (n: number) => n.toLocaleString('en-NG');

/** Amount entry: digits slide up in, the figure shrinks as it grows, amber damped shake over the limit. */
export function Keypad({
  value,
  onChange,
  max,
  onOver,
  chips = [2000, 5000, 15000],
  note,
  maxDigits = 7,
}: {
  value: string;
  onChange: (v: string) => void;
  max: number /* kobo the user can spend, fee included */;
  onOver?: () => void;
  chips?: number[];
  note?: string;
  maxDigits?: number;
}) {
  const [shakeN, setShakeN] = useState(0);
  const n = Number(value || 0);
  const over = n * 100 > max;
  const shown = value ? fmt(n) : '0';
  const fs = shown.length <= 4 ? 60 : shown.length <= 6 ? 52 : shown.length <= 8 ? 44 : 38;
  const set = (nv: string) => {
    onChange(nv);
    if (Number(nv || 0) * 100 > max) {
      setShakeN((x) => x + 1);
      onOver?.();
      navigator.vibrate?.([20, 30, 20]);
    }
  };
  const press = (k: string) => {
    if (k === 'del') return onChange(value.slice(0, -1));
    if (value.length >= maxDigits || (!value && (k === '0' || k === '00'))) return;
    set(value + k);
  };
  const color = value ? (over ? 'var(--amber)' : 'var(--ink)') : 'var(--key-idle)';
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ height: 112, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div
          key={over ? 's' + shakeN : 'n'}
          className={over ? 'shake' : ''}
          style={{ display: 'flex', alignItems: 'baseline' }}
        >
          <span
            data-testid="amount"
            aria-live="polite"
            style={{
              fontSize: fs,
              fontWeight: 600,
              letterSpacing: -1.5,
              color,
              transition: 'font-size .22s var(--ease), color .2s',
            }}
          >
            ₦
            {shown.split('').map((c, i) => (
              <span
                key={i + c + shown.length}
                style={{
                  display: 'inline-block',
                  animation:
                    i === shown.length - 1 && value ? 'riseSm .28s var(--ease) both' : undefined,
                }}
              >
                {c}
              </span>
            ))}
          </span>
        </div>
      </div>
      <span
        style={{
          alignSelf: 'center',
          height: 20,
          fontSize: 13,
          color: over ? 'var(--amber-ink)' : 'var(--ink-2)',
        }}
      >
        {over ? 'That’s more than your balance' : note}
      </span>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 12 }}>
        {chips.map((c) => (
          <button key={c} className="chip" onClick={() => set(String(c))}>
            ₦{fmt(c)}
          </button>
        ))}
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0,1fr))',
          gap: 4,
          marginTop: 14,
        }}
      >
        {KEYS.map((k) => (
          <button
            key={k}
            className="pin-key"
            aria-label={k === 'del' ? 'Delete' : k}
            onClick={() => press(k)}
            style={{
              height: 56,
              borderRadius: 16,
              border: 0,
              background: 'transparent',
              color: 'var(--ink)',
              font: '500 24px var(--font)',
              cursor: 'pointer',
            }}
          >
            {k === 'del' ? '⌫' : k}
          </button>
        ))}
      </div>
    </div>
  );
}
