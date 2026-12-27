import { useMemo, useState } from 'react';
import { Page } from './parts';
import { useDemo } from '../../demo/store';
import { formatNaira } from '../../lib/money';
import { when } from '../../lib/format';
import { searchTxns, ANY_FILTERS, type TxnFilters } from '../../lib/search';
import { TYPE_CHIPS } from '../../screens/home/ActivityFilters';
import { Hl } from '../../screens/home/Activity';
import { Search } from '../../design/icons';
import type { Txn } from '../../demo/types';

const STATUS = (t: Txn) =>
  t.kind === 'refund'
    ? ['Refund', 'var(--accent-ink)']
    : t.status === 'success'
      ? ['Successful', 'var(--accent-ink)']
      : t.status === 'pending'
        ? ['Pending', 'var(--amber-ink)']
        : ['Failed', 'var(--amber-ink)'];

export function TxnTable({ txns, q = '' }: { txns: Txn[]; q?: string }) {
  if (!txns.length)
    return (
      <p className="muted" style={{ fontSize: 14 }}>
        No transactions match.
      </p>
    );
  return (
    <div className="ops-table-wrap" tabIndex={0} role="region" aria-label="Transactions table">
      <table className="ops-table">
        <thead>
          <tr>
            <th>When</th>
            <th>Description</th>
            <th>Type</th>
            <th>Status</th>
            <th style={{ textAlign: 'right' }}>Amount</th>
            <th style={{ textAlign: 'right' }}>Fee</th>
            <th>Reference</th>
          </tr>
        </thead>
        <tbody>
          {txns.map((t) => {
            const [l, c] = STATUS(t);
            return (
              <tr key={t.id}>
                <td className="muted">{when(t.at)}</td>
                <td>
                  <Hl text={t.title} q={q} />
                  <div className="faint" style={{ fontSize: 12 }}>
                    <Hl text={t.meta} q={q} />
                  </div>
                </td>
                <td className="muted" style={{ textTransform: 'capitalize' }}>
                  {t.kind}
                </td>
                <td style={{ color: c }}>{l}</td>
                <td
                  style={{
                    textAlign: 'right',
                    fontWeight: 600,
                    color: t.amount > 0 ? 'var(--accent-ink)' : undefined,
                  }}
                >
                  {t.amount > 0 ? '+' : '−'}
                  {formatNaira(Math.abs(t.amount))}
                </td>
                <td style={{ textAlign: 'right' }} className="muted">
                  {t.fee ? formatNaira(t.fee) : '—'}
                </td>
                <td className="muted mono" style={{ fontSize: 12 }}>
                  {t.ref}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const SELECTS: { k: 'date' | 'amount' | 'status'; l: string; o: [string, string][] }[] = [
  {
    k: 'date',
    l: 'Date',
    o: [
      ['any', 'Any time'],
      ['today', 'Today'],
      ['7d', 'Last 7 days'],
      ['30d', 'Last 30 days'],
      ['month', 'This month'],
      ['lastMonth', 'Last month'],
    ],
  },
  {
    k: 'amount',
    l: 'Amount',
    o: [
      ['any', 'Any amount'],
      ['lt5k', 'Under ₦5,000'],
      ['5to50k', '₦5,000–₦50,000'],
      ['gt50k', 'Over ₦50,000'],
    ],
  },
  {
    k: 'status',
    l: 'Status',
    o: [
      ['any', 'Any status'],
      ['success', 'Successful'],
      ['pending', 'Pending'],
      ['failed', 'Failed or refunded'],
    ],
  },
];

export function OpsTransactions() {
  const txns = useDemo((s) => s.txns);
  const [q, setQ] = useState('');
  const [f, setF] = useState<TxnFilters>({ ...ANY_FILTERS });
  const r = useMemo(() => searchTxns(txns, q, f, Date.now()), [txns, q, f]);
  return (
    <Page
      title="Transactions"
      sub="Every payment in this preview, with the same search customers get."
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: 420 }}>
          <Search
            size={18}
            style={{ position: 'absolute', left: 14, top: 13, color: 'var(--ink-3)' }}
          />
          <input
            className="input"
            type="search"
            aria-label="Search transactions"
            placeholder="Names, amounts, references"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{ paddingLeft: 42, height: 44 }}
          />
        </div>
        {SELECTS.map((s) => (
          <select
            key={s.k}
            className="ops-select"
            aria-label={s.l}
            value={f[s.k]}
            onChange={(e) => setF({ ...f, [s.k]: e.target.value })}
          >
            {s.o.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {TYPE_CHIPS.map(([k, l]) => (
          <button
            key={k}
            className="chip"
            aria-pressed={f.type === k}
            onClick={() => setF({ ...f, type: k })}
          >
            {l}
          </button>
        ))}
      </div>
      <p className="muted" style={{ fontSize: 13, margin: 0 }} aria-live="polite">
        {r.results.length} result{r.results.length === 1 ? '' : 's'} ·{' '}
        {formatNaira(r.out, { kobo: false })} out · {formatNaira(r.in, { kobo: false })} in
      </p>
      <TxnTable txns={r.results} q={q} />
    </Page>
  );
}
