import type { TxnFilters } from '../../lib/search';
import { useActivity } from './activityState';

export const TYPE_CHIPS: [TxnFilters['type'], string][] = [
  ['all', 'All'],
  ['out', 'Money out'],
  ['in', 'Money in'],
  ['transfer', 'Transfers'],
  ['bills', 'Bills'],
  ['travel', 'Travel'],
  ['store', 'Store'],
];
const GROUPS: { k: 'date' | 'amount' | 'status'; l: string; opts: [string, string][] }[] = [
  {
    k: 'date',
    l: 'Date',
    opts: [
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
    opts: [
      ['any', 'Any'],
      ['lt5k', 'Under ₦5,000'],
      ['5to50k', '₦5,000–₦50,000'],
      ['gt50k', 'Over ₦50,000'],
    ],
  },
  {
    k: 'status',
    l: 'Status',
    opts: [
      ['any', 'Any'],
      ['success', 'Successful'],
      ['pending', 'Pending'],
      ['failed', 'Failed or refunded'],
    ],
  },
];

/** Date, amount and status choices. A bottom sheet on phones, inline on the workspace. */
export function FilterGroups() {
  const { filters, setFilter } = useActivity();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {GROUPS.map((g) => (
        <fieldset key={g.k} style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="label" style={{ marginBottom: 8 }}>
            {g.l}
          </legend>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {g.opts.map(([v, l]) => (
              <button
                key={v}
                className="chip"
                aria-pressed={filters[g.k] === v}
                onClick={() => setFilter(g.k, v as never)}
              >
                {l}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

/** Workspace: date, amount and status as compact dropdown chips on one row. */
export function CompactFilters() {
  const { filters, setFilter } = useActivity();
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {GROUPS.map((g) => {
        const on = filters[g.k] !== 'any';
        return (
          <label
            key={g.k}
            className="chip chip-select"
            data-on={on}
            style={{ position: 'relative', paddingRight: 28 }}
          >
            <span aria-hidden>
              {on
                ? g.opts.find((o) => o[0] === filters[g.k])?.[1]
                : g.k === 'date'
                  ? 'Any time'
                  : g.k === 'amount'
                    ? 'Any amount'
                    : 'Any status'}
            </span>
            <select
              aria-label={g.l}
              value={filters[g.k]}
              onChange={(e) => setFilter(g.k, e.target.value as never)}
            >
              {g.opts.map(([v, l]) => (
                <option key={v} value={v}>
                  {v === 'any' ? (g.k === 'date' ? 'Any time' : `Any ${g.l.toLowerCase()}`) : l}
                </option>
              ))}
            </select>
            <span
              aria-hidden
              style={{
                position: 'absolute',
                right: 11,
                top: '50%',
                transform: 'translateY(-50%)',
                fontSize: 10,
              }}
            >
              ▾
            </span>
          </label>
        );
      })}
    </div>
  );
}
