import { create } from 'zustand';
import { ANY_FILTERS, type TxnFilters } from '../../lib/search';

const RKEY = 'hb-recent-searches';
const readRecent = (): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(RKEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 5) : [];
  } catch {
    return [];
  }
};

interface ActivityState {
  query: string;
  filters: TxnFilters;
  recent: string[];
  setQuery(q: string): void;
  setFilter<K extends keyof TxnFilters>(k: K, v: TxnFilters[K]): void;
  clear(): void;
  remember(q: string): void;
}
/** Search and filters live outside the screen, so they survive a resize or unfold. */
export const useActivity = create<ActivityState>((set) => ({
  query: '',
  filters: { ...ANY_FILTERS },
  recent: readRecent(),
  setQuery: (query) => set({ query }),
  setFilter: (k, v) => set((s) => ({ filters: { ...s.filters, [k]: v } })),
  clear: () => set({ query: '', filters: { ...ANY_FILTERS } }),
  remember: (q) =>
    set((s) => {
      const t = q.trim();
      if (t.length < 2) return {};
      const recent = [t, ...s.recent.filter((r) => r.toLowerCase() !== t.toLowerCase())].slice(
        0,
        5,
      );
      try {
        localStorage.setItem(RKEY, JSON.stringify(recent));
      } catch {
        /* ignore */
      }
      return { recent };
    }),
}));
