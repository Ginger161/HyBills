import { useEffect, useId, useRef, useState } from 'react';
import { planePose } from './markGeometry';
import { prefersReducedMotion } from '../motion/reduced';
import { clamp01, easeInOut, easeOut } from '../motion/spring';

export type MarkMode = 'static' | 'intro' | 'loading' | 'success' | 'fail' | 'refund' | 'manual';

type S = {
  mode: MarkMode;
  p: number;
  ring: number;
  glow: number;
  s: number;
  w: number;
  trail: number;
  gap: number;
  amber: boolean;
  dir: 1 | -1;
  planeO: number;
};
const BASE = {
  s: 1,
  w: 1,
  glow: 0,
  gap: 0,
  amber: false,
  dir: 1 as 1 | -1,
  planeO: 1,
  trail: 0.28,
};

const PLANE =
  'M15 0 C15 -2.4 10 -3.2 -10 -2.4 L-14 0 L-10 2.4 C10 3.2 15 2.4 15 0 Z M3 -2 L-4 -14 L-8 -14 L-4 -2 Z M3 2 L-4 14 L-8 14 L-4 2 Z M-9 -2 L-13 -7 L-16 -7 L-13 -1 Z M-9 2 L-13 7 L-16 7 L-13 1 Z';
const WAVE =
  'M112 206 C150 162 190 150 215 140 C240 130 258 108 276 88 C266 122 244 144 220 156 C190 170 152 178 112 206 Z';
const UNDER =
  'M128 194 C162 172 198 162 224 150 C246 140 262 124 270 108 C262 132 242 150 224 160 C198 172 162 180 128 194 Z';

