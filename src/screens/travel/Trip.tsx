import { Screen, KV } from '../common';
import { useDemo } from '../../demo/store';
import { useRoute } from '../../nav/Navigator';
import { dayMonth } from '../../lib/format';
import { Button } from '../../ui/Button';
import { useState } from 'react';
import { SoonSheet } from '../../ui/Soon';

function QR({ seed }: { seed: string }) {
  const n = 25;
  let h = [...seed].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5381);
  const cells: [number, number][] = [];
  const finder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      h = (h * 1103515245 + 12345) >>> 0;
      if (!finder(x, y) && (h >> 16) % 2) cells.push([x, y]);
    }
  const F = ({ x, y }: { x: number; y: number }) => (
    <g>
      <rect x={x} y={y} width="7" height="7" fill="#06100C" />
      <rect x={x + 1} y={y + 1} width="5" height="5" fill="#E9F1ED" />
      <rect x={x + 2} y={y + 2} width="3" height="3" fill="#06100C" />
    </g>
  );
  return (
    <svg
      viewBox={`-2 -2 ${n + 4} ${n + 4}`}
      width="168"
      height="168"
      role="img"
      aria-label="Boarding pass QR code"
      style={{ background: '#E9F1ED', borderRadius: 12 }}
    >
      {cells.map(([x, y]) => (
        <rect key={x + '-' + y} x={x} y={y} width="1.02" height="1.02" fill="#06100C" />
      ))}
      <F x={0} y={0} />
      <F x={n - 7} y={0} />
      <F x={0} y={n - 7} />
    </svg>
  );
}

export function Trip() {
  const { params } = useRoute<{ txnId: string }>();
  const t = useDemo((s) => s.txns.find((x) => x.id === params.txnId));
  const [soon, setSoon] = useState(false);
  if (!t) return <Screen title="Trip">{null}</Screen>;
  const flight = t.kind === 'flight';
  return (
    <Screen
      title={flight ? 'Boarding pass' : 'Ticket'}
      footer={
        flight ? (
          <Button block variant="secondary" onClick={() => setSoon(true)}>
            Check in online
          </Button>
        ) : undefined
      }
    >
      <div className="card" style={{ padding: 0, overflow: 'hidden', marginTop: 4 }}>
        <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
            <span className="muted">
              {flight ? `${t.detail.Airline} · ${t.detail.Flight}` : t.title}
            </span>
            <span className={t.status === 'pending' ? 'amber' : 'mint'} style={{ fontWeight: 600 }}>
              {t.status === 'pending' ? 'Awaiting operator' : 'Confirmed'}
            </span>
          </div>
          {flight && (
            <div
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}
            >
              <div>
                <div style={{ fontSize: 34, fontWeight: 600, letterSpacing: -0.8 }}>
                  {t.detail.From}
                </div>
                <div className="muted" style={{ fontSize: 13 }}>
                  {t.detail.FromCity} · {t.detail.Departs}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 34, fontWeight: 600, letterSpacing: -0.8 }}>
                  {t.detail.To}
                </div>
                <div className="muted" style={{ fontSize: 13 }}>
                  {t.detail.ToCity} · {t.detail.Arrives}
                </div>
              </div>
            </div>
          )}
          {!flight && <div style={{ fontSize: 22, fontWeight: 600 }}>{t.meta}</div>}
        </div>
        <div
          style={{
            position: 'relative',
            height: 0,
            borderTop: '1.5px dashed var(--line-strong)',
            margin: '0 14px',
          }}
        >
          <span
            style={{
              position: 'absolute',
              left: -26,
              top: -12,
              width: 24,
              height: 24,
              borderRadius: 12,
              background: 'var(--bg)',
            }}
          />
          <span
            style={{
              position: 'absolute',
              right: -26,
              top: -12,
              width: 24,
              height: 24,
              borderRadius: 12,
              background: 'var(--bg)',
            }}
          />
        </div>
        <div
          style={{
            padding: 18,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <QR seed={t.ref} />
          <span className="mono" style={{ fontSize: 13, letterSpacing: 2 }}>
            {t.detail.Booking ?? t.ref}
          </span>
        </div>
      </div>
      <div style={{ marginTop: 12 }}>
        {flight ? (
          <>
            <KV k="Passenger" v={t.detail.Passenger} />
            <KV k="Date" v={dayMonth(Number(t.detail.Date))} />
            <KV k="Seat" v={t.detail.Seat} />
            <KV k="Gate" v={t.detail.Gate ?? 'Shown at check-in'} />
            <KV k="Boarding" v={'From ' + shift(t.detail.Departs, -40)} />
          </>
        ) : (
          Object.entries(t.detail).map(([k, v]) => <KV key={k} k={k} v={v} />)
        )}
      </div>
      <SoonSheet
        feature="Online check-in"
        blurb="Check in from HyBills 24 hours before you fly, and keep your boarding pass offline."
        open={soon}
        onClose={() => setSoon(false)}
      />
    </Screen>
  );
}
function shift(hhmm: string, mins: number) {
  const [h, m] = hhmm.split(':').map(Number);
  const t = h * 60 + m + mins;
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}
