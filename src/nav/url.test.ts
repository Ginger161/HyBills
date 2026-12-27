import { act } from '@testing-library/react';
import { useNavModel } from './model';
import { startHashSync } from './url';

const m = () => useNavModel.getState();
const back = async () => {
  await act(async () => {
    history.back();
    await new Promise((r) => setTimeout(r, 60));
  });
};

beforeAll(() => startHashSync());
beforeEach(() => {
  history.replaceState(null, '', '/');
  m().reset();
});

describe('browser back follows the URL', () => {
  it('workspace: Back closes the open receipt, then returns to the previous section', async () => {
    act(() => m().go('activity'));
    act(() => m().select({ name: 'receipt', params: { txnId: 'x1' } }));
    expect(location.hash).toMatch(/^#\/activity\/receipt/);
    await back();
    expect(m().section).toBe('activity');
    expect(m().stacks.activity.length).toBe(0);
    await back();
    expect(m().section).toBe('home');
  });
  it('phone: Back after switching tabs shows the tab you came from', async () => {
    act(() => m().go('pay', { reset: true }));
    expect(location.hash).toBe('#/pay');
    await back();
    expect(m().section).toBe('home');
  });
  it('forward steps forward again, even after going back to the first page', async () => {
    act(() => m().go('pay', { reset: true }));
    await back();
    expect(m().section).toBe('home');
    await act(async () => {
      history.forward();
      await new Promise((r) => setTimeout(r, 60));
    });
    expect(m().section).toBe('pay');
  });
});
