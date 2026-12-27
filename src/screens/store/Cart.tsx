import { useState } from 'react';
import { Screen, KV } from '../common';
import { Button } from '../../ui/Button';
import { SlideToPay } from '../../ui/SlideToPay';
import { PinPad } from '../../ui/PinPad';
import { Mark } from '../../design/Mark';
import { Location } from '../../design/icons';
import { ProductArt } from './ProductArt';
import { useDemo } from '../../demo/store';
import { useNav } from '../../nav/Navigator';
import { formatNaira } from '../../lib/money';
import type { Order } from '../../demo/types';

export function Cart() {
  const nav = useNav();
  const cart = useDemo((s) => s.cart);
  const products = useDemo((s) => s.products);
  const delivery = useDemo((s) => s.fees.delivery);
  const balance = useDemo((s) => s.balance);
  const setQty = useDemo((s) => s.setQty);
  const checkout = useDemo((s) => s.checkout);
  const [step, setStep] = useState<'cart' | 'pin' | 'paying' | 'done'>('cart');
  const [orders, setOrders] = useState<Order[]>([]);
  const [err, setErr] = useState('');
  const [paid, setPaid] = useState(0);
  const lines = cart.map((c) => ({ ...c, p: products.find((p) => p.id === c.productId)! }));
  const sub = lines.reduce((a, l) => a + l.p.price * l.qty, 0);
  const total = sub + delivery;
  const pay = async () => {
    setStep('paying');
    setPaid(total);
    try {
      const o = await checkout();
      setOrders(o);
      setStep('done');
      navigator.vibrate?.(20);
    } catch (e) {
      setErr(
        (e as Error).message === 'INSUFFICIENT'
          ? 'Your balance no longer covers this order.'
          : 'Something else is still processing. Try again.',
      );
      setStep('cart');
    }
  };
  if (step === 'pin')
    return (
      <Screen title="" onBack={() => setStep('cart')}>
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: 560, paddingTop: 24 }}>
          <PinPad
            title="Confirm with your PIN"
            sub={`${formatNaira(total)} for your order`}
            check={(p) => p !== '0000'}
            onComplete={pay}
          />
        </div>
      </Screen>
    );
  if (step === 'paying' || step === 'done')
    return (
      <Screen
        title=""
        close
        footer={
          step === 'done' ? (
            <div style={{ display: 'flex', gap: 10 }}>
              <Button variant="secondary" style={{ flex: 1 }} onClick={() => nav.popTo('product')}>
                Keep shopping
              </Button>
              <Button style={{ flex: 1 }} onClick={() => nav.replace({ name: 'orders' })}>
                Track order
              </Button>
            </div>
          ) : undefined
        }
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
            paddingTop: 60,
          }}
        >
          <Mark mode={step === 'done' ? 'success' : 'loading'} width={180} />
          <span
            key={step}
            className="rise-sm"
            style={{ color: step === 'done' ? 'var(--accent-ink)' : 'var(--ink-2)', fontSize: 15 }}
          >
            {step === 'done' ? 'Order placed' : 'Placing your order'}
          </span>
          <span style={{ fontSize: 34, fontWeight: 600, letterSpacing: -1 }}>
            {formatNaira(paid)}
          </span>
          {step === 'done' && (
            <p
              className="muted rise"
              style={{ textAlign: 'center', fontSize: 14, lineHeight: 1.5, margin: '6px 12px 0' }}
            >
              {orders.map((o) => o.id).join(', ')} sent to{' '}
              {[...new Set(orders.map((o) => o.vendor))].join(' and ')}. We’ll tell you when it
              ships.
            </p>
          )}
        </div>
      </Screen>
    );
  return (
    <Screen
      title="Cart"
      footer={
        lines.length ? (
          total <= balance ? (
            <SlideToPay
              enabled
              label={`Slide to pay ${formatNaira(total, { kobo: false })}`}
              onComplete={() => setStep('pin')}
            />
          ) : (
            <Button block onClick={() => nav.push({ name: 'add-money' })}>
              Add {formatNaira(total - balance, { kobo: false })} to continue
            </Button>
          )
        ) : (
          <Button block variant="secondary" onClick={nav.back}>
            Browse the store
          </Button>
        )
      }
    >
      {!lines.length && (
        <p className="muted" style={{ textAlign: 'center', marginTop: 60 }}>
          Your cart is empty.
        </p>
      )}
      {lines.map((l) => (
        <div
          key={l.productId}
          style={{
            display: 'flex',
            gap: 12,
            alignItems: 'center',
            padding: '10px 0',
            borderBottom: '1px solid var(--line)',
          }}
        >
          <ProductArt art={l.p.art} size={64} radius={12} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontWeight: 500, fontSize: 14 }}>{l.p.title}</span>
            <span className="muted" style={{ fontSize: 12 }}>
              {l.p.vendor}
            </span>
            <span style={{ fontWeight: 600, fontSize: 14, marginTop: 2 }}>
              {formatNaira(l.p.price * l.qty)}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              className="icon-btn"
              style={{ width: 36, height: 36, borderRadius: 12 }}
              aria-label="One fewer"
              onClick={() => setQty(l.productId, l.qty - 1)}
            >
              −
            </button>
            <span className="mono" style={{ minWidth: 14, textAlign: 'center', fontWeight: 600 }}>
              {l.qty}
            </span>
            <button
              className="icon-btn"
              style={{ width: 36, height: 36, borderRadius: 12 }}
              aria-label="One more"
              onClick={() => setQty(l.productId, Math.min(l.p.stock, l.qty + 1))}
            >
              +
            </button>
          </div>
        </div>
      ))}
      {lines.length > 0 && (
        <>
          <div
            className="card"
            style={{
              marginTop: 16,
              display: 'flex',
              gap: 12,
              alignItems: 'center',
              padding: '12px 14px',
            }}
          >
            <Location size={20} style={{ color: 'var(--accent-ink)' }} />
            <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
              <span style={{ fontSize: 14, fontWeight: 500 }}>12 Allen Avenue, Ikeja</span>
              <span className="muted" style={{ fontSize: 12 }}>
                Tolu Adebayo · 0803 412 7781
              </span>
            </span>
          </div>
          <div style={{ marginTop: 8 }}>
            <KV k="Items" v={formatNaira(sub)} />
            <KV k="Delivery" v={formatNaira(delivery)} />
            <KV k="Total" v={formatNaira(total)} />
            <KV k="Paid from" v={`Wallet · ${formatNaira(balance)}`} />
          </div>
          {err && (
            <p className="amber" style={{ fontSize: 13 }}>
              {err}
            </p>
          )}
        </>
      )}
    </Screen>
  );
}
