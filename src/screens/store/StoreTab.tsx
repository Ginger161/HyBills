import { usePane } from '../../shell/workspace/panes';
import { useMemo, useState } from 'react';
import { TabScreen } from '../common';
import { Search, Cart } from '../../design/icons';
import { ProductArt } from './ProductArt';
import { useDemo } from '../../demo/store';
import { useNav } from '../../nav/Navigator';
import { formatNaira } from '../../lib/money';

const CATS = ['All', 'Electronics', 'Fashion', 'Home', 'Groceries'];

export function StoreTab() {
  const pane = usePane();
  const nav = useNav();
  const products = useDemo((s) => s.products);
  const cart = useDemo((s) => s.cart.reduce((a, c) => a + c.qty, 0));
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const vendors = useMemo(
    () =>
      [...new Set(products.map((p) => p.vendor))].map((v) => ({
        v,
        n: products.filter((p) => p.vendor === v).length,
        art: products.find((p) => p.vendor === v)!.art,
      })),
    [products],
  );
  const list = products.filter(
    (p) =>
      (cat === 'All' || p.category === cat) &&
      (!q || (p.title + p.vendor).toLowerCase().includes(q.toLowerCase())),
  );
  return (
    <TabScreen
      title="Store"
      right={
        <button
          className="icon-btn"
          data-cart-target
          aria-label={`Cart, ${cart} items`}
          onClick={() => nav.push({ name: 'cart' })}
        >
          <Cart size={20} />
          {cart > 0 && (
            <span key={cart} className="tab-badge" style={{ top: 4, right: 4 }}>
              {cart}
            </span>
          )}
        </button>
      }
    >
      <div style={{ position: 'relative', marginTop: 12 }}>
        <Search
          size={18}
          style={{ position: 'absolute', left: 14, top: 17, color: 'var(--ink-3)' }}
        />
        <input
          className="input"
          placeholder="Search the store"
          aria-label="Search the store"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ paddingLeft: 42 }}
        />
      </div>
      <div
        style={{
          display: 'flex',
          gap: 8,
          overflowX: 'auto',
          margin: '14px -20px 0',
          padding: '0 20px',
        }}
      >
        {CATS.map((c) => (
          <button key={c} className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>
      {!q && cat === 'All' && (
        <>
          <div className="section-h">
            <h2>Shops on HyBills</h2>
          </div>
          <div
            tabIndex={0}
            role="region"
            aria-label="Shops on HyBills"
            style={{
              display: 'flex',
              gap: 10,
              overflowX: 'auto',
              margin: '0 -20px',
              padding: '0 20px 2px',
            }}
          >
            {vendors.map((v) => (
              <div
                key={v.v}
                className="card"
                style={{
                  minWidth: 150,
                  padding: 12,
                  display: 'flex',
                  gap: 10,
                  alignItems: 'center',
                }}
              >
                <ProductArt art={v.art} size={40} radius={10} />
                <span style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <span style={{ fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap' }}>{v.v}</span>
                  <span className="muted" style={{ fontSize: 12 }}>
                    {v.n} products
                  </span>
                </span>
              </div>
            ))}
          </div>
        </>
      )}
      <div className="section-h">
        <h2>{q ? `Results for “${q}”` : cat === 'All' ? 'Popular this week' : cat}</h2>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: pane.list ? 'repeat(auto-fill, minmax(168px, 1fr))' : '1fr 1fr',
          gap: pane.list ? 18 : 12,
        }}
      >
        {list.map((p) => (
          <button
            key={p.id}
            onClick={() => nav.push({ name: 'product', params: { id: p.id } })}
            style={{
              border: 0,
              background: 'transparent',
              padding: 0,
              textAlign: 'left',
              color: 'var(--ink)',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
            className="quick"
          >
            <ProductArt art={p.art} />
            <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 14, fontWeight: 500, lineHeight: 1.3 }}>{p.title}</span>
              <span className="muted" style={{ fontSize: 12 }}>
                {p.vendor}
              </span>
              <span style={{ fontSize: 15, fontWeight: 600, marginTop: 2 }}>
                {formatNaira(p.price, { kobo: false })}
              </span>
            </span>
          </button>
        ))}
      </div>
      {!list.length && (
        <p className="muted" style={{ textAlign: 'center', marginTop: 30, fontSize: 14 }}>
          No products match. Try another word.
        </p>
      )}
    </TabScreen>
  );
}
