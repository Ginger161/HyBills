import type { Txn } from '../demo/types';

export type TxnFilters = {
  type: 'all' | 'out' | 'in' | 'transfer' | 'bills' | 'travel' | 'store';
  date: 'any' | 'today' | '7d' | '30d' | 'month' | 'lastMonth';
  amount: 'any' | 'lt5k' | '5to50k' | 'gt50k';
  status: 'any' | 'success' | 'pending' | 'failed';
};
export const ANY_FILTERS: TxnFilters = { type: 'all', date: 'any', amount: 'any', status: 'any' };

const DAY = 86_400_000;
const KIND_LABEL: Record<string, string> = {
  bill: 'bills',
  fund: 'money in top-up',
  refund: 'refund',
  flight: 'flight travel',
  bus: 'bus travel',
  store: 'store shopping',
  withdraw: 'withdrawal',
  transfer: 'transfer',
};
const FIELDS = [
  'Recipient',
  'Bank',
  'Account',
  'Meter',
  'Note',
  'Booking',
  'Number',
  'Flight',
  'Orders',
  'From',
];

/** "45000", "45,000", "₦45,000", "45k" → kobo. Null when it isn't a number. */
export function parseAmountQuery(q: string): number | null {
  const m = q
    .trim()
    .toLowerCase()
    .replace(/[₦,\s]/g, '')
    .match(/^(\d+(?:\.\d+)?)(k|m)?$/);
  if (!m) return null;
  const n = Number(m[1]) * (m[2] === 'k' ? 1_000 : m[2] === 'm' ? 1_000_000 : 1);
  return Math.round(n * 100);
}

function inDate(t: Txn, d: TxnFilters['date'], now: number) {
  if (d === 'any') return true;
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const mStart = new Date(today.getFullYear(), today.getMonth(), 1).getTime();
  switch (d) {
    case 'today':
      return t.at >= today.getTime();
    case '7d':
      return now - t.at <= 7 * DAY;
    case '30d':
      return now - t.at <= 30 * DAY;
    case 'month':
      return t.at >= mStart;
    case 'lastMonth':
      return (
        t.at < mStart && t.at >= new Date(today.getFullYear(), today.getMonth() - 1, 1).getTime()
      );
  }
}
function inType(t: Txn, ty: TxnFilters['type']) {
  switch (ty) {
    case 'all':
      return true;
    case 'out':
      return t.amount < 0;
    case 'in':
      return t.amount > 0;
    case 'transfer':
      return t.kind === 'transfer';
    case 'bills':
      return t.kind === 'bill';
    case 'travel':
      return t.kind === 'flight' || t.kind === 'bus';
    case 'store':
      return t.kind === 'store';
  }
}
function inAmount(t: Txn, a: TxnFilters['amount']) {
  const v = Math.abs(t.amount);
  return (
    a === 'any' ||
    (a === 'lt5k' ? v < 500_000 : a === '5to50k' ? v >= 500_000 && v <= 5_000_000 : v > 5_000_000)
  );
}
function inStatus(t: Txn, s: TxnFilters['status']) {
  return (
    s === 'any' ||
    (s === 'failed'
      ? t.status === 'failed' || t.kind === 'refund'
      : t.status === s && t.kind !== 'refund')
  );
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Matches the query at the start of a word (so "ada" finds Ada, not Ibadan). */
const wordStart = (q: string) => new RegExp('(^|[^\\p{L}\\p{N}])' + esc(q), 'iu');

export function matchesQuery(t: Txn, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = [
    t.title,
    t.meta,
    t.ref,
    KIND_LABEL[t.kind] ?? t.kind,
    ...FIELDS.map((f) => t.detail[f] ?? ''),
  ]
    .join(' \u0001 ')
    .toLowerCase();
  if (wordStart(q).test(hay)) return true;
  const digits = q.replace(/\D/g, '');
  if (digits.length >= 4 && hay.replace(/\s/g, '').includes(digits)) return true;
  const amt = parseAmountQuery(q);
  return amt !== null && Math.abs(t.amount) === amt;
}

export function searchTxns(
  txns: Txn[],
  query: string,
  f: TxnFilters,
  now: number,
): { results: Txn[]; out: number; in: number } {
  const results = txns.filter(
    (t) =>
      inType(t, f.type) &&
      inDate(t, f.date, now) &&
      inAmount(t, f.amount) &&
      inStatus(t, f.status) &&
      matchesQuery(t, query),
  );
  let out = 0,
    inn = 0;
  for (const t of results)
    if (t.status !== 'failed') {
      if (t.amount < 0) out -= t.amount;
      else inn += t.amount;
    }
  return { results, out, in: inn };
}

export function highlight(text: string, query: string): { text: string; hit: boolean }[] {
  const q = query.trim();
  if (!q) return [{ text, hit: false }];
  const m = wordStart(q).exec(text);
  if (!m) return [{ text, hit: false }];
  const i = m.index + m[1].length;
  return [
    { text: text.slice(0, i), hit: false },
    { text: text.slice(i, i + q.length), hit: true },
    { text: text.slice(i + q.length), hit: false },
  ].filter((p) => p.text);
}

export const activeFilterCount = (f: TxnFilters) =>
  (['date', 'amount', 'status'] as const).filter((k) => f[k] !== ANY_FILTERS[k]).length;
