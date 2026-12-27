import { useState, type ComponentType } from 'react';
import { PinPad } from '../../ui/PinPad';
import { Mark } from '../../design/Mark';
import { OrbitBg } from '../../design/OrbitBg';
import { Chart, Doc, Users, Store, Tag, Settings, Shield, More, Back } from '../../design/icons';
import { useTier } from '../../nav/tier';
import { OpsOverview } from './OpsOverview';
import { OpsTransactions } from './OpsTransactions';
import { OpsCustomers } from './OpsCustomers';
import { OpsVendors } from './OpsVendors';
import { OpsPricing } from './OpsPricing';
import { OpsTesting } from './OpsTesting';
import { OpsTeam } from './OpsTeam';
import '../../shell/workspace/workspace.css';
import './ops.css';

type Id = 'overview' | 'transactions' | 'customers' | 'vendors' | 'pricing' | 'testing' | 'team';
const SECTIONS: { id: Id; label: string; I: typeof Chart; C: ComponentType; soon?: boolean }[] = [
  { id: 'overview', label: 'Overview', I: Chart, C: OpsOverview },
  { id: 'transactions', label: 'Transactions', I: Doc, C: OpsTransactions },
  { id: 'customers', label: 'Customers', I: Users, C: OpsCustomers },
  { id: 'vendors', label: 'Vendors', I: Store, C: OpsVendors },
  { id: 'pricing', label: 'Pricing', I: Tag, C: OpsPricing },
  { id: 'testing', label: 'Payment testing', I: Settings, C: OpsTesting },
  { id: 'team', label: 'Team', I: Shield, C: OpsTeam, soon: true },
];
const PHONE_TABS: (Id | 'more')[] = ['overview', 'transactions', 'pricing', 'testing', 'more'];
const OpenApp = () => (
  <a className="ops-open" href="./" target="_blank" rel="noopener">
    Open the app ↗
  </a>
);

/** The owner's operations page at #/owner: PIN 2468, then HyBills Ops. Never shown inside the customer app. */
export function Ops() {
  const [ok, setOk] = useState(() => sessionStorage.getItem('hb-owner') === '1');
  const [sec, setSec] = useState<Id>('overview');
  const [more, setMore] = useState(false);
  const { tier } = useTier();
  if (!ok)
    return (
      <div
        className="own-page"
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 48 }}
      >
        <Mark mode="static" width={96} />
        <div
          style={{
            flex: 1,
            width: '100%',
            maxWidth: 360,
            display: 'flex',
            flexDirection: 'column',
            marginTop: 16,
          }}
        >
          <PinPad
            title="Owner access"
            sub="Enter the owner PIN"
            bio={false}
            check={(p) => p === '2468'}
            onComplete={() => {
              sessionStorage.setItem('hb-owner', '1');
              setOk(true);
            }}
          />
        </div>
        <a href="./" style={{ color: 'var(--ink-2)', fontSize: 14, padding: 12 }}>
          Open the app instead
        </a>
      </div>
    );
  const C = SECTIONS.find((s) => s.id === sec)!.C;
  const item = (s: (typeof SECTIONS)[number], cls = 'ws-nav-item') => (
    <button
      key={s.id}
      className={cls}
      aria-current={s.id === sec && !more ? 'page' : undefined}
      onClick={() => {
        setSec(s.id);
        setMore(false);
      }}
    >
      <s.I size={19} />
      <span style={{ flex: 1 }}>{s.label}</span>
      {s.soon && <span className="soon">Soon</span>}
    </button>
  );

  if (tier === 'phone')
    return (
      <div className="ops ops-phone">
        <header className="ops-top">
          <Mark width={30} />
          <h1>HyBills Ops</h1>
          <OpenApp />
        </header>
        <main className="ops-main">
          {more ? (
            <div className="ops-page">
              <header className="ops-page-h">
                <h2>More</h2>
              </header>
              <nav aria-label="Ops sections" className="ws-nav">
                {SECTIONS.filter((s) => !PHONE_TABS.includes(s.id)).map((s) => item(s))}
              </nav>
            </div>
          ) : (
            <>
              {!PHONE_TABS.includes(sec) && (
                <button
                  className="btn btn-ghost"
                  style={{ margin: '8px 0 0 8px', height: 36, gap: 4 }}
                  onClick={() => setMore(true)}
                >
                  <Back size={18} />
                  More
                </button>
              )}
              <C />
            </>
          )}
        </main>
        <nav
          className="tabbar"
          role="tablist"
          aria-label="Ops tabs"
          style={{ gridTemplateColumns: 'repeat(5, minmax(0,1fr))' }}
        >
          {PHONE_TABS.map((id) => {
            const s = SECTIONS.find((x) => x.id === id),
              I = s?.I ?? More;
            const on = id === 'more' ? more || !PHONE_TABS.includes(sec) : !more && sec === id;
            return (
              <button
                key={id}
                role="tab"
                aria-selected={on}
                className={'tab' + (on ? ' on' : '')}
                onClick={() => (id === 'more' ? setMore(true) : (setSec(id), setMore(false)))}
              >
                <span className="tab-bar" />
                <I size={22} />
                <span>{id === 'more' ? 'More' : id === 'testing' ? 'Testing' : s!.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    );

  return (
    <div className="ops">
      <div className="ws-side">
        <OrbitBg faint height="45%" />
        <div className="ws-brand">
          <Mark width={30} />
          <h1>HyBills Ops</h1>
        </div>
        <nav aria-label="Ops sections" className="ws-nav">
          {SECTIONS.map((s) => item(s))}
        </nav>
        <OpenApp />
      </div>
      <main className="ops-main">
        <C key={sec} />
      </main>
    </div>
  );
}
