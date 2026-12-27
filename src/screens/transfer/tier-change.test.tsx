import { act, render } from '@testing-library/react';
import { Navigator } from '../../nav/Navigator';
import { Workspace } from '../../shell/workspace/Workspace';
import { ROUTES } from '../../nav/registry';
import { useNavModel } from '../../nav/model';
import { useDemo } from '../../demo/store';
import { seedState } from '../../demo/seed';
import { useTransferDraft } from './draft';

const setWidth = (w: number) =>
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: w });

it('crossing from phone to workspace mid-transfer keeps the amount, note and step', () => {
  useDemo.setState(seedState());
  useNavModel.getState().reset();
  useTransferDraft.getState().clear();
  const mum = useDemo.getState().recipients.find((r) => r.name === 'Mum')!;
  setWidth(390);
  act(() =>
    useNavModel
      .getState()
      .push(
        { name: 'transfer', params: { account: mum.account, bankCode: mum.bankCode } },
        { wide: false },
      ),
  );
  const phone = render(<Navigator routes={ROUTES} />);
  act(() => useTransferDraft.getState().set({ amount: '5000', note: 'rent', step: 'review' }));
  phone.unmount();
  setWidth(1440);
  render(<Workspace variant="desktop" routes={ROUTES} />);
  const d = useTransferDraft.getState();
  expect(d).toMatchObject({ account: mum.account, amount: '5000', note: 'rent', step: 'review' });
});
