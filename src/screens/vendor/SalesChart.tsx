import { useEffect, useRef, useState } from 'react';
import { Odometer } from '../../ui/Odometer';
import { prefersReducedMotion } from '../../motion/reduced';

const W = 350,
  TOP = 12,
  BOT = 124,
  N = 30;
const expand = (arr: number[]) =>
  Array.from({ length: N }, (_, i) => {
    const t = (i * (arr.length - 1)) / (N - 1),
      k = Math.floor(t),
      f = t - k;
    return arr[k] + (arr[Math.min(k + 1, arr.length - 1)] - arr[k]) * f;
  });
function path(vals: number[], max: number) {
  const P = vals.map((v, i) => [(i * W) / (vals.length - 1), TOP + (1 - v / max) * (BOT - TOP)]);
  let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] || P[i],
      p1 = P[i],
      p2 = P[i + 1],
      p3 = P[i + 2] || P[i + 1];
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return { d, P };
}
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

/** Chart option A: still on open; 7D↔30D line morph, scrub hairline and dot, rolling header figure. */
export function SalesChart({ days, title = 'Sales' }: { days: number[]; title?: string }) {
  const [range, setRange] = useState<7 | 30>(7);
  const target = (r: 7 | 30) => (r === 7 ? expand(days.slice(-7)) : days.slice(-30));
  const [m, setM] = useState(() => target(7));
  const [scrub, setScrub] = useState<number | null>(null);
  const raf = useRef(0);
  const down = useRef(false);
  useEffect(() => {
    setM(target(range)); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const morph = (r: 7 | 30) => {
    if (r === range) return;
    setRange(r);
    cancelAnimationFrame(raf.current);
    const from = m.slice(),
      to = target(r);
    if (prefersReducedMotion()) {
      setM(to);
      return;
    }
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 650),
        e = 1 - Math.pow(1 - k, 4);
      setM(from.map((v, i) => v + (to[i] - v) * e));
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  const series = range === 7 ? days.slice(-7) : days.slice(-30);
  const n = series.length;
  const max = Math.max(...days.slice(-30)) * 1.12 || 1;
  const A = path(m, max);
  const idx = scrub == null ? null : Math.round(scrub / (W / (n - 1)));
  const val = idx == null ? sum(series) : series[idx];
  const px = idx == null ? 0 : (idx * W) / (n - 1);
  const py = idx == null ? 0 : A.P[Math.round((idx * (N - 1)) / (n - 1))][1];
  const label =
    idx == null
      ? `${title}, last ${range} days`
      : (() => {
          const ago = n - 1 - idx;
          return ago === 0
            ? 'Today'
            : ago === 1
              ? 'Yesterday'
              : range === 7
                ? new Date(Date.now() - ago * 86_400_000).toLocaleDateString('en-GB', {
                    weekday: 'long',
                  })
                : `${ago} days ago`;
        })();
  const prev = sum(days.slice(-14, -7)),
    now7 = sum(days.slice(-7));
  const delta = prev ? Math.round(((now7 - prev) / prev) * 100) : 0;
  const xOf = (e: React.PointerEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    return Math.max(0, Math.min(W, ((e.clientX - r.left) * W) / (r.width || W)));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontSize: 12, color: 'var(--ink-2)' }}>{label}</span>
          <span style={{ fontWeight: 600, letterSpacing: -0.5 }}>
            <Odometer kobo={Math.round(val)} size={26} whole />
          </span>
          <span
            style={{
              fontSize: 12,
              color:
                idx == null && range === 7
                  ? delta >= 0
                    ? 'var(--accent-ink)'
                    : 'var(--amber-ink)'
                  : 'var(--ink-2)',
            }}
          >
            {idx == null
              ? range === 7
                ? `${delta >= 0 ? '+' : ''}${delta}% on the week before`
                : `${days.length >= 30 ? 'Since ' + new Date(Date.now() - 29 * 86_400_000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : ''}`
              : 'Drag to read other days'}
          </span>
        </div>
        <div
          style={{ display: 'flex', padding: 3, borderRadius: 10, background: 'var(--bg)', gap: 2 }}
        >
          {([7, 30] as const).map((r) => (
            <button
              key={r}
              onClick={() => morph(r)}
              aria-pressed={range === r}
              style={{
                height: 30,
                padding: '0 10px',
                borderRadius: 8,
                border: 0,
                background: range === r ? 'var(--raised-2)' : 'transparent',
                color: range === r ? 'var(--ink)' : 'var(--ink-3)',
                font: '600 12px var(--font)',
                cursor: 'pointer',
                transition: 'background-color .2s, color .2s',
              }}
            >
              {r}D
            </button>
          ))}
        </div>
      </div>
      <div
        data-testid="scrub"
        style={{ touchAction: 'none', cursor: 'ew-resize', lineHeight: 0 }}
        onPointerDown={(e) => {
          down.current = true;
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
          setScrub(xOf(e));
        }}
        onPointerMove={(e) => {
          if (down.current) setScrub(xOf(e));
        }}
        onPointerUp={() => {
          down.current = false;
          setScrub(null);
        }}
        onPointerCancel={() => {
          down.current = false;
          setScrub(null);
        }}
      >
        <svg width="100%" viewBox="0 0 350 150" aria-hidden>
          <defs>
            <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--accent-ink)" stopOpacity=".18" />
              <stop offset="1" stopColor="var(--accent-ink)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <line x1="0" y1="128" x2="350" y2="128" stroke="var(--line)" />
          <path d={A.d + ' L350 124 L0 124 Z'} fill="url(#salesFill)" />
          <path
            d={A.d}
            fill="none"
            stroke="var(--accent-ink)"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {idx != null && (
            <>
              <line x1={px} y1="8" x2={px} y2="128" stroke="var(--ink)" strokeWidth="1" />
              <circle
                cx={px}
                cy={py}
                r="5"
                fill="var(--bg)"
                stroke="var(--accent-ink)"
                strokeWidth="2"
              />
            </>
          )}
          {(range === 7
            ? [
                ['Mon', 0, 'start'],
                ['', 0, 'middle'],
                ['Today', W, 'end'],
              ]
            : [
                [
                  new Date(Date.now() - 29 * 86_400_000).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                  }),
                  0,
                  'start',
                ],
                [
                  new Date(Date.now() - 15 * 86_400_000).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                  }),
                  W / 2,
                  'middle',
                ],
                ['Today', W, 'end'],
              ]
          ).map(([t, x, a], i) => (
            <text
              key={i}
              x={x as number}
              y="146"
              textAnchor={a as 'start'}
              fontSize="11"
              fill="var(--ink-3)"
              fontFamily="Schibsted Grotesk, sans-serif"
            >
              {i === 0 && range === 7
                ? new Date(Date.now() - 6 * 86_400_000).toLocaleDateString('en-GB', {
                    weekday: 'short',
                  })
                : t}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
}
