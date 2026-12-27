import { TabScreen } from '../common';
import { ListRow } from '../../ui/ListRow';
import {
  Box,
  Clock,
  Shield,
  Bank,
  Lock,
  Bell,
  Help,
  Users,
  Store,
  Doc,
  Logout,
  Chevron,
  Eye,
} from '../../design/icons';
import { useNav } from '../../nav/Navigator';

export function MeTab() {
  const nav = useNav();
  const go = (name: string, params?: Record<string, unknown>) => () => nav.push({ name, params });
  return (
    <TabScreen title="Me">
      <button
        className="card"
        onClick={go('profile')}
        style={{
          width: '100%',
          marginTop: 14,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          textAlign: 'left',
          color: 'var(--ink)',
          cursor: 'pointer',
        }}
      >
        <span
          style={{
            width: 52,
            height: 52,
            borderRadius: 16,
            background: 'var(--raised-2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--accent-ink)',
          }}
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          >
            <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
            <path d="M4.5 20.5c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5" />
          </svg>
        </span>
        <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
          <span style={{ fontSize: 17, fontWeight: 600 }}>Tolu Adebayo</span>
          <span className="muted" style={{ fontSize: 13 }}>
            0803 412 7781 · <span className="mint">Level 2 verified</span>
          </span>
        </span>
        <Chevron size={18} className="row-chev" />
      </button>

      <button
        className="card"
        onClick={() => nav.setMode('vendor')}
        style={{
          width: '100%',
          marginTop: 12,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          textAlign: 'left',
          color: 'var(--ink)',
          cursor: 'pointer',
          borderColor: 'var(--line-strong)',
        }}
      >
        <span className="row-icon">
          <Store size={18} />
        </span>
        <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontWeight: 600 }}>Switch to Tolu’s Gadgets</span>
          <span className="muted" style={{ fontSize: 13 }}>
            Your shop on the HyBills Store
          </span>
        </span>
        <Chevron size={18} className="row-chev" />
      </button>

      <div className="section-h">
        <h2>Money</h2>
      </div>
      <ListRow
        icon={<Clock size={18} />}
        title="Activity"
        sub="Every payment, top-up and refund"
        chevron
        onClick={go('activity')}
      />
      <ListRow
        icon={<Box size={18} />}
        title="Your orders"
        sub="Store purchases and delivery"
        chevron
        onClick={go('orders')}
      />
      <ListRow
        icon={<Bank size={18} />}
        title="Banks and cards"
        sub="GTBank ••• 4410 and 2 more"
        chevron
        onClick={go('service', { key: 'banks' })}
      />
      <div className="section-h">
        <h2>Account</h2>
      </div>
      <ListRow
        icon={<Shield size={18} />}
        title="Verification"
        sub="Level 2 · up to ₦500,000 a day"
        chevron
        onClick={go('service', { key: 'verification' })}
      />
      <ListRow
        icon={<Lock size={18} />}
        title="Security"
        sub="PIN, fingerprint, devices"
        chevron
        onClick={go('security')}
      />
      <ListRow
        icon={<Bell size={18} />}
        title="Notifications"
        sub="What we tell you, and how"
        chevron
        onClick={go('notif-settings')}
      />
      <ListRow
        icon={<Eye size={18} />}
        title="Appearance"
        sub="System, light or dark"
        chevron
        onClick={go('appearance')}
      />
      <ListRow
        icon={<Users size={18} />}
        title="Invite friends"
        sub="You both get ₦500"
        soon
        chevron
        onClick={go('service', { key: 'referrals' })}
      />
      <div className="section-h">
        <h2>Help</h2>
      </div>
      <ListRow
        icon={<Help size={18} />}
        title="Help and support"
        sub="Chat with us, any time"
        chevron
        onClick={go('support')}
      />
      <ListRow icon={<Doc size={18} />} title="Terms and privacy" chevron onClick={go('legal')} />
      <ListRow
        icon={<Logout size={18} />}
        title="Sign out"
        onClick={() => {
          sessionStorage.setItem('hb-launched', '1');
          location.reload();
        }}
      />
      <p className="faint" style={{ fontSize: 12, textAlign: 'center', margin: '24px 0 0' }}>
        HyBills · preview build · More than just bills
      </p>
    </TabScreen>
  );
}
