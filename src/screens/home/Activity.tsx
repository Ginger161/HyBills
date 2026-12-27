import { useMemo, useRef, useState } from 'react';
import { Screen } from '../common';
import { ListRow } from '../../ui/ListRow';
import { Sheet } from '../../ui/Sheet';
import { Button } from '../../ui/Button';
import { SoonSheet } from '../../ui/Soon';
import { Search, Close, Settings, Doc } from '../../design/icons';
import { useDemo } from '../../demo/store';
import { useNav } from '../../nav/Navigator';
import { formatNaira } from '../../lib/money';
import { when, monthLabel } from '../../lib/format';
import { TxnIcon } from '../../lib/txnIcon';
import { searchTxns, highlight, activeFilterCount, ANY_FILTERS } from '../../lib/search';
import { useActivity } from './activityState';
import { FilterGroups, CompactFilters, TYPE_CHIPS } from './ActivityFilters';
import type { Txn } from '../../demo/types';

const DAY = 86_400_000;
function groupLabel(at: number, now: number) {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const d = Math.floor((today.getTime() + DAY - 1 - at) / DAY);
  if (at >= today.getTime()) return 'Today';
  if (d <= 1) return 'Yesterday';
  if (d < 7)
    return new Date(at).toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
    });
  return monthLabel(at);
}

