import { Home, Pay, Travel, Store, Me, Chart, Box, Tag, Wallet } from '../design/icons';
import { CUSTOMER_TABS, VENDOR_TABS, type Mode } from './routes';
import { useDemo } from '../demo/store';

const ICONS: Record<string, typeof Home> = {
  home: Home,
  pay: Pay,
  travel: Travel,
  store: Store,
  me: Me,
  overview: Chart,
  orders: Box,
  products: Tag,
  payouts: Wallet,
};

export function TabBar({
  mode,
  active,
  onTab,
}: {
  mode: Mode;
  active: string;
  onTab: (t: string) => void;
}) {
  const tabs = mode === 'vendor' ? VENDOR_TABS : CUSTOMER_TABS;
  const cartCount = useDemo((s) => s.cart.reduce((a, c) => a + c.qty, 0));
  const pendingOrders = useDemo(
    (s) => s.orders.filter((o) => o.vendor === s.vendor.name && o.status === 'pending').length,
  );
  return (
    <nav
      className="tabbar"
      role="tablist"
      style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0,1fr))` }}
    >
      {tabs.map((t) => {
        const I = ICONS[t.id];
        const on = t.id === active;
        const badge = t.id === 'store' ? cartCount : t.id === 'orders' ? pendingOrders : 0;
        return (
          <button
            key={t.id}
            role="tab"
            aria-selected={on}
            aria-label={t.label}
            className={'tab' + (on ? ' on' : '')}
            onClick={() => onTab(t.id)}
          >
            <span className="tab-bar" />
            <span style={{ position: 'relative', display: 'flex' }} data-tab-anchor={t.id}>
              <I size={22} />
              {badge > 0 && (
                <span key={badge} className="tab-badge">
                  {badge}
                </span>
              )}
            </span>
            <span aria-hidden>{t.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
