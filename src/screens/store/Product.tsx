import { useRef } from 'react';
import { Screen } from '../common';
import { Button } from '../../ui/Button';
import { Cart, Box, Clock } from '../../design/icons';
import { ProductArt } from './ProductArt';
import { useDemo } from '../../demo/store';
import { useNav, useRoute } from '../../nav/Navigator';
import { formatNaira } from '../../lib/money';
import { prefersReducedMotion } from '../../motion/reduced';

/** Add to cart flies the product image in an arc to the cart, then the badge bumps. */
function flyToCart(from: HTMLElement) {
  const target = document.querySelector('[data-cart-target]') as HTMLElement | null;
  if (!target || prefersReducedMotion() || !from.animate) return;
  const a = from.getBoundingClientRect(),
    b = target.getBoundingClientRect();
  const ghost = from.cloneNode(true) as HTMLElement;
  Object.assign(ghost.style, {
    position: 'fixed',
    left: a.left + 'px',
    top: a.top + 'px',
    width: a.width + 'px',
    height: a.height + 'px',
    zIndex: '9999',
    pointerEvents: 'none',
    borderRadius: '18px',
    overflow: 'hidden',
  });
  document.body.appendChild(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2),
    dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const s = 28 / a.width;
  ghost.animate(
    [
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      {
        transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 120}px) scale(${(1 + s) / 2.2})`,
        opacity: 1,
        offset: 0.5,
      },
      { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0.2 },
    ],
    { duration: 720, easing: 'cubic-bezier(.45,0,.2,1)' },
  ).onfinish = () => ghost.remove();
}

export function Product() {
  const nav = useNav();
  const { params } = useRoute<{ id: string }>();
  const p = useDemo((s) => s.products.find((x) => x.id === params.id));
  const add = useDemo((s) => s.addToCart);
  const inCart = useDemo((s) => s.cart.find((c) => c.productId === params.id)?.qty ?? 0);
  const cartCount = useDemo((s) => s.cart.reduce((a, c) => a + c.qty, 0));
  const art = useRef<HTMLDivElement>(null);
  if (!p) return <Screen title="">{null}</Screen>;
  return (
    <Screen
      title={p.vendor}
      right={
        <button
          data-cart-target
          className="icon-btn bare"
          aria-label={`Cart, ${cartCount} items`}
          onClick={() => nav.push({ name: 'cart' })}
        >
          <Cart size={20} />
          {cartCount > 0 && (
            <span key={cartCount} className="tab-badge" style={{ top: 4, right: 2 }}>
              {cartCount}
            </span>
          )}
        </button>
      }
      footer={
        <div style={{ display: 'flex', gap: 10 }}>
          <Button
            variant="secondary"
            style={{ flex: 1 }}
            disabled={p.stock === 0}
            onClick={() => {
              if (art.current) flyToCart(art.current);
              setTimeout(() => add(p.id), 600);
              navigator.vibrate?.(10);
            }}
          >
            {inCart ? `In cart · ${inCart}` : 'Add to cart'}
          </Button>
          <Button
            style={{ flex: 1 }}
            disabled={p.stock === 0}
            onClick={() => {
              if (!inCart) add(p.id);
              nav.push({ name: 'cart' });
            }}
          >
            Buy now
          </Button>
        </div>
      }
    >
      <div ref={art} style={{ marginTop: 4 }}>
        <ProductArt art={p.art} radius={22} />
      </div>
      <h1 style={{ fontSize: 22, fontWeight: 600, margin: '18px 0 4px', letterSpacing: -0.3 }}>
        {p.title}
      </h1>
      <div style={{ fontSize: 24, fontWeight: 600 }}>{formatNaira(p.price)}</div>
      <p className="muted" style={{ fontSize: 15, lineHeight: 1.55, margin: '12px 0 16px' }}>
        {p.blurb}
      </p>
      <div
        className="card"
        style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '14px 16px' }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
          <Box size={18} style={{ color: 'var(--accent-ink)' }} />
          {p.stock > 5 ? (
            'In stock'
          ) : p.stock > 0 ? (
            <span className="amber">Only {p.stock} left</span>
          ) : (
            <span className="amber">Out of stock</span>
          )}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
          <Clock size={18} style={{ color: 'var(--accent-ink)' }} />
          Delivered in Lagos within 2 days · ₦1,500
        </span>
      </div>
    </Screen>
  );
}