export function Hl({ text, q }: { text: string; q: string }) {
  return (
    <>
      {highlight(text, q).map((p, i) =>
        p.hit ? (
          <mark
            key={i}
            style={{
              background: 'color-mix(in srgb, var(--accent-ink) 22%, transparent)',
              color: 'inherit',
              borderRadius: 3,
              padding: '0 1px',
            }}
          >
            {p.text}
          </mark>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </>
  );
}

/** Search, filters and grouped results. `inline` shows the date/amount/status filters in place (workspace) instead of a sheet. */
export function ActivityBody({
  inline = false,
  onOpen,
  selectedId,
}: {
  inline?: boolean;
  onOpen?: (t: Txn) => void;
  selectedId?: string;
}) {
  const nav = useNav();
  const txns = useDemo((s) => s.txns);
  const { query, filters, recent, setQuery, setFilter, clear, remember } = useActivity();
  const [focus, setFocus] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [soon, setSoon] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const now = Date.now();
  const {
    results,
    out,
    in: inn,
  } = useMemo(() => searchTxns(txns, query, filters, now), [txns, query, filters]); // eslint-disable-line react-hooks/exhaustive-deps
  const groups = useMemo(() => {
    const g: { label: string; items: Txn[] }[] = [];
    for (const t of results) {
      const l = groupLabel(t.at, now);
      const x = g.find((y) => y.label === l);
      if (x) x.items.push(t);
      else g.push({ label: l, items: [t] });
    }
    return g;
  }, [results]); // eslint-disable-line react-hooks/exhaustive-deps
  const count = activeFilterCount(filters);
  const filtered = !!query.trim() || count > 0 || filters.type !== 'all';
  const open = (t: Txn) => {
    remember(query);
    onOpen ? onOpen(t) : nav.push({ name: 'receipt', params: { txnId: t.id } });
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search
            size={18}
            style={{ position: 'absolute', left: 14, top: 17, color: 'var(--ink-3)' }}
          />
          <input
            ref={input}
            data-search
            className="input"
            type="search"
            aria-label="Search activity"
            placeholder="Search names, amounts, references"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocus(true)}
            onBlur={() => setTimeout(() => setFocus(false), 150)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') remember(query);
            }}
            style={{ paddingLeft: 42, paddingRight: query ? 42 : 16 }}
          />
          {query && (
            <button
              className="icon-btn bare"
              aria-label="Clear search"
              onClick={() => {
                setQuery('');
                input.current?.focus();
              }}
              style={{ position: 'absolute', right: 2, top: 4 }}
            >
              <Close size={16} />
            </button>
          )}
        </div>
        {!inline && (
          <button
            className="icon-btn"
            aria-label={`Filters${count ? `, ${count} on` : ''}`}
            onClick={() => setSheet(true)}
            style={{ width: 52, height: 52, borderRadius: 14, position: 'relative', flex: 'none' }}
          >
            <Settings size={20} />
            {count > 0 && (
              <span className="tab-badge" style={{ top: 6, right: 6 }}>
                {count}
              </span>
            )}
          </button>
        )}
      </div>

      {focus && !query && recent.length > 0 && (
        <div
          className="rise-sm"
          style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10, alignItems: 'center' }}
        >
          <span className="faint" style={{ fontSize: 12 }}>
            Recent
          </span>
          {recent.map((r) => (
            <button
              key={r}
              className="chip"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setQuery(r)}
            >
              {r}
            </button>
          ))}
        </div>
      )}

      <div
        style={{
          display: 'flex',
          gap: 8,
          overflowX: inline ? 'visible' : 'auto',
          flexWrap: inline ? 'wrap' : 'nowrap',
          margin: inline ? '12px 0 0' : '12px -20px 0',
          padding: inline ? 0 : '0 20px',
        }}
      >
        {TYPE_CHIPS.map(([k, l]) => (
          <button
            key={k}
            className="chip"
            aria-pressed={filters.type === k}
            onClick={() => setFilter('type', k)}
          >
            {l}
          </button>
        ))}
      </div>
      {inline && (
        <div style={{ marginTop: 8 }}>
          <CompactFilters />
        </div>
      )}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          margin: '14px 0 0',
          fontSize: 12,
          minHeight: 20,
        }}
        aria-live="polite"
      >
        <span className="muted">
          {filtered
            ? `${results.length} result${results.length === 1 ? '' : 's'} · ${formatNaira(out, { kobo: false })} out · ${formatNaira(inn, { kobo: false })} in`
            : `${results.length} transactions`}
        </span>
        <button
          className="btn btn-ghost"
          style={{
            height: 28,
            fontSize: 12,
            padding: '0 6px',
            display: 'flex',
            gap: 4,
            alignItems: 'center',
          }}
          onClick={() => setSoon(true)}
        >
          <Doc size={14} />
          Statement
        </button>
      </div>

      {groups.map((g) => (
        <div key={g.label}>
          <div
            style={{
              fontSize: 12,
              color: 'var(--ink-3)',
              margin: '16px 0 4px',
              fontWeight: 600,
              letterSpacing: 0.3,
              textTransform: 'uppercase',
            }}
          >
            {g.label}
          </div>
          {g.items.map((t) => (
            <div
              key={t.id}
              data-row-wrap
              style={{
                borderRadius: 12,
                background: selectedId === t.id ? 'var(--raised-2)' : undefined,
                margin: selectedId === t.id ? '0 -10px' : undefined,
                padding: selectedId === t.id ? '0 10px' : undefined,
              }}
            >
              <ListRow
                icon={<TxnIcon txn={t} />}
                title={<Hl text={t.title} q={query} />}
                sub={
                  <>
                    {when(t.at)} · <Hl text={t.meta} q={query} />
                  </>
                }
                end={
                  <>
                    <span style={{ color: t.amount > 0 ? 'var(--accent-ink)' : undefined }}>
                      {t.amount > 0 ? '+' : '−'}
                      {formatNaira(Math.abs(t.amount))}
                    </span>
                    {t.status !== 'success' && (
                      <span style={{ fontSize: 12, color: 'var(--amber-ink)' }}>
                        {t.status === 'pending' ? 'Pending' : 'Failed'}
                      </span>
                    )}
                  </>
                }
                onClick={() => open(t)}
              />
            </div>
          ))}
        </div>
      ))}
      {!results.length && (
        <div
          style={{
            textAlign: 'center',
            marginTop: 40,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <p className="muted" style={{ margin: 0 }}>
            {filtered ? 'No transactions match' : 'Nothing here yet.'}
          </p>
          {filtered && (
            <Button variant="secondary" onClick={clear}>
              Clear filters
            </Button>
          )}
        </div>
      )}

      {!inline && (
        <Sheet open={sheet} onClose={() => setSheet(false)} label="Filters">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 14,
            }}
          >
            <h2 style={{ margin: 0, fontSize: 18 }}>Filters</h2>
            <button
              className="btn btn-ghost"
              style={{ height: 32, fontSize: 13 }}
              disabled={!count}
              onClick={() => {
                (['date', 'amount', 'status'] as const).forEach((k) =>
                  setFilter(k, ANY_FILTERS[k] as never),
                );
              }}
            >
              Reset
            </button>
          </div>
          <FilterGroups />
          <Button block style={{ marginTop: 20 }} onClick={() => setSheet(false)}>
            Show {results.length} result{results.length === 1 ? '' : 's'}
          </Button>
        </Sheet>
      )}
      <SoonSheet
        feature="Statements"
        blurb="Download a stamped PDF statement for any date range, ready for visa and loan applications."
        open={soon}
        onClose={() => setSoon(false)}
      />
    </div>
  );
}

export function Activity() {
  return (
    <Screen title="Activity">
      <ActivityBody />
    </Screen>
  );
}
