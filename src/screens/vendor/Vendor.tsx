import { useMemo, useState } from 'react';
import { TabScreen, Screen, KV } from '../common';
import { Button } from '../../ui/Button';
import { ListRow } from '../../ui/ListRow';
import { Odometer } from '../../ui/Odometer';
import { Bank, Plus, Chevron, Swap } from '../../design/icons';
import { SalesChart } from './SalesChart';
import { ProductArt } from '../store/ProductArt';
import { StatusTrack } from '../store/Orders';
import { useDemo } from '../../demo/store';
import { useNav, useRoute } from '../../nav/Navigator';
import { formatNaira } from '../../lib/money';
import { when, dayMonth } from '../../lib/format';
import type { Order } from '../../demo/types';

const DAY = 86_400_000;
function useMine() {
  const name = useDemo((s) => s.vendor.name);
  const all = useDemo((s) => s.orders);
  return useMemo(() => all.filter((o) => o.vendor === name), [all, name]);
}
const SwitchBack = () => {
  const nav = useNav();
  return (
    <button
      className="chip"
      onClick={() => nav.setMode('customer')}
      style={{ display: 'flex', alignItems: 'center', gap: 6 }}
    >
      <Swap size={14} />
      Personal
    </button>
  );
};

export function VendorOverview() {
  const nav = useNav();
  const mine = useMine();
  const available = useDemo((s) => s.vendor.available);
  const days = useMemo(() => {
    const t0 = new Date();
    t0.setHours(0, 0, 0, 0);
    const arr = Array(30).fill(0);
    for (const o of mine) {
      const d = Math.floor((t0.getTime() + DAY - o.at) / DAY);
      if (d >= 0 && d < 30) arr[29 - d] += o.total;
    }
    return arr;
  }, [mine]);
  const pending = mine.filter((o) => o.status === 'pending').length;
  const today = mine.filter((o) => o.at >= Date.now() - (Date.now() % DAY)).length;
  return (
    <TabScreen title="Tolu’s Gadgets" right={<SwitchBack />}>
      <div className="card" style={{ marginTop: 14 }}>
        <SalesChart days={days} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
        <button
          className="card"
          onClick={() => nav.tab('v-orders')}
          style={{
            textAlign: 'left',
            color: 'var(--ink)',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          <span className="muted" style={{ fontSize: 12 }}>
            To pack
          </span>
          <span style={{ fontSize: 24, fontWeight: 600 }}>{pending}</span>
          <span className={pending ? 'amber' : 'faint'} style={{ fontSize: 12 }}>
            {pending ? 'Buyers are waiting' : 'All caught up'}
          </span>
        </button>
        <button
          className="card"
          onClick={() => nav.tab('v-payouts')}
          style={{
            textAlign: 'left',
            color: 'var(--ink)',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          <span className="muted" style={{ fontSize: 12 }}>
            Ready to pay out
          </span>
          <span style={{ fontSize: 24, fontWeight: 600 }}>
            {formatNaira(available, { kobo: false })}
          </span>
          <span className="faint" style={{ fontSize: 12 }}>
            {today} order{today === 1 ? '' : 's'} today
          </span>
        </button>
      </div>
      <div className="section-h">
        <h2>Latest orders</h2>
        <button
          className="btn btn-ghost"
          style={{ height: 32, fontSize: 13 }}
          onClick={() => nav.tab('v-orders')}
        >
          See all
        </button>
      </div>
      {mine.slice(0, 4).map((o) => (
        <OrderLine key={o.id} o={o} />
      ))}
    </TabScreen>
  );
}

function OrderLine({ o }: { o: Order }) {
  const nav = useNav();
  const art = useDemo((s) => s.products.find((p) => p.id === o.productId)?.art ?? '');
  return (
    <button
      data-row
      onClick={() => nav.push({ name: 'v-order', params: { id: o.id } })}
      style={{
        width: '100%',
        display: 'flex',
        gap: 12,
        alignItems: 'center',
        padding: '10px 0',
        border: 0,
        borderBottom: '1px solid var(--line)',
        background: 'transparent',
        color: 'var(--ink)',
        textAlign: 'left',
        cursor: 'pointer',
      }}
    >
      <ProductArt art={art} size={44} radius={10} />
      <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span style={{ fontSize: 14, fontWeight: 500 }}>
          {o.title}
          {o.qty > 1 ? ` × ${o.qty}` : ''}
        </span>
        <span className="muted" style={{ fontSize: 12 }}>
          {o.buyer} · {o.city} · {when(o.at)}
        </span>
      </span>
      <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
        <span style={{ fontSize: 14, fontWeight: 600 }}>
          {formatNaira(o.total, { kobo: false })}
        </span>
        <span
          style={{
            fontSize: 11,
            color:
              o.status === 'pending'
                ? 'var(--amber-ink)'
                : o.status === 'processing'
                  ? 'var(--ink-2)'
                  : 'var(--accent-ink)',
          }}
        >
          {o.status === 'pending' ? 'New' : o.status === 'processing' ? 'Packing' : 'Shipped'}
        </span>
      </span>
    </button>
  );
}

export function VendorOrders() {
  const nav = useNav();
  const mine = useMine();
  const advance = useDemo((s) => s.advanceOrder);
  const [f, setF] = useState<'open' | 'done'>('open');
  const list = mine.filter((o) => (f === 'open') === (o.status !== 'fulfilled')).slice(0, 30);
  return (
    <TabScreen title="Orders" right={<SwitchBack />}>
      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <button className="chip" aria-pressed={f === 'open'} onClick={() => setF('open')}>
          To fulfil · {mine.filter((o) => o.status !== 'fulfilled').length}
        </button>
        <button className="chip" aria-pressed={f === 'done'} onClick={() => setF('done')}>
          Shipped
        </button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
        {list.map((o) => (
          <div
            key={o.id}
            className="card"
            style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 10,
              }}
            >
              <button
                data-row
                onClick={() => nav.push({ name: 'v-order', params: { id: o.id } })}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                  border: 0,
                  background: 'transparent',
                  padding: 0,
                  color: 'var(--ink)',
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <span style={{ fontSize: 15, fontWeight: 500 }}>
                  {o.title}
                  {o.qty > 1 ? ` × ${o.qty}` : ''}
                </span>
                <span className="muted" style={{ fontSize: 12 }}>
                  {o.id} · {o.buyer}, {o.city} · {formatNaira(o.total, { kobo: false })}
                </span>
              </button>
              {o.status !== 'fulfilled' && (
                <button
                  className="btn btn-secondary"
                  style={{ height: 36, fontSize: 13, padding: '0 12px', flex: 'none' }}
                  onClick={() => {
                    advance(o.id);
                    navigator.vibrate?.(10);
                  }}
                >
                  {o.status === 'pending' ? 'Start packing' : 'Mark shipped'}
                </button>
              )}
            </div>
            <StatusTrack status={o.status} />
          </div>
        ))}
        {!list.length && (
          <p className="muted" style={{ textAlign: 'center', marginTop: 30 }}>
            {f === 'open' ? 'Nothing to fulfil. Nice.' : 'No shipped orders yet.'}
          </p>
        )}
      </div>
    </TabScreen>
  );
}

export function VendorProducts() {
  const nav = useNav();
  const name = useDemo((s) => s.vendor.name);
  const all = useDemo((s) => s.products);
  const mine = useMemo(() => all.filter((p) => p.vendor === name), [all, name]);
  return (
    <TabScreen title="Products" right={<SwitchBack />}>
      <Button
        block
        variant="secondary"
        style={{ marginTop: 12 }}
        onClick={() => nav.push({ name: 'service', params: { key: 'add-product' } })}
      >
        <Plus size={18} /> Add a product
      </Button>
      <div style={{ marginTop: 8 }}>
        {mine.map((p) => (
          <button
            key={p.id}
            onClick={() => nav.push({ name: 'service', params: { key: 'add-product' } })}
            style={{
              width: '100%',
              display: 'flex',
              gap: 12,
              alignItems: 'center',
              padding: '12px 0',
              borderBottom: '1px solid var(--line)',
              background: 'transparent',
              border: 0,
              borderBottomStyle: 'solid',
              color: 'var(--ink)',
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            <ProductArt art={p.art} size={56} radius={12} />
            <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 14, fontWeight: 500 }}>{p.title}</span>
              <span
                style={{ fontSize: 12, color: p.stock < 8 ? 'var(--amber-ink)' : 'var(--ink-2)' }}
              >
                {p.stock} in stock{p.stock < 8 ? ' · running low' : ''}
              </span>
            </span>
            <span style={{ fontSize: 14, fontWeight: 600 }}>
              {formatNaira(p.price, { kobo: false })}
            </span>
            <Chevron size={16} className="row-chev" />
          </button>
        ))}
      </div>
    </TabScreen>
  );
}

export function PayoutCard() {
  const v = useDemo((s) => s.vendor);
  const fee = useDemo((s) => s.fees.payoutFee);
  const withdraw = useDemo((s) => s.withdrawPayout);
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [sent, setSent] = useState(0);
  const go = async () => {
    setSent(v.available);
    setState('sending');
    try {
      await withdraw();
      setState('sent');
      navigator.vibrate?.(20);
    } catch {
      setState('idle');
    }
  };
  return (
    <>
      <div
        className="card"
        style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 14 }}
      >
        <span className="muted" style={{ fontSize: 12 }}>
          Available to pay out
        </span>
        <span style={{ fontWeight: 600 }}>
          <Odometer kobo={v.available} size={34} />
        </span>
        <div
          style={{
            position: 'relative',
            height: 56,
            marginLeft: 6,
            borderLeft: '2px dashed var(--line)',
            paddingLeft: 16,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          {state === 'sending' && (
            <span
              className="sweep"
              style={{
                position: 'absolute',
                left: -7,
                top: -6,
                width: 12,
                height: 12,
                borderRadius: 6,
                background: 'var(--mint)',
                boxShadow: '0 0 0 4px rgba(138,226,185,.18)',
                animationIterationCount: 'infinite',
              }}
            />
          )}
          <span className="faint" style={{ fontSize: 12 }}>
            {state === 'sending'
              ? 'Sending to your bank…'
              : state === 'sent'
                ? 'Sent. Usually lands in minutes.'
                : fee
                  ? `${formatNaira(fee)} payout fee`
                  : 'Free payouts, any time'}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="row-icon">
            <Bank size={18} />
          </span>
          <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
            <span style={{ fontSize: 14, fontWeight: 500 }}>
              {v.settlement.bank} ••• {v.settlement.last4}
            </span>
            <span className="muted" style={{ fontSize: 12 }}>
              Settlement account
            </span>
          </span>
          {state === 'sent' && (
            <span className="rise mint" style={{ fontSize: 13, fontWeight: 600 }}>
              +{formatNaira(sent, { kobo: false })} on the way
            </span>
          )}
        </div>
        <Button block disabled={v.available <= 0 || state === 'sending'} onClick={go}>
          {state === 'sending'
            ? 'Sending…'
            : v.available <= 0
              ? 'Nothing to pay out yet'
              : `Pay out ${formatNaira(v.available, { kobo: false })}`}
        </Button>
      </div>
    </>
  );
}

function PayoutHistory() {
  const v = useDemo((s) => s.vendor);
  return (
    <>
      <div className="section-h">
        <h2>History</h2>
      </div>
      {v.payouts.map((p) => (
        <ListRow
          key={p.id}
          icon={<Bank size={18} />}
          title={formatNaira(p.amount)}
          sub={`${dayMonth(p.at)} · ${p.id}`}
          end={
            <span className="mint" style={{ fontSize: 12 }}>
              Paid
            </span>
          }
        />
      ))}
      <p className="faint" style={{ fontSize: 12, marginTop: 12 }}>
        Sales settle here once an order is marked shipped, less the store commission.
      </p>
    </>
  );
}

export function VendorPayouts() {
  return (
    <TabScreen title="Payouts" right={<SwitchBack />}>
      <PayoutCard />
      <PayoutHistory />
    </TabScreen>
  );
}
/** Workspace list pane: history only; the card sits in the detail pane. */
export function VendorPayoutHistory() {
  return (
    <TabScreen title="Payouts" right={<SwitchBack />}>
      <PayoutHistory />
    </TabScreen>
  );
}

export function VendorOrder() {
  const { params } = useRoute<{ id?: string }>();
  const mine = useMine();
  const advance = useDemo((s) => s.advanceOrder);
  const o = mine.find((x) => x.id === params.id) ?? mine[0];
  const art = useDemo((s) => s.products.find((p) => p.id === o?.productId)?.art ?? '');
  if (!o)
    return (
      <Screen title="Order">
        <p className="muted">No orders yet.</p>
      </Screen>
    );
  return (
    <Screen
      title={o.id}
      footer={
        o.status !== 'fulfilled' && (
          <Button
            block
            onClick={() => {
              advance(o.id);
              navigator.vibrate?.(10);
            }}
          >
            {o.status === 'pending' ? 'Start packing' : 'Mark shipped'}
          </Button>
        )
      }
    >
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', margin: '8px 0 20px' }}>
        <ProductArt art={art} size={72} radius={16} />
        <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 18, fontWeight: 600 }}>
            {o.title}
            {o.qty > 1 ? ` × ${o.qty}` : ''}
          </span>
          <span className="muted" style={{ fontSize: 13 }}>
            {o.buyer} · {o.city} · {when(o.at)}
          </span>
        </span>
      </div>
      <StatusTrack status={o.status} />
      <div style={{ marginTop: 20 }}>
        <KV k="Order total" v={formatNaira(o.total)} />
        <KV k="Buyer" v={o.buyer} />
        <KV k="Ship to" v={o.city} />
      </div>
    </Screen>
  );
}
