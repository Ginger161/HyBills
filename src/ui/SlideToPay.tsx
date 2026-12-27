import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { spring } from '../motion/spring';

const KNOB = 52;

/** Slide to pay: the knob follows the finger, the track fills with the wave gradient, past 82% it snaps through. */
export function SlideToPay({
  enabled,
  label,
  onComplete,
  width,
}: {
  enabled: boolean;
  label: string;
  onComplete: () => void;
  width?: number;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(width ?? 350);
  const [x, setX] = useState(0);
  const xr = useRef(0);
  xr.current = x;
  const x0 = useRef<number | null>(null);
  const done = useRef(false);
  const cancel = useRef<() => void>(() => {});
  useLayoutEffect(() => {
    if (!width && track.current) {
      const r = track.current.getBoundingClientRect().width;
      if (r) setW(r);
    }
  }, [width]);
  useEffect(() => () => cancel.current(), []);
  const MAX = w - 6 - KNOB;

  const to = (target: number, after?: () => void) => {
    cancel.current();
    cancel.current = spring(xr.current, target, { stiffness: 300, damping: 26 }, setX, after);
  };
  const down = (e: React.PointerEvent) => {
    if (!enabled || done.current) return;
    cancel.current();
    x0.current = e.clientX - xr.current;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    if (x0.current == null) return;
    const nx = Math.max(0, Math.min(MAX, e.clientX - x0.current));
    xr.current = nx;
    setX(nx);
  };
  const up = () => {
    if (x0.current == null) return;
    x0.current = null;
    if (xr.current > MAX * 0.82 && !done.current) {
      done.current = true;
      navigator.vibrate?.(18);
      to(MAX, onComplete);
    } else to(0);
  };
  const key = (e: React.KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ' ') && enabled && !done.current) {
      e.preventDefault();
      done.current = true;
      to(MAX, onComplete);
    }
  };
  return (
    <div
      ref={track}
      role="slider"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round((x / Math.max(1, MAX)) * 100)}
      aria-disabled={!enabled}
      tabIndex={enabled ? 0 : -1}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={key}
      style={{
        height: 58,
        borderRadius: 29,
        background: 'var(--raised)',
        border: '1px solid var(--line)',
        position: 'relative',
        overflow: 'hidden',
        touchAction: 'none',
        userSelect: 'none',
        opacity: enabled ? 1 : 0.45,
        transition: 'opacity .2s',
        cursor: enabled ? 'grab' : 'default',
      }}
    >
      <span
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: x + KNOB + 3,
          background: 'linear-gradient(90deg,#123528,#1F6B4F 70%,#8AE2B9)',
          borderRadius: 29,
        }}
      />
      <span
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingLeft: 40,
          fontSize: 15,
          fontWeight: 600,
          color: 'var(--ink-2)',
          opacity: Math.max(0, 1 - x / 160),
        }}
      >
        {label}
      </span>
      <span
        style={{
          position: 'absolute',
          left: 2,
          top: 2,
          width: KNOB,
          height: KNOB,
          borderRadius: 26,
          background: 'var(--mint)',
          color: 'var(--on-mint)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `translateX(${x}px)`,
        }}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </div>
  );
}
