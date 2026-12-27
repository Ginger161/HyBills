import { BANKS, digitsOnly, nubanValid, banksFor, rankBanks, lookupName, makeNuban } from './banks';
import { seedState } from '../demo/seed';

describe('NUBAN', () => {
  it('normalises pasted numbers', () => {
    expect(digitsOnly('0123 456-789 8')).toBe('01234567898');
  });
  it('checks the CBN check digit', () => {
    // 000058 + 000000001, weights 3,7,3 repeating: 5·7 + 8·3 + 1·3 = 62 → check (10 − 2) % 10 = 8
    expect(nubanValid('0000000018', '058')).toBe(true);
    expect(nubanValid('0000000017', '058')).toBe(false);
  });
  it('makeNuban produces valid numbers for 3- and 6-digit codes', () => {
    expect(nubanValid(makeNuban('058', '123456789'), '058')).toBe(true);
    expect(nubanValid(makeNuban('100004', '904821553'), '100004')).toBe(true);
  });
  it('suggests only banks the number is valid for', () => {
    expect(banksFor('0000000018').map((b) => b.code)).toContain('058');
    expect(banksFor('0000000018').every((b) => nubanValid('0000000018', b.code))).toBe(true);
    expect(banksFor('12345')).toEqual([]);
    expect(banksFor('0000-000 018').map((b) => b.code)).toContain('058');
  });
  it('has the common banks and fintechs', () => {
    for (const n of [
      'GTBank',
      'Access',
      'Zenith',
      'First Bank',
      'UBA',
      'OPay',
      'Kuda',
      'Moniepoint',
      'PalmPay',
    ])
      expect(BANKS.some((b) => b.short === n)).toBe(true);
  });
  it('ranks a bank you sent to before first', () => {
    const r = rankBanks('0000000018', [
      { id: 'x', name: 'Chidi', bankCode: '058', account: '0000000018', saved: false },
    ]);
    expect(r[0].bank.code).toBe('058');
    expect(r[0].sentBefore).toBe(true);
  });
  it('every seeded recipient has a valid account for their bank', () => {
    for (const r of seedState().recipients) expect(nubanValid(r.account, r.bankCode)).toBe(true);
  });
});

describe('lookupName', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const run = async (p: Promise<string>) => {
    await vi.advanceTimersByTimeAsync(1000);
    return p;
  };
  it('is deterministic and returns seeded names', async () => {
    const a = await run(lookupName('0000000018', '058', []));
    const b = await run(lookupName('0000000018', '058', []));
    expect(a).toBe(b);
    expect(a).toBe(a.toUpperCase());
    const ada = seedState().recipients[0];
    expect(await run(lookupName(ada.account, ada.bankCode, seedState().recipients))).toBe(
      'ADA OKAFOR',
    );
  });
});
