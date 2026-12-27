import { useNavModel, toHash, fromHash, phoneView } from './model';

const m = () => useNavModel.getState();
beforeEach(() => m().reset());

describe('navigation model', () => {
  it('on wide screens, a flow opens in its own section', () => {
    m().push({ name: 'transfer' }, { wide: true });
    expect(m().section).toBe('transfer');
    expect(m().stacks.transfer.length).toBe(1);
  });
  it('a receipt opens in the section you are in', () => {
    m().go('activity');
    m().push({ name: 'receipt', params: { txnId: 'x1' } }, { wide: true });
    expect(m().section).toBe('activity');
    expect(m().stacks.activity.length).toBe(1);
    m().back();
    expect(m().stacks.activity.length).toBe(0);
  });
  it('on a phone, pushes stack on the current tab', () => {
    m().push({ name: 'transfer' }, { wide: false });
    expect(m().section).toBe('home');
    expect(m().stacks.home.map((l) => l.route.name)).toEqual(['transfer']);
  });
  it('a workspace-only section shows under Home on a phone', () => {
    m().go('activity');
    m().push({ name: 'receipt', params: { txnId: 'x1' } }, { wide: true });
    const v = phoneView(m());
    expect(v.tab).toBe('home');
    expect(v.layers.map((l) => l.route.name)).toEqual(['activity', 'receipt']);
  });
  it('round-trips through the URL hash', () => {
    m().go('activity');
    m().push({ name: 'receipt', params: { txnId: 'x4' } }, { wide: true });
    const h = toHash(m());
    expect(h).toMatch(/^#\/activity\/receipt/);
    const r = fromHash(h)!;
    expect(r.section).toBe('activity');
    expect(r.top).toEqual({ name: 'receipt', params: { txnId: 'x4' } });
    expect(fromHash('#/owner')).toBeNull();
  });
  it('vendor mode uses vendor sections', () => {
    m().setMode('vendor');
    expect(m().section).toBe('v-overview');
  });
  it('the model outlives any one shell (tier change keeps the flow)', () => {
    m().push({ name: 'transfer' }, { wide: false });
    // a different shell reading the same store sees the same flow
    expect(useNavModel.getState().stacks.home[0].route.name).toBe('transfer');
  });
});
