import { create } from 'zustand';
import type { Mode, Route } from './routes';
import { ALL_SECTIONS, ROUTE_SECTION, isPhoneTab, phoneTabOf, type Section } from './sections';

export interface Layer {
  key: number;
  route: Route;
  from?: DOMRect;
}
type Stacks = Record<Section, Layer[]>;
let keySeq = 1;
const emptyStacks = () => Object.fromEntries(ALL_SECTIONS.map((s) => [s, []])) as unknown as Stacks;

interface NavState {
  mode: Mode;
  section: Section;
  stacks: Stacks;
  push(route: Route, opts: { wide: boolean; from?: DOMRect }): void;
  back(): void;
  select(route: Route): void;
  replace(route: Route): void;
  popTo(name: string): void;
  go(section: Section, opts?: { reset?: boolean }): void;
  setMode(m: Mode): void;
  restore(h: { section: Section; top?: Route }): void;
  followUrl(h: { section: Section; top?: Route }): void;
  reset(): void;
}

const initial = () => ({
  mode: 'customer' as Mode,
  section: 'home' as Section,
  stacks: emptyStacks(),
});

/** One navigation model for every screen size: the section and a route stack per section. Shells only render it. */
export const useNavModel = create<NavState>((set, get) => ({
  ...initial(),
  push(route, { wide, from }) {
    const layer = { key: keySeq++, route, from };
    const { section, stacks } = get();
    const target = ROUTE_SECTION[route.name];
    if (wide && target && target !== section && !target.startsWith('v-')) {
      set({ section: target, stacks: { ...stacks, [target]: [layer] } });
      return;
    }
    set({ stacks: { ...stacks, [section]: [...stacks[section], layer] } });
  },
  /** A pick from the list pane: it replaces what the detail pane shows (in the owning section, if the route has one). */
  select(route) {
    const { section, stacks } = get();
    const target = ROUTE_SECTION[route.name];
    const to = target && target !== section && !target.startsWith('v-') ? target : section;
    set({ section: to, stacks: { ...stacks, [to]: [{ key: keySeq++, route }] } });
  },
  back() {
    const { section, stacks } = get();
    if (!stacks[section].length) {
      if (!isPhoneTab(section)) set({ section: 'home' });
      return;
    }
    set({ stacks: { ...stacks, [section]: stacks[section].slice(0, -1) } });
  },
  replace(route) {
    const { section, stacks } = get();
    const s = stacks[section];
    set({ stacks: { ...stacks, [section]: [...s.slice(0, -1), { key: keySeq++, route }] } });
  },
  popTo(name) {
    const { section, stacks } = get();
    const s = stacks[section];
    const i = s.map((l) => l.route.name).lastIndexOf(name);
    set({ stacks: { ...stacks, [section]: i < 0 ? [] : s.slice(0, i + 1) } });
  },
  go(section, opts) {
    const { stacks } = get();
    set({ section, stacks: opts?.reset ? { ...stacks, [section]: [] } : stacks });
  },
  setMode(mode) {
    set({ mode, section: mode === 'vendor' ? 'v-overview' : 'home', stacks: emptyStacks() });
  },
  restore({ section, top }) {
    const mode: Mode = section.startsWith('v-') ? 'vendor' : 'customer';
    set({
      mode,
      section,
      stacks: { ...get().stacks, [section]: top ? [{ key: keySeq++, route: top }] : [] },
    });
  },
  /** Browser back/forward: show what the URL names, keeping the screens under it when they are already open. */
  followUrl({ section, top }) {
    const mode: Mode = section.startsWith('v-') ? 'vendor' : 'customer';
    const st = get();
    const cur = st.mode === mode ? st.stacks : emptyStacks();
    const own = cur[section];
    let next: Layer[] = [];
    if (top) {
      const i = own.map((l) => sameRoute(l.route, top)).lastIndexOf(true);
      next = i >= 0 ? own.slice(0, i + 1) : [{ key: keySeq++, route: top }];
    }
    set({ mode, section, stacks: { ...cur, [section]: next } });
  },
  reset() {
    set(initial());
  },
}));

const norm = (p?: Record<string, unknown>) => JSON.stringify(p && Object.keys(p).length ? p : {});
export const sameRoute = (a: Route, b: Route) =>
  a.name === b.name && norm(a.params) === norm(b.params);

const SECTION_KEY = -1000;
/** What the phone shows: the tab, and the layers above that tab's root. */
export function phoneView(s: Pick<NavState, 'section' | 'stacks'>): {
  tab: string;
  layers: Layer[];
} {
  const tab = phoneTabOf(s.section);
  const own = s.stacks[s.section];
  if (isPhoneTab(s.section) || own[0]?.route.name === s.section) return { tab, layers: own };
  return {
    tab,
    layers: [
      { key: SECTION_KEY - ALL_SECTIONS.indexOf(s.section), route: { name: s.section } },
      ...own,
    ],
  };
}

export function toHash(s: Pick<NavState, 'section' | 'stacks'>): string {
  const top = s.stacks[s.section].at(-1)?.route;
  return (
    '#/' +
    s.section +
    (top
      ? '/' +
        top.name +
        (top.params && Object.keys(top.params).length
          ? '?p=' + encodeURIComponent(JSON.stringify(top.params))
          : '')
      : '')
  );
}
export function fromHash(h: string): { section: Section; top?: Route } | null {
  const m = h.match(/^#\/([a-z-]+)(?:\/([a-z-]+))?(?:\?p=(.*))?$/);
  if (!m || !(ALL_SECTIONS as string[]).includes(m[1])) return null;
  let params: Record<string, unknown> | undefined;
  try {
    params = m[3] ? JSON.parse(decodeURIComponent(m[3])) : undefined;
  } catch {
    params = undefined;
  }
  return { section: m[1] as Section, top: m[2] ? { name: m[2], params } : undefined };
}
