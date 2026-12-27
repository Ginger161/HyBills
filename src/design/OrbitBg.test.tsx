import { render } from '@testing-library/react';
import { vi } from 'vitest';

const reduced = vi.hoisted(() => ({ on: false }));
vi.mock('../motion/reduced', () => ({ prefersReducedMotion: () => reduced.on }));
import { OrbitBg } from './OrbitBg';

describe('OrbitBg', () => {
  it('is decoration only: hidden from assistive tech and never catches clicks', () => {
    const { container } = render(<OrbitBg />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute('aria-hidden')).toBe('true');
    expect(root.style.pointerEvents).toBe('none');
  });
  it('moves: one satellite on a 14s loop', () => {
    reduced.on = false;
    const { container } = render(<OrbitBg />);
    const m = container.querySelectorAll('animateMotion');
    expect(m.length).toBe(1);
    expect(m[0].getAttribute('dur')).toBe('14s');
    expect(container.querySelector('.orbit-drift')).not.toBeNull();
  });
  it('is a still image with reduced motion', () => {
    reduced.on = true;
    const { container } = render(<OrbitBg />);
    expect(container.querySelectorAll('animateMotion').length).toBe(0);
    expect(container.querySelector('.orbit-drift')).toBeNull();
  });
});
