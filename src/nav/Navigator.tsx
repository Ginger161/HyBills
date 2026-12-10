import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { CUSTOMER_TABS, VENDOR_TABS, type Mode, type Route, type RouteMap } from './routes'
import { TabBar } from './TabBar'
import { prefersReducedMotion } from '../motion/reduced'
import './nav.css'

interface Layer { key: number; route: Route; from?: DOMRect; exiting?: boolean }
interface NavApi {
  current: Route
  push(route: Route, opts?: { from?: DOMRect }): void
  replace(route: Route): void
  back(): void
  popTo(name: string): void
  tab(t: string): void
  setMode(m: Mode): void
  mode: Mode
  activeTab: string
}
const NavCtx = createContext<NavApi | null>(null)
const RouteCtx = createContext<Route>({ name: '' })

export function useNav(): NavApi { const v = useContext(NavCtx); if (!v) throw new Error('useNav outside Navigator'); return v }
export function useRoute<T = Record<string, unknown>>(): { name: string; params: T } { const r = useContext(RouteCtx); return { name: r.name, params: (r.params ?? {}) as T } }

const ENTER_MS = 380, MORPH_MS = 500
let keySeq = 1
const canAnimate = (el: Element | null | undefined): el is HTMLElement => !!el && typeof (el as HTMLElement).animate === 'function' && !prefersReducedMotion()

function rootFor(mode: Mode, tab: string) {
  const list = mode === 'vendor' ? VENDOR_TABS : CUSTOMER_TABS
  return (list.find(t => t.id === tab) ?? list[0]).route
}

