import { TabScreen } from '../common';
import { ListRow } from '../../ui/ListRow';
import { Plane, Bus, Train, Bed, Sim, Chevron } from '../../design/icons';
import { useDemo } from '../../demo/store';
import { useNav } from '../../nav/Navigator';
import { dayMonth } from '../../lib/format';

export function TravelTab() {
  const nav = useNav();
  const txns = useDemo((s) => s.txns);
  const trips = txns.filter(
    (t) => (t.kind === 'flight' || t.kind === 'bus') && t.status !== 'failed',
  );
  const upcoming = trips.filter(
    (t) => t.kind === 'bus' || Number(t.detail.Date) >= Date.now() - 86_400_000,
  );
  return (
    <TabScreen title="Travel">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14 }}>
        {[
          {
            l: 'Flights',
            s: 'Domestic now, international soon',
            I: Plane,
            go: { name: 'flights' },
          },
          {
            l: 'Bus',
            s: 'ABC, GUO, God is Good',
            I: Bus,
            go: { name: 'service', params: { key: 'bus' } },
            soon: true,
          },
        ].map((x) => (
          <button
            key={x.l}
            className="card"
            onClick={(e) => nav.push(x.go, { from: e.currentTarget.getBoundingClientRect() })}
            style={{
              textAlign: 'left',
              cursor: 'pointer',
              color: 'var(--ink)',
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
              padding: 16,
              minHeight: 132,
              position: 'relative',
            }}
          >
            <span className="row-icon">
              <x.I size={20} />
            </span>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 17, fontWeight: 600 }}>{x.l}</span>
              <span className="muted" style={{ fontSize: 12 }}>
                {x.s}
              </span>
            </span>
            {x.soon && (
              <span className="soon" style={{ position: 'absolute', top: 16, right: 14 }}>
                Soon
              </span>
            )}
          </button>
        ))}
      </div>
      <div style={{ marginTop: 8 }}>
        <ListRow
          icon={<Train size={18} />}
          title="Train"
          sub="Lagos–Ibadan, Abuja–Kaduna, Warri–Itakpe"
          soon
          chevron
          onClick={() => nav.push({ name: 'service', params: { key: 'train' } })}
        />
        <ListRow
          icon={<Bed size={18} />}
          title="Hotels"
          sub="Lagos and Abuja to start"
          soon
          chevron
          onClick={() => nav.push({ name: 'service', params: { key: 'hotels' } })}
        />
        <ListRow
          icon={<Sim size={18} />}
          title="Travel eSIM"
          sub="Data in 140 countries"
          soon
          chevron
          onClick={() => nav.push({ name: 'service', params: { key: 'esim' } })}
        />
      </div>
      <div className="section-h">
        <h2>Your trips</h2>
      </div>
      {upcoming.length === 0 && (
        <p className="muted" style={{ fontSize: 14 }}>
          No trips yet. Book a flight and it shows up here.
        </p>
      )}
      {upcoming.map((t) => (
        <button
          key={t.id}
          className="card"
          onClick={() => nav.push({ name: 'trip', params: { txnId: t.id } })}
          style={{
            width: '100%',
            marginBottom: 10,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            cursor: 'pointer',
            color: 'var(--ink)',
            textAlign: 'left',
          }}
        >
          <span className="row-icon">
            {t.kind === 'flight' ? <Plane size={18} /> : <Bus size={18} />}
          </span>
          <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontWeight: 600 }}>
              {t.kind === 'flight' ? `${t.detail.FromCity} → ${t.detail.ToCity}` : t.meta}
            </span>
            <span className="muted" style={{ fontSize: 13 }}>
              {t.kind === 'flight'
                ? `${dayMonth(Number(t.detail.Date))} · ${t.detail.Departs} · ${t.title}`
                : `${t.title} · ${t.detail.Departs}`}
            </span>
          </span>
          {t.status === 'pending' ? (
            <span className="amber" style={{ fontSize: 12 }}>
              Pending
            </span>
          ) : (
            <Chevron size={18} className="row-chev" />
          )}
        </button>
      ))}
    </TabScreen>
  );
}
