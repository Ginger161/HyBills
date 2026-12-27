import { useEffect, useRef, useState } from 'react';
import { Fingerprint } from '../design/icons';
import './anim.css';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'bio', '0', 'del'];

/** Four-dot PIN entry: overshoot fill, amber shake on wrong, mint hop on right. */
export function PinPad({
  onComplete,
  check,
  title = 'Enter your PIN',
  sub,
  bio = true,
}: {
  onComplete: () => void;
  check: (pin: string) => boolean;
  title?: string;
  sub?: string;
  bio?: boolean;
}) {
  const [pin, setPin] = useState('');
  const [status, setStatus] = useState<'entry' | 'wrong' | 'retry' | 'ok'>('entry');
  const [tries, setTries] = useState(3);
  const [n, setN] = useState(0);
  const t = useRef<number>(0);
  useEffect(() => () => clearTimeout(t.current), []);

  const press = (k: string) => {
    if (status === 'ok' || status === 'wrong') return;
    if (k === 'del') {
      setPin((p) => p.slice(0, -1));
      setStatus('entry');
      return;
    }
    if (k === 'bio') {
      if (bio) {
        setPin('••••');
        succeed();
      }
      return;
    }
    if (pin.length >= 4) return;
    const np = pin + k;
    setPin(np);
    setStatus('entry');
    if (np.length === 4) {
      t.current = window.setTimeout(() => {
        if (check(np)) succeed();
        else {
          setStatus('wrong');
          setTries((x) => Math.max(0, x - 1));
          setN((x) => x + 1);
          navigator.vibrate?.([30, 40, 30]);
          t.current = window.setTimeout(() => {
            setPin('');
            setStatus('retry');
          }, 700);
        }
      }, 180);
    }
  };
  const succeed = () => {
    setStatus('ok');
    setN((x) => x + 1);
    navigator.vibrate?.(15);
    t.current = window.setTimeout(onComplete, 520);
  };
  const color =
    status === 'wrong' ? 'var(--amber-ink)' : status === 'ok' ? 'var(--accent-ink)' : 'var(--ink)';
  const ring =
    status === 'wrong' ? 'var(--amber)' : status === 'ok' ? 'var(--mint)' : 'var(--line-strong)';
  const msg =
    status === 'ok'
      ? 'PIN accepted'
      : status === 'wrong' || status === 'retry'
        ? `Wrong PIN. ${tries} attempt${tries === 1 ? '' : 's'} left`
        : (sub ?? '');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
      <h2 style={{ fontSize: 22, fontWeight: 600, margin: '0 0 28px', letterSpacing: -0.3 }}>
        {title}
      </h2>
      <div
        key={status === 'wrong' ? 'w' + n : 'e'}
        className={status === 'wrong' ? 'shake' : ''}
        style={{ display: 'flex', gap: 22 }}
        aria-live="polite"
        aria-label={`${pin.length} of 4 digits entered`}
      >
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            style={{
              width: 16,
              height: 16,
              borderRadius: 8,
              border: `1.6px solid ${ring}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'border-color .2s',
              animation:
                status === 'ok'
                  ? `okHop .42s cubic-bezier(.2,.8,.2,1) ${i * 60}ms both`
                  : undefined,
            }}
          >
            {i < pin.length && (
              <span
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: 8,
                  background: color,
                  animation: 'fill .26s cubic-bezier(.2,.8,.2,1) both',
                  transition: 'background-color .2s',
                }}
              />
            )}
          </span>
        ))}
      </div>
      <span
        style={{
          height: 20,
          marginTop: 18,
          fontSize: 13,
          color:
            status === 'ok'
              ? 'var(--accent-ink)'
              : status === 'entry'
                ? 'var(--ink-3)'
                : 'var(--amber-ink)',
        }}
      >
        {msg}
      </span>
      <div
        style={{
          marginTop: 'auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          width: '100%',
          maxWidth: 320,
          rowGap: 6,
        }}
      >
        {KEYS.map((k) => (
          <button
            key={k}
            onClick={() => press(k)}
            aria-label={k === 'del' ? 'Delete' : k === 'bio' ? 'Use fingerprint' : k}
            style={{
              height: 64,
              border: 0,
              background: 'transparent',
              color: 'var(--ink)',
              fontSize: k === 'del' ? 20 : 26,
              fontWeight: 500,
              borderRadius: 32,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              visibility: k === 'bio' && !bio ? 'hidden' : 'visible',
            }}
            className="pin-key"
          >
            {k === 'bio' ? (
              <Fingerprint size={26} style={{ color: 'var(--accent-ink)' }} />
            ) : k === 'del' ? (
              '⌫'
            ) : (
              k
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
