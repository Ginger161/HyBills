import { prefersReducedMotion } from './reduced';

export const SPRING_UI = { stiffness: 260, damping: 21 };
export const SPRING_MONEY = { stiffness: 300, damping: 26 };

/** Critically-ish damped spring on requestAnimationFrame. Returns a cancel function. */
export function spring(
  from: number,
  to: number,
  cfg: { stiffness: number; damping: number; velocity?: number },
  onFrame: (x: number) => void,
  onDone?: () => void,
): () => void {
  if (prefersReducedMotion()) {
    onFrame(to);
    onDone?.();
    return () => {};
  }
  let x = from,
    v = cfg.velocity ?? 0,
    last = performance.now(),
    raf = 0;
  const step = (now: number) => {
    const dt = Math.min(0.032, (now - last) / 1000);
    last = now;
    v += (cfg.stiffness * (to - x) - cfg.damping * v) * dt;
    x += v * dt;
    if (Math.abs(to - x) < 0.5 && Math.abs(v) < 5) {
      onFrame(to);
      onDone?.();
      return;
    }
    onFrame(x);
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}

/** Tween with an easing; returns cancel. */
export function tween(
  dur: number,
  onFrame: (k: number) => void,
  onDone?: () => void,
  ease: (x: number) => number = easeOut,
): () => void {
  if (prefersReducedMotion()) {
    onFrame(1);
    onDone?.();
    return () => {};
  }
  const t0 = performance.now();
  let raf = 0;
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / dur);
    onFrame(ease(k));
    if (k < 1) raf = requestAnimationFrame(step);
    else onDone?.();
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}

export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
