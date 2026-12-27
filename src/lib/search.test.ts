import { parseAmountQuery, searchTxns, highlight, ANY_FILTERS } from './search';
import { seedState } from '../demo/seed';

const txns = seedState().txns;
const now = Date.now();
const ada = txns.filter((t) => t.kind === 'transfer' && t.detail.Recipient === 'Ada Okafor');

describe('parseAmountQuery', () => {
  it('reads naira amounts in common forms', () => {
    for (const q of ['45000', '45,000', '₦45,000', '45k', '45K'])
      expect(parseAmountQuery(q)).toBe(4_500_000);
    expect(parseAmountQuery('abc')).toBeNull();
    expect(parseAmountQuery('4821')).toBe(482_100);
  });
});

describe('searchTxns', () => {
  it('finds a person by name and totals in and out', () => {
    const r = searchTxns(txns, 'ada', ANY_FILTERS, now);
    expect(r.results.map((t) => t.id).sort()).toEqual(ada.map((t) => t.id).sort());
    expect(r.out).toBe(ada.filter((t) => t.amount < 0).reduce((a, t) => a - t.amount, 0));
    expect(r.in).toBe(ada.filter((t) => t.amount > 0).reduce((a, t) => a + t.amount, 0));
  });
  it('finds by account digits', () => {
    expect(
      searchTxns(txns, '4821', ANY_FILTERS, now).results.some(
        (t) => t.detail.Recipient === 'Ada Okafor',
      ),
    ).toBe(true);
  });
  it('finds by amount', () => {
    expect(searchTxns(txns, '45k', ANY_FILTERS, now).results.map((t) => t.id)).toContain('tr1');
  });
  it('stacks type and date filters', () => {
    const r = searchTxns(txns, '', { ...ANY_FILTERS, type: 'in', date: '7d' }, now);
    expect(r.results.length).toBeGreaterThan(0);
    expect(r.results.every((t) => t.amount > 0 && now - t.at <= 7 * 86_400_000)).toBe(true);
  });
  it('filters by transfers in both directions, and by status', () => {
    expect(
      searchTxns(txns, '', { ...ANY_FILTERS, type: 'transfer' }, now).results.every(
        (t) => t.kind === 'transfer',
      ),
    ).toBe(true);
    expect(
      searchTxns(txns, '', { ...ANY_FILTERS, status: 'pending' }, now).results.map((t) => t.id),
    ).toEqual(['x3']);
  });
  it('amount bands', () => {
    expect(
      searchTxns(txns, '', { ...ANY_FILTERS, amount: 'gt50k' }, now).results.every(
        (t) => Math.abs(t.amount) > 5_000_000,
      ),
    ).toBe(true);
  });
});

describe('highlight', () => {
  it('marks the matched part', () => {
    expect(highlight('Ada Okafor', 'ada')).toEqual([
      { text: 'Ada', hit: true },
      { text: ' Okafor', hit: false },
    ]);
    expect(highlight('Ada', '')).toEqual([{ text: 'Ada', hit: false }]);
  });
});
