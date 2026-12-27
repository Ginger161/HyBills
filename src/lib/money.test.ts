import { formatNaira, splitNaira } from './money';

describe('formatNaira', () => {
  it('formats kobo as naira with two decimals and thousands separators', () => {
    expect(formatNaira(4825000)).toBe('₦48,250.00');
    expect(formatNaira(0)).toBe('₦0.00');
    expect(formatNaira(1500050)).toBe('₦15,000.50');
  });
  it('drops kobo when asked', () => {
    expect(formatNaira(4825000, { kobo: false })).toBe('₦48,250');
  });
  it('puts the minus sign before the naira sign', () => {
    expect(formatNaira(-1500000)).toBe('−₦15,000.00');
  });
  it('splits whole and kobo for two-tone display', () => {
    expect(splitNaira(4825000)).toEqual({ whole: '₦48,250', kobo: '.00' });
  });
});
