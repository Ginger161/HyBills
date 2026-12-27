import { act, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../../App';
import { Ops } from './Ops';
import { useDemo } from '../../demo/store';
import { seedState } from '../../demo/seed';

const setWidth = (w: number) =>
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: w });
const pin = async (digits: string) => {
  for (const d of digits)
    act(() => screen.getAllByRole('button', { name: d, exact: true }).at(-1)!.click());
  await act(() => new Promise((r) => setTimeout(r, 900)));
};

beforeEach(() => {
  sessionStorage.clear();
  useDemo.setState(seedState());
  setWidth(1440);
  history.replaceState(null, '', '/');
});

describe('owner ops page', () => {
  it('the customer app shows no owner controls at all', () => {
    render(<App />);
    expect(screen.queryByLabelText('Owner panel')).toBeNull();
    expect(screen.queryByText('HyBills Ops')).toBeNull();
  });
  it('#/owner asks for the owner PIN: 2468 opens HyBills Ops', async () => {
    history.replaceState(null, '', '/#/owner');
    render(<App />);
    await pin('2468');
    expect(screen.getByRole('heading', { name: 'HyBills Ops' })).toBeInTheDocument();
  });
  it('a wrong PIN keeps it locked', async () => {
    history.replaceState(null, '', '/#/owner');
    render(<App />);
    await pin('1111');
    expect(screen.queryByRole('heading', { name: 'HyBills Ops' })).toBeNull();
  });
  it('Pricing sets the transfer fee', () => {
    sessionStorage.setItem('hb-owner', '1');
    render(<Ops />);
    act(() =>
      within(screen.getByRole('navigation', { name: 'Ops sections' }))
        .getByText('Pricing')
        .click(),
    );
    const f = screen.getByLabelText('Transfer fee');
    fireEvent.change(f, { target: { value: '25' } });
    fireEvent.blur(f);
    expect(useDemo.getState().fees.transfer).toBe(2_500);
  });
  it('Payment testing sends Tolu an incoming transfer', () => {
    sessionStorage.setItem('hb-owner', '1');
    render(<Ops />);
    act(() =>
      within(screen.getByRole('navigation', { name: 'Ops sections' }))
        .getByText('Payment testing')
        .click(),
    );
    const before = useDemo.getState().balance;
    act(() => screen.getByRole('button', { name: 'Send Tolu a ₦20,000 transfer' }).click());
    const s = useDemo.getState();
    expect(s.balance).toBe(before + 2_000_000);
    expect(s.txns[0]).toMatchObject({ kind: 'transfer', amount: 2_000_000 });
    expect(
      screen.getByText(/Changes reach HyBills open in this browser instantly/),
    ).toBeInTheDocument();
  });
});
