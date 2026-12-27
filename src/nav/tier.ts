import { useEffect, useState } from 'react';

export type Tier = 'phone' | 'tablet' | 'desktop';
export const tierFor = (w: number): Tier => (w < 600 ? 'phone' : w < 1280 ? 'tablet' : 'desktop');

const segQuery = '(horizontal-viewport-segments: 2)';
function read() {
  const w = window.innerWidth;
  const tier = tierFor(w);
  return {
    tier,
    width: w,
    sheetDetail: tier === 'tablet' && w < 900,
    segments: !!window.matchMedia?.(segQuery)?.matches,
  };
}

/** Layout tier by window width; `sheetDetail` for portrait tablets; `segments` on unfolded foldables. */
export function useTier() {
  const [s, set] = useState(read);
  useEffect(() => {
    const on = () =>
      set((prev) => {
        const n = read();
        return n.tier === prev.tier &&
          n.sheetDetail === prev.sheetDetail &&
          n.segments === prev.segments &&
          n.width === prev.width
          ? prev
          : n;
      });
    window.addEventListener('resize', on);
    const mq = window.matchMedia?.(segQuery);
    mq?.addEventListener?.('change', on);
    return () => {
      window.removeEventListener('resize', on);
      mq?.removeEventListener?.('change', on);
    };
  }, []);
  return s;
}
