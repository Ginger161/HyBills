import { fireEvent, render, screen } from '@testing-library/react';
import { SalesChart } from './SalesChart';
import * as reduced from '../../motion/reduced';
import { formatNaira } from '../../lib/money';

const days = Array.from({ length: 30 }, (_, i) => (i + 1) * 100_000); // ₦1,000 … ₦30,000

beforeEach(() => vi.spyOn(reduced, 'prefersReducedMotion').mockReturnValue(true));

describe('SalesChart', () => {
  it('headlines the last 7 days total', () => {
    render(<SalesChart days={days} />);
    const last7 = days.slice(-7).reduce((a, b) => a + b, 0);
    expect(
      screen.getByRole('img', { name: formatNaira(last7, { kobo: false }) }),
    ).toBeInTheDocument();
    expect(screen.getByText('Sales, last 7 days')).toBeInTheDocument();
  });
  it('reads the first day of the range when scrubbed to the left edge', () => {
    render(<SalesChart days={days} />);
    const area = screen.getByTestId('scrub');
    area.getBoundingClientRect = () => ({
      left: 0,
      width: 350,
      top: 0,
      height: 150,
      right: 350,
      bottom: 150,
      x: 0,
      y: 0,
      toJSON() {},
    });
    fireEvent.pointerDown(area, { clientX: 0, pointerId: 1 });
    expect(
      screen.getByRole('img', { name: formatNaira(days[23], { kobo: false }) }),
    ).toBeInTheDocument();
  });
  it('switches to the 30-day total', () => {
    render(<SalesChart days={days} />);
    fireEvent.click(screen.getByRole('button', { name: '30D' }));
    expect(
      screen.getByRole('img', {
        name: formatNaira(
          days.reduce((a, b) => a + b, 0),
          { kobo: false },
        ),
      }),
    ).toBeInTheDocument();
  });
});