export function Navigator({ routes, initialMode = 'customer', overlay, devStart, devParams }: { routes: RouteMap; initialMode?: Mode; overlay?: ReactNode; devStart?: string; devParams?: string }) {
  const [mode, setModeState] = useState<Mode>(initialMode)
  const [activeTab, setActiveTab] = useState<string>(() => CUSTOMER_TABS.find(t => t.route === devStart)?.id ?? (initialMode === 'vendor' ? 'overview' : 'home'))
  const [tabDir, setTabDir] = useState(0)
  const [stack, setStack] = useState<Layer[]>(() => devStart && !CUSTOMER_TABS.some(t => t.route === devStart) && !VENDOR_TABS.some(t => t.route === devStart) ? [{ key: keySeq++, route: { name: devStart, params: devParams ? JSON.parse(devParams) : undefined } }] : [])
  const stackRef = useRef(stack); stackRef.current = stack
  const layerEls = useRef(new Map<number, HTMLElement>())
  const rootEl = useRef<HTMLDivElement>(null)

  const rootRoute: Route = { name: rootFor(mode, activeTab) }
  const live = stack.filter(l => !l.exiting)
  const current = live.length ? live[live.length - 1].route : rootRoute

  const push = useCallback((route: Route, opts?: { from?: DOMRect }) => {
    setStack(s => [...s, { key: keySeq++, route, from: opts?.from }])
    try { history.pushState({ hb: true }, '') } catch { /* ignore */ }
  }, [])

  const finishExit = useCallback((key: number) => setStack(s => s.filter(l => l.key !== key)), [])

  const back = useCallback(() => {
    const s = stackRef.current.filter(l => !l.exiting)
    const top = s[s.length - 1]; if (!top) return
    const el = layerEls.current.get(top.key)
    const under = s.length > 1 ? layerEls.current.get(s[s.length - 2].key) : rootEl.current
    if (canAnimate(el)) {
      setStack(st => st.map(l => l.key === top.key ? { ...l, exiting: true } : l))
      if (top.from) {
        const r = top.from, p = el.parentElement!.getBoundingClientRect()
        const inset = `inset(${r.top - p.top}px ${p.right - r.right}px ${p.bottom - r.bottom}px ${r.left - p.left}px round 18px)`
        el.animate([{ clipPath: 'inset(0 0 0 0 round 0px)' }, { clipPath: inset }], { duration: 420, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'forwards' })
        const a = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' })
        a.onfinish = () => finishExit(top.key)
      } else {
        const a = el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }], { duration: 320, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'forwards' })
        a.onfinish = () => finishExit(top.key)
      }
      if (canAnimate(under) && !top.from) under!.animate([{ transform: 'translateX(-28%)', filter: 'brightness(.6)' }, { transform: 'translateX(0)', filter: 'brightness(1)' }], { duration: 320, easing: 'cubic-bezier(.32,.72,0,1)' })
    } else {
      setStack(st => st.filter(l => l.key !== top.key))
    }
  }, [finishExit])

  const backRef = useRef(back); backRef.current = back
  useEffect(() => {
    const onPop = () => backRef.current()
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const replace = useCallback((route: Route) => setStack(s => s.length ? [...s.slice(0, -1), { key: keySeq++, route }] : [{ key: keySeq++, route }]), [])
  const popTo = useCallback((name: string) => setStack(s => { const i = s.map(l => l.route.name).lastIndexOf(name); return i < 0 ? [] : s.slice(0, i + 1) }), [])

  const tab = useCallback((t: string) => {
    const list = (mode === 'vendor' ? VENDOR_TABS : CUSTOMER_TABS).map(x => x.id as string)
    setTabDir(Math.sign(list.indexOf(t) - list.indexOf(activeTab)))
    setActiveTab(t); setStack([])
  }, [mode, activeTab])

  const setMode = useCallback((m: Mode) => { setModeState(m); setActiveTab(m === 'vendor' ? 'overview' : 'home'); setTabDir(0); setStack([]) }, [])

  // entering animations
  useLayoutEffect(() => {
    const top = stack[stack.length - 1]; if (!top || top.exiting) return
    const el = layerEls.current.get(top.key); if (!canAnimate(el) || el.dataset.entered) return
    el.dataset.entered = '1'
    if (top.from) {
      const r = top.from, p = el.parentElement!.getBoundingClientRect()
      const inset = `inset(${r.top - p.top}px ${p.right - r.right}px ${p.bottom - r.bottom}px ${r.left - p.left}px round 18px)`
      el.animate([{ clipPath: inset }, { clipPath: 'inset(0 0 0 0 round 0px)' }], { duration: MORPH_MS, easing: 'cubic-bezier(.32,.72,0,1)' })
      el.firstElementChild?.animate?.([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'scale(1)' }], { duration: MORPH_MS, easing: 'cubic-bezier(.2,.8,.2,1)' })
    } else {
      el.animate([{ transform: 'translateX(100%)', boxShadow: '-20px 0 40px rgba(0,0,0,.0)' }, { transform: 'translateX(0)', boxShadow: '-20px 0 40px rgba(0,0,0,.45)' }], { duration: ENTER_MS, easing: 'cubic-bezier(.32,.72,0,1)' })
      const prev = stack.length > 1 ? layerEls.current.get(stack[stack.length - 2].key) : rootEl.current
      if (canAnimate(prev)) prev!.animate([{ transform: 'translateX(0)', filter: 'brightness(1)' }, { transform: 'translateX(-28%)', filter: 'brightness(.6)' }], { duration: ENTER_MS, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'forwards' }).onfinish = function (this: Animation) { this.cancel() }
    }
  }, [stack])

  // tab switch slide
  useLayoutEffect(() => {
    if (!tabDir || !canAnimate(rootEl.current)) return
    rootEl.current.animate([{ transform: `translateX(${18 * tabDir}px)`, opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' })
  }, [activeTab, tabDir])

  const api = useMemo<NavApi>(() => ({ current, push, replace, back, popTo, tab, setMode, mode, activeTab }), [current, push, replace, back, popTo, tab, setMode, mode, activeTab])
  const Root = routes[rootRoute.name]
  const hideTabs = live.length > 0 && !(routes[current.name] as { keepTabs?: boolean } | undefined)?.keepTabs

  return (
    <NavCtx.Provider value={api}>
      <div className="app">
        <div className="stage">
          <div className="layer" ref={rootEl} key={mode + ':' + activeTab}>
            <RouteCtx.Provider value={rootRoute}>{Root ? <Root /> : null}</RouteCtx.Provider>
          </div>
          {stack.map(l => {
            const C = routes[l.route.name]
            return (
              <div key={l.key} className="layer" style={{ zIndex: 10 + l.key }} aria-hidden={l.exiting || undefined}
                ref={el => { if (el) layerEls.current.set(l.key, el); else layerEls.current.delete(l.key) }}>
                <RouteCtx.Provider value={l.route}>{C ? <C /> : <Missing name={l.route.name} />}</RouteCtx.Provider>
              </div>
            )
          })}
          {overlay}
        </div>
        {!hideTabs && <TabBar mode={mode} active={activeTab} onTab={tab} />}
      </div>
    </NavCtx.Provider>
  )
}

function Missing({ name }: { name: string }) {
  return <div style={{ padding: 40, color: 'var(--ink-3)' }}>{name}</div>
}
