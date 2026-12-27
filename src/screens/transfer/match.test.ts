import { matchRecipients } from './match';
import { seedState } from '../../demo/seed';

const R = seedState().recipients;
describe('matchRecipients', () => {
  it('matches names case-insensitively', () => {
    expect(matchRecipients('ad', R).map((r) => r.name)).toEqual(['Ada Okafor']);
  });
  it('matches typed account digits', () => {
    expect(matchRecipients('4821', R).map((r) => r.name)).toContain('Ada Okafor');
  });
  it('puts saved first, then most recent, when empty', () => {
    const all = matchRecipients('', R);
    expect(all.length).toBe(R.length);
    expect(all.slice(0, 2).every((r) => r.saved)).toBe(true);
    const rest = all.filter((r) => !r.saved);
    expect(rest.map((r) => r.lastSentAt)).toEqual(
      [...rest.map((r) => r.lastSentAt)].sort((a, b) => (b ?? 0) - (a ?? 0)),
    );
  });
});

describe('transfer draft', () => {
  it('keeps entered values across a remount (module state)', async () => {
    const a = await import('./draft');
    a.useTransferDraft.getState().set({ amount: '25000', account: '0000000018' });
    const b = await import('./draft');
    expect(b.useTransferDraft.getState().amount).toBe('25000');
    b.useTransferDraft.getState().clear();
    expect(b.useTransferDraft.getState().amount).toBe('');
  });
});
