import { useEffect, useRef, useState, type ReactNode } from 'react';
import { spring } from '../motion/spring';
import './ui.css';

const OFF = 640;

/** Bottom sheet with a velocity-aware spring: flick down (>0.55px/ms) or drag past 190px to close; dragging up rubber-bands. */
export function Sheet({
  open,
  onClose,
  children,
  label,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  label?: string;
}) {
  const [mounted, setMounted] = useState(open);
  const [y, setY] = useState(OFF);
  const yRef = useRef(OFF);
  yRef.current = y;
  const cancel = useRef<() => void>(() => {});
  const drag = useRef<{ y0: number; lastY: number; lastT: number; v: number } | null>(null);

  const to = (target: number, velocity = 0, done?: () => void) => {
    cancel.current();
    cancel.current = spring(
      yRef.current,
      target,
      { stiffness: 260, damping: 24, velocity },
      setY,
      done,
    );
  };

  useEffect(() => {
    if (open) {
      setMounted(true);
      setY(OFF);
      requestAnimationFrame(() => to(0));
    } else if (mounted) to(OFF, 0, () => setMounted(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  useEffect(() => () => cancel.current(), []);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);

  if (!mounted) return null;
  const down = (e: React.PointerEvent) => {
    cancel.current();
    drag.current = {
      y0: e.clientY - Math.max(0, yRef.current),
      lastY: e.clientY,
      lastT: performance.now(),
      v: 0,
    };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const raw = e.clientY - d.y0,
      now = performance.now();
    d.v = (e.clientY - d.lastY) / Math.max(1, now - d.lastT);
    d.lastY = e.clientY;
    d.lastT = now;
    setY(raw >= 0 ? raw : -36 * (1 - Math.exp(raw / 70)));
  };
  const up = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    if (d.v > 0.55 || yRef.current > 190) onClose();
    else to(0, d.v * 1000);
  };
  return (
    <>
      <div
        className="sheet-back"
        style={{ opacity: 0.55 * Math.max(0, 1 - y / 520) }}
        onClick={onClose}
      />
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={label}
        style={{ transform: `translateY(${y}px)` }}
      >
        <div
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          style={{ padding: '4px 0 2px', cursor: 'grab' }}
        >
          <div className="sheet-handle" />
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </>
  );
}
