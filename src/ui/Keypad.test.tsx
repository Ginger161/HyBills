import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { Keypad } from './Keypad';

function Harness({ onOver }: { onOver: () => void }) {
  const [v, setV] = useState('');
  return <Keypad value={v} onChange={setV} max={4_825_000} onOver={onOver} />;
}

describe('Keypad', () => {
  it('flags an amount above the balance (fee included) and shows it in amber', () => {
    const onOver = vi.fn();
    render(<Harness onOver={onOver} />);
    for (const k of ['5', '0', '0', '0', '0'])
      fireEvent.click(screen.getByRole('button', { name: k }));
    expect(onOver).toHaveBeenCalled();
    const amt = screen.getByTestId('amount');
    expect(amt.textContent).toBe('₦50,000');
    expect(amt.style.color).toBe('var(--amber)');
  });
  it('accepts an amount within the balance without warning', () => {
    const onOver = vi.fn();
    render(<Harness onOver={onOver} />);
    for (const k of ['1', '5', '0', '0', '0'])
      fireEvent.click(screen.getByRole('button', { name: k }));
    expect(onOver).not.toHaveBeenCalled();
    expect(screen.getByTestId('amount').textContent).toBe('₦15,000');
  });
});
