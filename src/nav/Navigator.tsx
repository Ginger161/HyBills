import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { CUSTOMER_TABS, VENDOR_TABS, type Mode, type Route, type RouteMap } from './routes';
import { useNavModel, phoneView, type Layer } from './model';
import { sectionOfTab } from './sections';
import { setBackAnimator } from './url';
import { TabBar } from './TabBar';
import { prefersReducedMotion } from '../motion/reduced';
import './nav.css';

interface ShownLayer extends Layer {
  exiting?: boolean;
}
interface NavApi {
  current: Route;
  push(route: Route, opts?: { from?: DOMRect }): void;
  replace(route: Route): void;
  back(): void;
  popTo(name: string): void;
  tab(t: string): void;
  setMode(m: Mode): void;
  mode: Mode;
  activeTab: string;
}
export const NavCtx = createContext<NavApi | null>(null);
export const RouteCtx = createContext<Route>({ name: '' });

export function useNav(): NavApi {
  const v = useContext(NavCtx);
  if (!v) throw new Error('useNav outside Navigator');
  return v;
}
export function useRoute<T = Record<string, unknown>>(): { name: string; params: T } {
  const r = useContext(RouteCtx);
  return { name: r.name, params: (r.params ?? {}) as T };
}

const ENTER_MS = 380,
  MORPH_MS = 500;
const canAnimate = (el: Element | null | undefined): el is HTMLElement =>
  !!el && typeof (el as HTMLElement).animate === 'function' && !prefersReducedMotion();

export function rootFor(mode: Mode, tab: string) {
  const list = mode === 'vendor' ? VENDOR_TABS : CUSTOMER_TABS;
  return (list.find((t) => t.id === tab) ?? list[0]).route;
}

