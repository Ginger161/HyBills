import { useEffect, useRef, useState } from 'react';
import { useDemo } from '../demo/store';
import { Mark } from '../design/Mark';
import type { Notif } from '../demo/types';

/** New notifications drop in from the top with an overshoot and swipe up to dismiss. */
export function Toaster() {
  const notifs = useDemo((s) => s.notifs);
  const seen = useRef(new Set(notifs.map((n) => n.id)));
  const [cur, setCur] = useState<Notif | null>(null);
  const [dy, setDy] = useState(0);
  const y0 = useRef<number | null>(null);
  const timer = useRef(0);
  useEffect(() => {
    const fresh = notifs.find((n) => !seen.current.has(n.id));
    notifs.forEach((n) => seen.current.add(n.id));
    if (fresh) {
      setCur(fresh);
      setDy(0);
      navigator.vibrate?.(12);
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCur(null), 4200);
    }
  }, [notifs]);
  if (!cur) return null;
  return (
    <div
      role="status"
      key={cur.id}
      onPointerDown={(e) => {
        y0.current = e.clientY;
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (y0.current == null) return;
        const d = e.clientY - y0.current;
        setDy(d < 0 ? d : 12 * (1 - Math.exp(-d / 40)));
      }}
      onPointerUp={() => {
        y0.current = null;
        if (dy < -30) setCur(null);
        else setDy(0);
      }}
      style={{
        position: 'absolute',
        left: 10,
        right: 10,
        top: 'max(10px, var(--safe-top))',
        zIndex: 90,
        borderRadius: 20,
        background: 'var(--raised-2)',
        border: '1px solid var(--line-strong)',
        padding: '12px 14px',
        display: 'flex',
        gap: 12,
        alignItems: 'center',
        boxShadow: '0 18px 40px -12px rgba(0,0,0,.7)',
        touchAction: 'none',
        cursor: 'grab',
        transform: `translateY(${dy}px)`,
        transition: y0.current == null ? 'transform .3s var(--ease)' : 'none',
        animation: 'drop .5s cubic-bezier(.3,1.4,.5,1) both',
      }}
    >
      <span style={{ width: 40, flex: 'none' }}>
        <Mark mode="static" width={40} />
      </span>
      <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
        <span style={{ fontSize: 14, fontWeight: 600 }}>{cur.title}</span>
        <span
          style={{
            fontSize: 13,
            color: 'var(--ink-2)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {cur.body}
        </span>
      </span>
    </div>
  );
}
