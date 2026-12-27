import {
  Home as HomeI,
  ArrowUp,
  Pay,
  Clock,
  Travel,
  Store,
  Me,
  Chart,
  Box,
  Tag,
  Wallet,
  Swap,
  Plus,
} from '../../design/icons';
import { Mark } from '../../design/Mark';
import { OrbitBg } from '../../design/OrbitBg';
import { Button } from '../../ui/Button';
import { useDemo } from '../../demo/store';
import { formatNaira } from '../../lib/money';
import { CUSTOMER_SECTIONS, VENDOR_SECTIONS, type Section } from '../../nav/sections';
import type { Mode } from '../../nav/routes';

export const SECTION_ICON: Record<Section, typeof HomeI> = {
  home: HomeI,
  transfer: ArrowUp,
  pay: Pay,
  activity: Clock,
  travel: Travel,
  store: Store,
  me: Me,
  'v-overview': Chart,
  'v-orders': Box,
  'v-products': Tag,
  'v-payouts': Wallet,
};

export interface NavProps {
  mode: Mode;
  section: Section;
  onGo(s: Section): void;
  onMode(m: Mode): void;
  onAddMoney(): void;
}

export function Sidebar({ mode, section, onGo, onMode, onAddMoney }: NavProps) {
  const list = mode === 'vendor' ? VENDOR_SECTIONS : CUSTOMER_SECTIONS;
  const balance = useDemo((s) => s.balance);
  const shop = useDemo((s) => s.vendor.name);
  return (
    <div className="ws-side">
      <OrbitBg faint height="45%" />
      <div className="ws-brand">
        <Mark width={30} />
        <span>{mode === 'vendor' ? shop : 'HyBills'}</span>
      </div>
      <nav aria-label="Sections" className="ws-nav">
        {list.map((s) => {
          const I = SECTION_ICON[s.id];
          return (
            <button
              key={s.id}
              className="ws-nav-item"
              aria-current={s.id === section ? 'page' : undefined}
              onClick={() => onGo(s.id)}
            >
              <I size={19} />
              <span>{s.label}</span>
            </button>
          );
        })}
        {mode === 'vendor' && (
          <button className="ws-nav-item ws-nav-foot" onClick={() => onMode('customer')}>
            <Swap size={19} />
            <span>Switch to personal</span>
          </button>
        )}
      </nav>
      {mode === 'customer' && (
        <div className="ws-wallet">
          <span className="muted" style={{ fontSize: 12 }}>
            Wallet
          </span>
          <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: -0.4 }}>
            {formatNaira(balance)}
          </span>
          <Button block style={{ height: 40, fontSize: 14, marginTop: 6 }} onClick={onAddMoney}>
            <Plus size={16} strokeWidth={2} />
            Add money
          </Button>
        </div>
      )}
    </div>
  );
}

export function Rail({ mode, section, onGo, onMode }: NavProps) {
  const list = mode === 'vendor' ? VENDOR_SECTIONS : CUSTOMER_SECTIONS;
  return (
    <div className="ws-rail">
      <div className="ws-brand">
        <Mark width={30} />
      </div>
      <nav aria-label="Sections" className="ws-nav">
        {list.map((s) => {
          const I = SECTION_ICON[s.id];
          return (
            <button
              key={s.id}
              className="ws-nav-item"
              aria-label={s.label}
              title={s.label}
              aria-current={s.id === section ? 'page' : undefined}
              onClick={() => onGo(s.id)}
            >
              <I size={21} />
            </button>
          );
        })}
        {mode === 'vendor' && (
          <button
            className="ws-nav-item ws-nav-foot"
            aria-label="Switch to personal"
            title="Switch to personal"
            onClick={() => onMode('customer')}
          >
            <Swap size={21} />
          </button>
        )}
      </nav>
    </div>
  );
}
