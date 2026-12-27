import { useEffect, useMemo, useRef, type ComponentType, type ReactNode } from 'react';
import { NavCtx, RouteCtx } from '../../nav/Navigator';
import { useNavModel } from '../../nav/model';
import { useTier } from '../../nav/tier';
import { ALL_SECTIONS, sectionOfTab, type Section } from '../../nav/sections';
import type { Mode, Route, RouteMap } from '../../nav/routes';
import { Sidebar, Rail } from './Sidebar';
import { ListPane, DetailPane, DetailSheet } from './panes';
import { DEFAULT_DETAIL } from './defaults';
import { Home } from '../../screens/home/Home';
import { TabScreen } from '../../screens/common';
import { ActivityBody } from '../../screens/home/Activity';
import { TransferList } from '../../screens/transfer/TransferList';
import { PayTab } from '../../screens/pay/PayTab';
import { TravelTab } from '../../screens/travel/TravelTab';
import { StoreTab } from '../../screens/store/StoreTab';
import { MeTab } from '../../screens/me/MeTab';
import {
  VendorOverview,
  VendorOrders,
  VendorProducts,
  VendorPayoutHistory,
} from '../../screens/vendor/Vendor';
import './workspace.css';

function ActivityList() {
  const top = useNavModel((s) => s.stacks.activity.at(-1)?.route);
  const select = useNavModel((s) => s.select);
  return (
    <TabScreen title="Activity">
      <ActivityBody
        inline
        onOpen={(t) => select({ name: 'receipt', params: { txnId: t.id } })}
        selectedId={top?.name === 'receipt' ? (top.params?.txnId as string) : undefined}
      />
    </TabScreen>
  );
}

const LIST: Record<Section, ComponentType> = {
  home: Home,
  transfer: TransferList,
  pay: PayTab,
  activity: ActivityList,
  travel: TravelTab,
  store: StoreTab,
  me: MeTab,
  'v-overview': VendorOverview,
  'v-orders': VendorOrders,
  'v-products': VendorProducts,
  'v-payouts': VendorPayoutHistory,
};

const isSectionRoute = (r: Route) =>
  (ALL_SECTIONS as string[]).includes(r.name) && !(r.params && Object.keys(r.params).length);

/** The useNav() API for one pane. A pick in the list replaces the detail; a push inside the detail stacks on it. */
function paneApi(kind: 'list' | 'detail', current: Route, mode: Mode, section: Section) {
  const m = () => useNavModel.getState();
  return {
    current,
    mode,
    activeTab: section.replace(/^v-/, ''),
    push(route: Route) {
      if (isSectionRoute(route)) return m().go(route.name as Section, { reset: true });
      if (kind === 'list') m().select(route);
      else m().push(route, { wide: true });
    },
    replace(route: Route) {
      if (m().stacks[m().section].length) m().replace(route);
      else m().select(route);
    },
    back() {
      if (m().stacks[m().section].length) m().back();
    },
    popTo(name: string) {
      m().popTo(name);
    },
    tab(t: string) {
      m().go(sectionOfTab(t, m().mode === 'vendor'));
    },
    setMode(md: Mode) {
      m().setMode(md);
    },
  };
}

/** Tablet, unfolded foldable and desktop: sections on the left, a list pane, and a detail pane beside it. */
export function Workspace({
  variant,
  routes,
  overlay,
}: {
  variant: 'desktop' | 'tablet';
  routes: RouteMap;
  overlay?: ReactNode;
}) {
  const { mode, section, stacks } = useNavModel();
  const { sheetDetail, segments } = useTier();
  const stack = stacks[section];
  const top = stack.at(-1);
  const def = DEFAULT_DETAIL[section];
  const detailRoute: Route | null = top?.route ?? (typeof def === 'object' ? def : null);
  const listApi = useMemo(() => paneApi('list', { name: section }, mode, section), [mode, section]);
  const detailApi = useMemo(
    () => paneApi('detail', detailRoute ?? { name: section }, mode, section),
    [mode, section, detailRoute],
  );
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target instanceof HTMLElement ? e.target : document.body;
      const typing = t.closest('input, textarea, select, [contenteditable="true"]');
      if (e.key === '/' && !typing) {
        const el = root.current?.querySelector<HTMLInputElement>(
          '.ws-detail [data-search], .ws-sheet [data-search], .ws-list [data-search]',
        );
        if (el) {
          e.preventDefault();
          el.focus();
        }
      } else if (e.key === 'Escape') {
        if (document.querySelector('.sheet[role="dialog"]')) return;
        if (useNavModel.getState().stacks[useNavModel.getState().section].length) {
          e.preventDefault();
          useNavModel.getState().back();
        }
      } else if (
        (e.key === 'ArrowDown' || e.key === 'ArrowUp') &&
        !typing &&
        t.closest('.ws-list')
      ) {
        const rows = [...root.current!.querySelectorAll<HTMLElement>('.ws-list [data-row]')];
        if (!rows.length) return;
        const i = rows.indexOf(t.closest('[data-row]') as HTMLElement);
        const n =
          rows[
            Math.max(0, Math.min(rows.length - 1, i < 0 ? 0 : i + (e.key === 'ArrowDown' ? 1 : -1)))
          ];
        e.preventDefault();
        n.focus();
        n.scrollIntoView({ block: 'nearest' });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const List = LIST[section];
  const Def = typeof def === 'function' ? def : null;
  const C = detailRoute ? routes[detailRoute.name] : null;
  const detail = detailRoute ? (
    <RouteCtx.Provider value={detailRoute}>{C ? <C /> : null}</RouteCtx.Provider>
  ) : Def ? (
    <Def />
  ) : null;
  const detailKey = top?.key ?? 'default-' + section;

  const go = (s: Section) => useNavModel.getState().go(s, { reset: s === section });
  const navProps = {
    mode,
    section,
    onGo: go,
    onMode: (m: Mode) => useNavModel.getState().setMode(m),
    onAddMoney: () => listApi.push({ name: 'add-money' }),
  };
  const cls = [
    'ws',
    'ws-' + variant,
    section === 'store' ? 'ws-wide-list' : '',
    sheetDetail ? 'ws-sheetmode' : '',
    segments ? 'ws-seg' : '',
  ].join(' ');

  return (
    <div className={cls} ref={root}>
      {variant === 'desktop' ? <Sidebar {...navProps} /> : <Rail {...navProps} />}
      <NavCtx.Provider value={listApi}>
        <RouteCtx.Provider value={{ name: section }}>
          <ListPane>
            <div className="ws-list-in" key={mode + section}>
              <List />
            </div>
          </ListPane>
        </RouteCtx.Provider>
      </NavCtx.Provider>
      {!sheetDetail && (
        <NavCtx.Provider value={detailApi}>
          <DetailPane depth={stack.length} k={detailKey}>
            {detail}
          </DetailPane>
        </NavCtx.Provider>
      )}
      {sheetDetail && top && (
        <NavCtx.Provider value={detailApi}>
          <DetailSheet
            depth={stack.length}
            k={detailKey}
            onClose={() => useNavModel.getState().go(section, { reset: true })}
          >
            {detail}
          </DetailSheet>
        </NavCtx.Provider>
      )}
      {overlay}
    </div>
  );
}
