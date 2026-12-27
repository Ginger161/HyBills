import { useMemo } from 'react';
import { Page } from './parts';
import { useDemo } from '../../demo/store';
import { formatNaira } from '../../lib/money';

/** The seeded shops. Tolu's Gadgets has a live payout balance; the others show shipped sales less commission. */
export function OpsVendors() {
  const products = useDemo((s) => s.products),
    orders = useDemo((s) => s.orders),
    vendor = useDemo((s) => s.vendor),
    pct = useDemo((s) => s.fees.storeCommissionPct);
  const rows = useMemo(
    () =>
      [...new Set(products.map((p) => p.vendor))].map((name) => {
        const mine = orders.filter((o) => o.vendor === name);
        const sales = mine.reduce((a, o) => a + o.total, 0);
        const shipped = mine
          .filter((o) => o.status === 'fulfilled')
          .reduce((a, o) => a + o.total, 0);
        return {
          name,
          products: products.filter((p) => p.vendor === name).length,
          orders: mine.length,
          sales,
          available:
            name === vendor.name ? vendor.available : Math.round(shipped * (1 - pct / 100)),
        };
      }),
    [products, orders, vendor, pct],
  );
  return (
    <Page title="Vendors" sub={`Shops selling on HyBills. Commission is ${pct}%.`}>
      <div className="ops-table-wrap" tabIndex={0} role="region" aria-label="Vendors table">
        <table className="ops-table">
          <thead>
            <tr>
              <th>Shop</th>
              <th style={{ textAlign: 'right' }}>Products</th>
              <th style={{ textAlign: 'right' }}>Orders</th>
              <th style={{ textAlign: 'right' }}>Sales</th>
              <th style={{ textAlign: 'right' }}>Available payout</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name}>
                <td style={{ fontWeight: 500 }}>{r.name}</td>
                <td style={{ textAlign: 'right' }}>{r.products}</td>
                <td style={{ textAlign: 'right' }}>{r.orders}</td>
                <td style={{ textAlign: 'right', fontWeight: 600 }}>
                  {formatNaira(r.sales, { kobo: false })}
                </td>
                <td style={{ textAlign: 'right' }}>{formatNaira(r.available, { kobo: false })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Page>
  );
}
