import { render, screen } from '@testing-library/react';
import { Frame } from './Frame';

describe('Frame', () => {
  it('fills the window on every tier, with no phone mock and no owner panel', () => {
    for (const tier of ['phone', 'tablet', 'desktop'] as const) {
      const { unmount, container } = render(
        <Frame tier={tier}>
          <div>app</div>
        </Frame>,
      );
      expect(screen.getByText('app')).toBeInTheDocument();
      expect(screen.queryByTestId('phone')).toBeNull();
      expect(screen.queryByLabelText('Owner panel')).toBeNull();
      expect(container.firstElementChild!.className).toContain('frame-full');
      unmount();
    }
  });
});
