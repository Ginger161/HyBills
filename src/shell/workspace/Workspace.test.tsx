import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { Workspace } from './Workspace';
import { ROUTES } from '../../nav/registry';
import { useNavModel } from '../../nav/model';
import { useDemo } from '../../demo/store';
import { seedState } from '../../demo/seed';

const setWidth = (w: number) =>
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: w });
beforeEach(() => {
  useNavModel.getState().reset();
  useDemo.setState(seedState());
});

describe('Workspace', () => {
  it('desktop: a sidebar with the seven sections, a list pane and a detail pane', () => {
    setWidth(1440);
    render(<Workspace variant="desktop" routes={ROUTES} />);
    const nav = screen.getByRole('navigation', { name: 'Sections' });
    expect(
      within(nav)
        .getAllByRole('button')
        .map((b) => b.getAttribute('aria-label') ?? b.textContent),
    ).toEqual(
      expect.arrayContaining([
        'Home',
        'Transfer',
        'Pay bills',
        'Activity',
        'Travel',
        'Store',
        'Me',
      ]),
    );
    expect(screen.getByRole('region', { name: 'List' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Detail' })).toBeInTheDocument();
  });
  it('opens a receipt beside the list, and Esc closes it', () => {
    setWidth(1440);
    render(<Workspace variant="desktop" routes={ROUTES} />);
    act(() =>
      within(screen.getByRole('navigation', { name: 'Sections' }))
        .getByText('Activity')
        .click(),
    );
    const list = screen.getByRole('region', { name: 'List' });
    act(() =>
      within(list)
        .getAllByText(/Ikeja Electric/)[0]
        .closest('button')!
        .click(),
    );
    const detail = screen.getByRole('region', { name: 'Detail' });
    expect(within(detail).getByText('Reference')).toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: 'List' })).getByLabelText('Search activity'),
    ).toBeInTheDocument();
    act(() => {
      fireEvent.keyDown(window, { key: 'Escape' });
    });
    expect(useNavModel.getState().stacks.activity.length).toBe(0);
  });
  it('tablet: an icon rail and two panes', () => {
    setWidth(1000);
    render(<Workspace variant="tablet" routes={ROUTES} />);
    const rail = screen.getByRole('navigation', { name: 'Sections' });
    expect(within(rail).getByRole('button', { name: 'Activity' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Detail' })).toBeInTheDocument();
  });
  it('portrait tablet: the detail opens as a sheet over the list', () => {
    setWidth(700);
    render(<Workspace variant="tablet" routes={ROUTES} />);
    expect(screen.queryByRole('region', { name: 'Detail' })).toBeNull();
    act(() =>
      within(screen.getByRole('navigation', { name: 'Sections' }))
        .getByRole('button', { name: 'Activity' })
        .click(),
    );
    act(() =>
      within(screen.getByRole('region', { name: 'List' }))
        .getAllByText(/Ikeja Electric/)[0]
        .closest('button')!
        .click(),
    );
    expect(screen.getByRole('dialog', { name: 'Detail' })).toBeInTheDocument();
  });
  it('vendor mode lists the shop sections and a way back to personal', () => {
    setWidth(1440);
    act(() => useNavModel.getState().setMode('vendor'));
    render(<Workspace variant="desktop" routes={ROUTES} />);
    const nav = screen.getByRole('navigation', { name: 'Sections' });
    for (const n of ['Overview', 'Orders', 'Products', 'Payouts', 'Switch to personal'])
      expect(within(nav).getByText(n)).toBeInTheDocument();
  });
});
