import { create } from 'zustand';
import { useEffect } from 'react';

export type ThemePref = 'system' | 'light' | 'dark';
const KEY = 'hb-theme';
const META: Record<'light' | 'dark', string> = { light: '#F3F6F4', dark: '#06100C' };

export function resolveTheme(pref: ThemePref, systemDark: boolean): 'light' | 'dark' {
  return pref === 'system' ? (systemDark ? 'dark' : 'light') : pref;
}
const readPref = (): ThemePref => {
  const v = localStorage.getItem(KEY);
  return v === 'light' || v === 'dark' ? v : 'system';
};
const mq = () => window.matchMedia?.('(prefers-color-scheme: dark)');

const useStore = create<{ pref: ThemePref; systemDark: boolean }>(() => ({
  pref: readPref(),
  systemDark: mq()?.matches ?? true,
}));

export function applyTheme(t: 'light' | 'dark') {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META[t]);
}

let watching = false;
function watchSystem() {
  if (watching) return;
  watching = true;
  mq()?.addEventListener?.('change', (e) => useStore.setState({ systemDark: e.matches }));
}

/** Theme preference (saved) and the resolved theme, applied to <html data-theme>. */
export function useTheme() {
  const { pref, systemDark } = useStore();
  const resolved = resolveTheme(pref, systemDark);
  watchSystem();
  applyTheme(resolved);
  useEffect(() => applyTheme(resolved), [resolved]);
  return {
    pref,
    resolved,
    setPref: (p: ThemePref) => {
      localStorage.setItem(KEY, p);
      useStore.setState({ pref: p });
    },
  };
}

/** Call once before first render to avoid a flash of the wrong theme. */
export function initTheme() {
  watchSystem();
  applyTheme(resolveTheme(readPref(), mq()?.matches ?? true));
  useStore.subscribe((s) => applyTheme(resolveTheme(s.pref, s.systemDark)));
}