/** The phone shell: tab bar and a sliding stack, rendering the shared navigation model. */
export function Navigator({ routes, overlay }: { routes: RouteMap; overlay?: ReactNode }) {
  const model = useNavModel();
  const { mode } = model;
  const view = phoneView(model);
  const activeTab = view.tab;
  const [tabDir, setTabDir] = useState(0);
  const [exiting, setExiting] = useState<ShownLayer[]>([]);
  const layerEls = useRef(new Map<number, HTMLElement>());
  const rootEl = useRef<HTMLDivElement>(null);

  const rootRoute: Route = { name: rootFor(mode, activeTab) };
  const live = view.layers;
  const stack: ShownLayer[] = [
    ...live,
    ...exiting
      .filter((e) => !live.some((l) => l.key === e.key))
      .map((e) => ({ ...e, exiting: true })),
  ].sort((a, b) => a.key - b.key);
  const current = live.length ? live[live.length - 1].route : rootRoute;
  const liveRef = useRef(live);
  liveRef.current = live;

  const push = useCallback(
    (route: Route, opts?: { from?: DOMRect }) =>
      useNavModel.getState().push(route, { wide: false, from: opts?.from }),
    [],
  );

  const finishExit = useCallback(
    (key: number) => setExiting((s) => s.filter((l) => l.key !== key)),
    [],
  );

  const back = useCallback(() => {
    const s = liveRef.current;
    const top = s[s.length - 1];
    if (!top) {
      useNavModel.getState().back();
      return;
    }
    const el = layerEls.current.get(top.key);
    const under = s.length > 1 ? layerEls.current.get(s[s.length - 2].key) : rootEl.current;
    if (canAnimate(el)) {
      setExiting((x) => [...x, top]);
      if (top.from) {
        const r = top.from,
          p = el.parentElement!.getBoundingClientRect();
        const inset = `inset(${r.top - p.top}px ${p.right - r.right}px ${p.bottom - r.bottom}px ${r.left - p.left}px round 18px)`;
        el.animate([{ clipPath: 'inset(0 0 0 0 round 0px)' }, { clipPath: inset }], {
          duration: 420,
          easing: 'cubic-bezier(.32,.72,0,1)',
          fill: 'forwards',
        });
        const a = el.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 420,
          easing: 'cubic-bezier(.4,0,1,1)',
          fill: 'forwards',
        });
        a.onfinish = () => finishExit(top.key);
      } else {
        const a = el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }], {
          duration: 320,
          easing: 'cubic-bezier(.32,.72,0,1)',
          fill: 'forwards',
        });
        a.onfinish = () => finishExit(top.key);
      }
      if (canAnimate(under) && !top.from)
        under!.animate(
          [
            { transform: 'translateX(-28%)', filter: 'brightness(.6)' },
            { transform: 'translateX(0)', filter: 'brightness(1)' },
          ],
          { duration: 320, easing: 'cubic-bezier(.32,.72,0,1)' },
        );
    }
    useNavModel.getState().back();
  }, [finishExit]);

  const backRef = useRef(back);
  backRef.current = back;
  useEffect(() => {
    setBackAnimator(() => backRef.current());
    return () => setBackAnimator(null);
  }, []);

  const replace = useCallback((route: Route) => useNavModel.getState().replace(route), []);
  const popTo = useCallback((name: string) => useNavModel.getState().popTo(name), []);

  const tab = useCallback(
    (t: string) => {
      const list = (mode === 'vendor' ? VENDOR_TABS : CUSTOMER_TABS).map((x) => x.id as string);
      setTabDir(Math.sign(list.indexOf(t.replace(/^v-/, '')) - list.indexOf(activeTab)));
      setExiting([]);
      useNavModel.getState().go(sectionOfTab(t, mode === 'vendor'), { reset: true });
    },
    [mode, activeTab],
  );

  const setMode = useCallback((m: Mode) => {
    setTabDir(0);
    setExiting([]);
    useNavModel.getState().setMode(m);
  }, []);

  // entering animations
  useLayoutEffect(() => {
    const top = stack[stack.length - 1];
    if (!top || top.exiting) return;
    const el = layerEls.current.get(top.key);
    if (!canAnimate(el) || el.dataset.entered) return;
    el.dataset.entered = '1';
    if (top.from) {
      const r = top.from,
        p = el.parentElement!.getBoundingClientRect();
      const inset = `inset(${r.top - p.top}px ${p.right - r.right}px ${p.bottom - r.bottom}px ${r.left - p.left}px round 18px)`;
      el.animate([{ clipPath: inset }, { clipPath: 'inset(0 0 0 0 round 0px)' }], {
        duration: MORPH_MS,
        easing: 'cubic-bezier(.32,.72,0,1)',
      });
      el.firstElementChild?.animate?.(
        [
          { opacity: 0, transform: 'scale(.96)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        { duration: MORPH_MS, easing: 'cubic-bezier(.2,.8,.2,1)' },
      );
    } else {
      el.animate(
        [
          { transform: 'translateX(100%)', boxShadow: '-20px 0 40px rgba(0,0,0,.0)' },
          { transform: 'translateX(0)', boxShadow: '-20px 0 40px rgba(0,0,0,.45)' },
        ],
        { duration: ENTER_MS, easing: 'cubic-bezier(.32,.72,0,1)' },
      );
      const prev =
        stack.length > 1 ? layerEls.current.get(stack[stack.length - 2].key) : rootEl.current;
      if (canAnimate(prev))
        prev!.animate(
          [
            { transform: 'translateX(0)', filter: 'brightness(1)' },
            { transform: 'translateX(-28%)', filter: 'brightness(.6)' },
          ],
          { duration: ENTER_MS, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'forwards' },
        ).onfinish = function (this: Animation) {
          this.cancel();
        };
    }
  }, [stack]);

  // tab switch slide
  useLayoutEffect(() => {
    if (!tabDir || !canAnimate(rootEl.current)) return;
    rootEl.current.animate(
      [
        { transform: `translateX(${18 * tabDir}px)`, opacity: 0 },
        { transform: 'translateX(0)', opacity: 1 },
      ],
      { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' },
    );
  }, [activeTab, tabDir]);

  const api = useMemo<NavApi>(
    () => ({ current, push, replace, back, popTo, tab, setMode, mode, activeTab }),
    [current, push, replace, back, popTo, tab, setMode, mode, activeTab],
  );
  const Root = routes[rootRoute.name];
  const hideTabs =
    live.length > 0 && !(routes[current.name] as { keepTabs?: boolean } | undefined)?.keepTabs;

  return (
    <NavCtx.Provider value={api}>
      <div className="app">
        <div className="stage">
          <div className="layer" ref={rootEl} key={mode + ':' + activeTab}>
            <RouteCtx.Provider value={rootRoute}>{Root ? <Root /> : null}</RouteCtx.Provider>
          </div>
          {stack.map((l, i) => {
            const C = routes[l.route.name];
            return (
              <div
                key={l.key}
                className="layer"
                style={{ zIndex: 10 + i }}
                aria-hidden={l.exiting || undefined}
                ref={(el) => {
                  if (el) layerEls.current.set(l.key, el);
                  else layerEls.current.delete(l.key);
                }}
              >
                <RouteCtx.Provider value={l.route}>
                  {C ? <C /> : <Missing name={l.route.name} />}
                </RouteCtx.Provider>
              </div>
            );
          })}
          {overlay}
        </div>
        {!hideTabs && <TabBar mode={mode} active={activeTab} onTab={tab} />}
      </div>
    </NavCtx.Provider>
  );
}

function Missing({ name }: { name: string }) {
  return <div style={{ padding: 40, color: 'var(--ink-3)' }}>{name}</div>;
}
