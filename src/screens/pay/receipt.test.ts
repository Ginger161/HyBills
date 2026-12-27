import { receiptRoll, failedCopy } from './receipt';
import { bookingPhase } from '../travel/booking';

describe('receipt balance roll', () => {
  it('rolls from the balance before paying down to the balance now', () => {
    // ₦48,250 wallet, ₦5,000 + ₦100 fee
    expect(
      receiptRoll({ phase: 'done', before: 4_825_000, total: 510_000, now: 4_315_000 }),
    ).toEqual({ from: 4_825_000, to: 4_315_000 });
  });
  it('on refund, rolls up from the debited balance back to the full one', () => {
    expect(
      receiptRoll({ phase: 'refunded', before: 4_825_000, total: 510_000, now: 4_825_000 }),
    ).toEqual({ from: 4_315_000, to: 4_825_000 });
  });
});

describe('failed payment copy', () => {
  it('says the money is coming back, not that nothing left the wallet', () => {
    const s = failedCopy('Ikeja Electric', 510_000);
    expect(s).toContain('₦5,100.00');
    expect(s).toMatch(/returning/i);
    expect(s).not.toMatch(/nothing left/i);
  });
});

describe('flight booking phase', () => {
  it('a pending payment is not shown as booked', () => {
    expect(bookingPhase('pending')).toBe('pending');
    expect(bookingPhase('success')).toBe('done');
    expect(bookingPhase('failed')).toBe('failed');
  });
});
