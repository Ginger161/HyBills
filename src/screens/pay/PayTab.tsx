import { useMemo, useState } from 'react';
import { TabScreen } from '../common';
import { ListRow } from '../../ui/ListRow';
import { Search, Spark } from '../../design/icons';
import { SERVICES, SECTIONS } from './catalog';
import { SvcIcon } from './svcIcon';
import { useNav } from '../../nav/Navigator';

export function PayTab() {
  const nav = useNav();
  const [q, setQ] = useState('');
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s
      ? SERVICES.filter((x) => (x.title + ' ' + x.blurb).toLowerCase().includes(s))
      : SERVICES;
  }, [q]);
  return (
    <TabScreen title="Pay">
      <div style={{ position: 'relative', marginTop: 12 }}>
        <Search
          size={18}
          style={{ position: 'absolute', left: 14, top: 17, color: 'var(--ink-3)' }}
        />
        <input
          className="input"
          aria-label="Search services"
          placeholder="Search bills and services"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ paddingLeft: 42 }}
        />
      </div>
      {!q && (
        <button
          className="card"
          onClick={() => nav.push({ name: 'assistant' })}
          style={{
            marginTop: 14,
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            cursor: 'pointer',
            textAlign: 'left',
            color: 'var(--ink)',
            padding: '14px 16px',
          }}
        >
          <span className="row-icon" style={{ background: 'var(--bg)' }}>
            <Spark size={20} />
          </span>
          <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontWeight: 600 }}>Ask HyBills</span>
            <span className="muted" style={{ fontSize: 13 }}>
              “Buy ₦2,000 MTN airtime for Mum”
            </span>
          </span>
          <span className="soon">Soon</span>
        </button>
      )}
      {SECTIONS.map((sec) => {
        const items = list.filter((s) => s.section === sec);
        if (!items.length) return null;
        return (
          <div key={sec}>
            <div className="section-h">
              <h2>{sec}</h2>
            </div>
            {items.map((s) => (
              <ListRow
                key={s.key}
                icon={<SvcIcon name={s.icon} />}
                title={s.title}
                sub={s.blurb}
                soon={s.level === 2}
                chevron
                onClick={() => nav.push(s.route)}
              />
            ))}
          </div>
        );
      })}
      {q && !list.length && (
        <p className="muted" style={{ textAlign: 'center', marginTop: 40, fontSize: 14 }}>
          No services match “{q}”.
        </p>
      )}
    </TabScreen>
  );
}
