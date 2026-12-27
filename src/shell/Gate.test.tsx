import { act, render, screen } from '@testing-library/react';
import * as reduced from '../motion/reduced';
import { Gate } from './Gate';

it('the PIN hint tells you 0000 is the wrong-PIN example', () => {
  vi.spyOn(reduced, 'prefersReducedMotion').mockReturnValue(true);
  sessionStorage.setItem('hb-launched', '1');
  render(<Gate onDone={() => {}} />);
  expect(screen.getAllByText(/except 0000/).length).toBeGreaterThan(0);
});

describe('Gate', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
    vi.useFakeTimers();
  });
  afterEach(() => vi.useRealTimers());
  it('first launch: after the logo intro, the PIN pad appears', () => {
    render(<Gate onDone={() => {}} />);
    expect(screen.queryByText('Enter your PIN')).toBeNull();
    act(() => {
      vi.advanceTimersByTime(2400);
    });
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.getByText('Enter your PIN')).toBeTruthy();
  });
});