/** The HyBills mark: H, wave and the plane on its orbit. */
export function Mark({
  mode = 'static',
  width = 200,
  progress = 0,
  token = 0,
  onDone,
}: {
  mode?: MarkMode;
  width?: number;
  progress?: number;
  token?: number;
  onDone?: () => void;
}) {
  const id = useId().replace(/:/g, '');
  const [st, setSt] = useState<S>({ ...BASE, mode: 'static', p: 1, ring: 1 });
  const stRef = useRef(st);
  stRef.current = st;
  const progRef = useRef(progress);
  progRef.current = progress;
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    let raf = 0;
    if (mode === 'manual') {
      setSt((s) => ({ ...s, ...BASE, mode }));
      return;
    }
    if (mode === 'static' || prefersReducedMotion()) {
      const m: MarkMode = mode === 'fail' ? 'fail' : mode === 'loading' ? 'loading' : 'static';
      setSt({
        ...BASE,
        mode: m,
        p: m === 'loading' ? 0.25 : m === 'fail' ? 0.4 : 1,
        ring: m === 'static' ? 1 : 0.9,
        amber: m === 'fail',
        gap: m === 'fail' ? 0.08 : 0,
      });
      if (mode !== 'loading') doneRef.current?.();
      return;
    }
    const prev = stRef.current;
    const t0 = performance.now();
    const p0 = prev.mode === 'manual' ? progRef.current % 1 : prev.mode === 'loading' ? prev.p : 0;
    const tick = (now: number) => {
      const e = now - t0;
      let more = true;
      let n: S;
      if (mode === 'intro') {
        const p = easeInOut(clamp01((e - 850) / 1400));
        n = {
          ...BASE,
          mode,
          s: easeOut(clamp01(e / 550)),
          w: easeInOut(clamp01((e - 350) / 650)),
          p,
          ring: 0,
          trail: p,
          planeO: e < 850 ? 0 : 1,
        };
        more = e < 2300;
      } else if (mode === 'loading') {
        n = { ...BASE, mode, p: (p0 + e / 1500) % 1, ring: 0.2 };
      } else if (mode === 'success') {
        const dur = 700 + 500 * (1 - p0),
          k = easeOut(clamp01(e / dur));
        n = {
          ...BASE,
          mode,
          p: p0 + (1 - p0) * k,
          ring: 0.2 + 0.8 * k,
          glow: e > dur ? 0.5 * (1 - clamp01((e - dur) / 650)) : 0,
        };
        more = e < dur + 650;
      } else if (mode === 'fail') {
        const k = easeOut(clamp01(e / 600));
        n = {
          ...BASE,
          mode,
          p: (p0 + 0.12 * k) % 1,
          ring: 0.2 + 0.6 * clamp01((e - 300) / 400),
          amber: true,
          gap: 0.09 * clamp01((e - 300) / 400),
          trail: 0.28 * (1 - clamp01(e / 500)),
        };
        more = e < 750;
      } else {
        const k = easeInOut(clamp01(e / 1500));
        n = {
          ...BASE,
          mode,
          p: 1 - k,
          ring: 0.15,
          dir: -1,
          trail: k,
          glow: e > 1500 ? 0.5 * (1 - clamp01((e - 1500) / 600)) : 0,
        };
        more = e < 2100;
      }
      setSt(n);
      if (more) raf = requestAnimationFrame(tick);
      else doneRef.current?.();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode, token]);

  let { p, ring, trail, planeO } = st;
  const { glow, s, w, gap, amber, dir } = st;
  const m = st.mode;
  if (m === 'manual') {
    const q = clamp01(progress);
    p = q;
    ring = 0.2 * q;
    trail = 0.28 * q;
    planeO = q > 0.02 ? 1 : 0;
  }
  const pose = planePose(p, dir);
  const f = (((1 - p) % 1) + 1) % 1;
  let dash: string, offset: string;
  if (m === 'fail') {
    dash = `${1 - gap} ${gap}`;
    offset = String(-(f + gap / 2));
  } else if (m === 'refund') {
    dash = `${trail} ${1 - trail + 0.0001}`;
    offset = '0';
  } else if (m === 'intro') {
    dash = `${p} ${1 - p + 0.0001}`;
    offset = String(p - 1);
  } else if (m === 'success') {
    dash = '0 1.0001';
    offset = String(-f);
  } else {
    dash = `${trail} ${1 - trail + 0.0001}`;
    offset = String(-f);
  }
  const thin = width < 80;
  const ringC = amber ? '#E6B260' : '#8AE2B9';
  const ghost = m === 'fail' ? 0 : ring;
  const trailO = m === 'fail' ? ring : 1;
  const ringW = thin ? 6 : 2.4,
    trailW = thin ? 7 : 2.6;
  const plane = (
    <g
      transform={`translate(${pose.x.toFixed(2)} ${pose.y.toFixed(2)}) rotate(${pose.angleDeg.toFixed(1)}) scale(${thin ? 1.8 : 1.15})`}
      opacity={planeO}
    >
      <path d={PLANE} fill="#E9F1ED" />
      <rect x="-1" y="-2.6" width="3" height="5.2" fill={ringC} />
    </g>
  );
  const half = (clip: string) => (
    <g transform="translate(200 140) rotate(-12)">
      <ellipse
        rx="175"
        ry="52"
        fill="none"
        stroke={ringC}
        strokeOpacity={ghost}
        strokeWidth={ringW}
        clipPath={`url(#${clip})`}
      />
      <ellipse
        rx="175"
        ry="52"
        fill="none"
        stroke={ringC}
        strokeOpacity={trailO}
        strokeWidth={trailW}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={dash}
        strokeDashoffset={offset}
        clipPath={`url(#${clip})`}
      />
    </g>
  );
  const label = m === 'loading' ? 'Loading' : m === 'fail' ? 'Payment failed' : 'HyBills';
  return (
    <svg
      width={width}
      height={(width * 260) / 400}
      viewBox="0 0 400 260"
      role="img"
      aria-label={label}
      style={{ display: 'block', overflow: 'visible' }}
    >
      <defs>
        <linearGradient id={id + 's'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8BE6BC" />
          <stop offset="1" stopColor="#168A61" />
        </linearGradient>
        <linearGradient id={id + 'w'} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#1B4A3B" />
          <stop offset=".6" stopColor="#2F7560" />
          <stop offset="1" stopColor="#4E9E82" />
        </linearGradient>
        <mask id={id + 'c'} maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="260">
          <rect width="400" height="260" fill="#fff" />
          <path d={WAVE} fill="#000" stroke="#000" strokeWidth="9" />
        </mask>
        <clipPath id={id + 'b'} clipPathUnits="userSpaceOnUse">
          <rect x="-200" y="-90" width="400" height="90" />
        </clipPath>
        <clipPath id={id + 'f'} clipPathUnits="userSpaceOnUse">
          <rect x="-200" y="0" width="400" height="90" />
        </clipPath>
        <clipPath id={id + 'x'} clipPathUnits="userSpaceOnUse">
          <rect x="100" y="60" width={w * 190} height="170" />
        </clipPath>
      </defs>
      {half(id + 'b')}
      {!pose.front && plane}
      <g mask={`url(#${id}c)`} opacity={s} transform={`translate(0 ${((1 - s) * 22).toFixed(1)})`}>
        <path
          d="M170 40 L170 222 C146 222 128 192 128 131 C128 70 146 40 170 40 Z"
          fill={`url(#${id}s)`}
          stroke="#0A2A20"
          strokeWidth="2"
        />
        <rect
          x="192"
          y="40"
          width="38"
          height="182"
          rx="2"
          fill={`url(#${id}s)`}
          stroke="#0A2A20"
          strokeWidth="2"
        />
      </g>
      <g clipPath={`url(#${id}x)`}>
        <path d={WAVE} fill={`url(#${id}w)`} stroke="#0A2A20" strokeWidth="1.5" />
        <path d={UNDER} fill="#12352B" />
      </g>
      {half(id + 'f')}
      <g transform="translate(200 140) rotate(-12)">
        <ellipse rx="175" ry="52" fill="none" stroke={ringC} strokeOpacity={glow} strokeWidth="9" />
      </g>
      {pose.front && plane}
    </svg>
  );
}
