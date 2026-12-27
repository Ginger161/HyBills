import { act, renderHook } from '@testing-library/react';

let listeners: ((e: { matches: boolean }) => void)[] = [];
let sysDark = true;
beforeEach(() => {
  listeners = [];
  sysDark = true;
  localStorage.clear();
  vi.resetModules();
  window.matchMedia = ((q: string) => ({
    matches: q.includes('dark') ? sysDark : false,
    media: q,
    addEventListener: (_: string, f: (e: { matches: boolean }) => void) => listeners.push(f),
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
});

describe('theme', () => {
  it('resolves system preference', async () => {
    const { resolveTheme } = await import('./theme');
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
  });
  it('keeps a manual choice across reloads', async () => {
    let { useTheme } = await import('./theme');
    const a = renderHook(() => useTheme());
    act(() => a.result.current.setPref('light'));
    a.unmount();
    vi.resetModules();
    ({ useTheme } = await import('./theme'));
    const b = renderHook(() => useTheme());
    expect(b.result.current.pref).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');
  });
  it('follows the system live when set to System', async () => {
    sysDark = false;
    const { useTheme } = await import('./theme');
    renderHook(() => useTheme());
    expect(document.documentElement.dataset.theme).toBe('light');
    act(() => {
      sysDark = true;
      listeners.forEach((f) => f({ matches: true }));
    });
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
