import { render } from '@testing-library/react';
import { Odometer } from './Odometer';
import * as reduced from '../motion/reduced';

describe('Odometer', () => {
  it('lands on the final figure with no animation under reduced motion', () => {
    vi.spyOn(reduced, 'prefersReducedMotion').mockReturnValue(true);
    const { container } = render(<Odometer kobo={3315000} size={40} />);
    const cols = [...container.querySelectorAll<HTMLElement>('[data-digit]')];
    expect(cols.map((c) => c.dataset.digit).join('')).toBe('33150');
    cols.forEach((c) => expect(c.style.transition).toBe('none'));
  });
  it('exposes the amount to screen readers as one label', () => {
    const { getByLabelText } = render(<Odometer kobo={4825000} size={40} />);
    expect(getByLabelText('₦48,250.00')).toBeInTheDocument();
  });
});
