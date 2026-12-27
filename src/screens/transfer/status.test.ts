import { transferStatusText } from './status';

describe('transferStatusText', () => {
  it('a transfer left pending says so, never "Sent"', () => {
    expect(transferStatusText('done', 'pending', 'GTBank', 2_501_000)).toBe('Pending with GTBank');
  });
  it('covers sending, sent, failed and refunded', () => {
    expect(transferStatusText('waiting', undefined, 'GTBank', 0)).toBe('Sending to GTBank');
    expect(transferStatusText('done', 'success', 'GTBank', 0)).toBe('Sent');
    expect(transferStatusText('failed', 'failed', 'GTBank', 0)).toBe('Transfer didn’t go through');
    expect(transferStatusText('refunded', 'failed', 'GTBank', 2_501_000)).toBe(
      '₦25,010.00 refunded',
    );
  });
});
