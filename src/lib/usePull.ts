import { useEffect, useRef, useState } from 'react';
import { spring } from '../motion/spring';

export type PullPhase = 'idle' | 'drag' | 'loading' | 'success';
const THRESH = 96;

/** Pull-to-refresh on a scroll container: rubber-banded pull, hold while loading, spring back. */
export function usePull(onRefresh: () => Promise<void>) {
  const ref = useRef<HTMLDivElement>(null);
  const [pull, setPull] = useState(0);
  const [phase, setPhase] = useState<PullPhase>('idle');
  const st = useRef({
    y0: null as number | null,
    pull: 0,
    phase: 'idle' as PullPhase,
    cancel: () => {},
  });
  const cb = useRef(onRefresh);
  cb.current = onRefresh;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = (p: number) => {
      st.current.pull = p;
      setPull(p);
    };
    const setPh = (p: PullPhase) => {
      st.current.phase = p;
      setPhase(p);
    };
    const springTo = (to: number, done?: () => void) => {
      st.current.cancel();
      st.current.cancel = spring(st.current.pull, to, { stiffness: 220, damping: 24 }, set, done);
    };
    const start = (y: number) => {
      if (el.scrollTop > 0 || st.current.phase !== 'idle') return;
      st.current.y0 = y;
    };
    const move = (y: number, e?: Event) => {
      const s = st.current;
      if (s.y0 == null) return;
      const dy = y - s.y0;
      if (dy <= 0 && s.phase !== 'drag') {
        s.y0 = null;
        return;
      }
      if (e && e.cancelable) e.preventDefault();
      if (s.phase !== 'drag') setPh('drag');
      set(140 * (1 - Math.exp(-Math.max(0, dy) / 160)));
    };
    const end = () => {
      const s = st.current;
      if (s.y0 == null) return;
      s.y0 = null;
      if (s.phase !== 'drag') return;
      if (s.pull >= THRESH) {
        setPh('loading');
        springTo(92);
        navigator.vibrate?.(10);
        cb.current().then(() => {
          setPh('success');
          setTimeout(() => springTo(0, () => setPh('idle')), 900);
        });
      } else springTo(0, () => setPh('idle'));
    };
    const ts = (e: TouchEvent) => start(e.touches[0].clientY);
    const tm = (e: TouchEvent) => move(e.touches[0].clientY, e);
    const md = (e: MouseEvent) => start(e.clientY);
    const mm = (e: MouseEvent) => {
      if (e.buttons) move(e.clientY);
    };
    el.addEventListener('touchstart', ts, { passive: true });
    el.addEventListener('touchmove', tm, { passive: false });
    el.addEventListener('touchend', end);
    el.addEventListener('mousedown', md);
    window.addEventListener('mousemove', mm);
    window.addEventListener('mouseup', end);
    return () => {
      st.current.cancel();
      el.removeEventListener('touchstart', ts);
      el.removeEventListener('touchmove', tm);
      el.removeEventListener('touchend', end);
      el.removeEventListener('mousedown', md);
      window.removeEventListener('mousemove', mm);
      window.removeEventListener('mouseup', end);
    };
  }, []);
  return { ref, pull, phase, progress: Math.min(1, pull / THRESH) };
}
