import { useMemo } from 'react';
import { Screen } from '../common';
import { ProductArt } from './ProductArt';
import { useDemo } from '../../demo/store';
import { formatNaira } from '../../lib/money';
import { when } from '../../lib/format';
import type { Order } from '../../demo/types';

const STAGES: Order['status'][] = ['pending', 'processing', 'fulfilled'];
const LABEL = { pending: 'Order placed', processing: 'Being packed', fulfilled: 'On its way' };

export function StatusTrack({ status }: { status: Order['status'] }) {
  const i = STAGES.indexOf(status);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ position: 'relative', height: 14, display: 'flex', alignItems: 'center' }}>
        <div
          style={{
            position: 'absolute',
            left: 6,
            right: 6,
            height: 2,
            background: 'var(--line-strong)',
            borderRadius: 1,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 6,
            height: 2,
            background: 'var(--mint)',
            borderRadius: 1,
            width: `calc(${i * 50}% - ${i * 6}px)`,
            transition: 'width .7s cubic-bezier(.32,.72,0,1)',
          }}
        />
        {STAGES.map((s, k) => (
          <span
            key={s}
            style={{
              position: 'absolute',
              left: `calc(${k * 50}% - ${k * 7}px)`,
              width: 14,
              height: 14,
              borderRadius: 7,
              background: k <= i ? 'var(--mint)' : 'var(--bg)',
              border: `2px solid ${k <= i ? 'var(--mint)' : 'var(--line-strong)'}`,
              transition: 'background-color .3s .4s, border-color .3s .4s',
            }}
          />
        ))}
        <span
          style={{
            position: 'absolute',
            left: `calc(${i * 50}% - ${i * 7}px - 4px)`,
            width: 22,
            height: 22,
            borderRadius: 11,
            border: '2px solid var(--mint)',
            opacity: 0.35,
            transition: 'left .7s cubic-bezier(.32,.72,0,1)',
          }}
        />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
        {STAGES.map((s, k) => (
          <span
            key={s}
            style={{ color: k <= i ? 'var(--ink)' : 'var(--ink-3)', transition: 'color .3s' }}
          >
            {LABEL[s]}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Orders() {
  const all = useDemo((s) => s.orders);
  const orders = useMemo(() => all.filter((o) => o.buyer === 'Tolu A.'), [all]);
  const products = useDemo((s) => s.products);
  return (
    <Screen title="Your orders">
      {!orders.length && (
        <p className="muted" style={{ textAlign: 'center', marginTop: 60 }}>
          No orders yet.
        </p>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 4 }}>
        {orders.map((o) => (
          <div
            key={o.id}
            className="card"
            style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
          >
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <ProductArt
                art={products.find((p) => p.id === o.productId)?.art ?? ''}
                size={52}
                radius={10}
              />
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span style={{ fontWeight: 500, fontSize: 14 }}>
                  {o.title}
                  {o.qty > 1 ? ` × ${o.qty}` : ''}
                </span>
                <span className="muted" style={{ fontSize: 12 }}>
                  {o.vendor} · {o.id} · {when(o.at)}
                </span>
              </span>
              <span style={{ fontWeight: 600, fontSize: 14 }}>
                {formatNaira(o.total, { kobo: false })}
              </span>
            </div>
            <StatusTrack status={o.status} />
          </div>
        ))}
      </div>
      {orders.length > 0 && (
        <p className="faint" style={{ fontSize: 12, marginTop: 16 }}>
          Status updates come straight from the shop. Switch to Tolu’s Gadgets in Me to move an
          order along.
        </p>
      )}
    </Screen>
  );
}
