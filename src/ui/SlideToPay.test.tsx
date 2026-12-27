import { fireEvent, render, screen } from '@testing-library/react';
import { SlideToPay } from './SlideToPay';
import * as reduced from '../motion/reduced';

beforeEach(() => {
  vi.spyOn(reduced, 'prefersReducedMotion').mockReturnValue(true);
});

const MAX = 350 - 6 - 52;

function slideTo(x: number) {
  const track = screen.getByRole('slider');
  fireEvent.pointerDown(track, { clientX: 0, pointerId: 1 });
  fireEvent.pointerMove(track, { clientX: x, pointerId: 1 });
  fireEvent.pointerUp(track, { clientX: x, pointerId: 1 });
}

describe('SlideToPay', () => {
  it('springs back without paying when released before 82% of the track', () => {
    const onComplete = vi.fn();
    render(<SlideToPay enabled label="Slide to pay ₦15,000" onComplete={onComplete} width={350} />);
    slideTo(MAX * 0.8);
    expect(onComplete).not.toHaveBeenCalled();
  });
  it('snaps through and pays exactly once past 82%', () => {
    const onComplete = vi.fn();
    render(<SlideToPay enabled label="Slide to pay ₦15,000" onComplete={onComplete} width={350} />);
    slideTo(MAX * 0.85);
    slideTo(MAX * 0.95);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
  it('does nothing while disabled', () => {
    const onComplete = vi.fn();
    render(<SlideToPay enabled={false} label="Slide to pay" onComplete={onComplete} width={350} />);
    slideTo(MAX);
    expect(onComplete).not.toHaveBeenCalled();
  });
});
