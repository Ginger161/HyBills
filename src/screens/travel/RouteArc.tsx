import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../../motion/reduced';
import { easeInOut } from '../../motion/spring';

const PLANE =
  'M15 0 C15 -2.4 10 -3.2 -10 -2.4 L-14 0 L-10 2.4 C10 3.2 15 2.4 15 0 Z M3 -2 L-4 -14 L-8 -14 L-4 -2 Z M3 2 L-4 14 L-8 14 L-4 2 Z M-9 -2 L-13 -7 L-16 -7 L-13 -1 Z M-9 2 L-13 7 L-16 7 L-13 1 Z';

/** The plane flies the route arc from origin to destination, drawing its trail, then lands with a pulse. */
export function RouteArc({
  from,
  to,
  fromCity,
  toCity,
  onLanded,
}: {
  from: string;
  to: string;
  fromCity: string;
  toCity: string;
  onLanded?: () => void;
}) {
  const [t, setT] = useState(0);
  const [landed, setLanded] = useState(false);
  useEffect(() => {
    if (prefersReducedMotion()) {
      setT(1);
      setLanded(true);
      onLanded?.();
      return;
    }
    const t0 = performance.now() + 300,
      dur = 1700;
    let raf = 0;
    const step = (now: number) => {
      const k = Math.max(0, Math.min(1, (now - t0) / dur));
      setT(easeInOut(k));
      if (k < 1) raf = requestAnimationFrame(step);
      else {
        setLanded(true);
        navigator.vibrate?.(18);
        onLanded?.();
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const P0 = [44, 170],
    P1 = [195, 10],
    P2 = [346, 170];
  const x = (1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0];
  const y = (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1];
  const dx = 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]),
    dy = 2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI,
    sc = 1.1 + 0.25 * Math.sin(Math.PI * t);
  const d = `M${P0[0]} ${P0[1]} Q${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}`;
  return (
    <svg
      width="100%"
      viewBox="0 0 390 215"
      role="img"
      aria-label={`Flight from ${fromCity} to ${toCity}`}
    >
      <path d={d} fill="none" stroke="var(--line-strong)" strokeWidth="1.6" strokeDasharray="3 5" />
      <path
        d={d}
        fill="none"
        stroke="var(--accent-ink)"
        strokeWidth="2.2"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={`${t} 1`}
      />
      <circle cx={P0[0]} cy={P0[1]} r="5" fill="var(--accent-ink)" />
      <circle
        cx={P2[0]}
        cy={P2[1]}
        r="5"
        fill={landed ? 'var(--accent-ink)' : 'var(--bg)'}
        stroke="var(--accent-ink)"
        strokeWidth="1.6"
        style={{ transition: 'fill .3s' }}
      />
      {landed && (
        <circle
          cx={P2[0]}
          cy={P2[1]}
          r="5"
          fill="none"
          stroke="var(--accent-ink)"
          strokeWidth="1.6"
          className="pulse-ring"
        />
      )}
      <g
        transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${sc.toFixed(2)})`}
        opacity={landed ? 0 : 1}
        style={{ transition: 'opacity .3s' }}
      >
        <path d={PLANE} fill="var(--ink)" />
      </g>
      <text
        x={P0[0]}
        y="200"
        textAnchor="middle"
        fill="var(--ink)"
        fontSize="20"
        fontWeight="600"
        fontFamily="var(--font)"
      >
        {from}
      </text>
      <text
        x={P2[0]}
        y="200"
        textAnchor="middle"
        fill="var(--ink)"
        fontSize="20"
        fontWeight="600"
        fontFamily="var(--font)"
      >
        {to}
      </text>
    </svg>
  );
}
