import { useDemo, seedState, STORAGE_KEY, loadInitial } from './store';

const s = () => useDemo.getState();
const elec = (amount: number) => ({
  kind: 'bill' as const,
  title: 'Ikeja Electric',
  meta: 'Prepaid token',
  amount,
  detail: {},
  feeKey: 'electricity' as const,
});

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  s().reset();
});
afterEach(() => vi.useRealTimers());

async function settle<T>(p: Promise<T>) {
  p.catch(() => {}); // the caller asserts on p; this only marks the rejection as handled
  await vi.advanceTimersByTimeAsync(10_000);
  return p;
}

describe('pay', () => {
  it('deducts amount plus fee on success', async () => {
    expect(s().balance).toBe(4_825_000);
    const t = await settle(s().pay(elec(1_500_000)));
    expect(t.status).toBe('success');
    expect(s().balance).toBe(3_315_000);
  });

  it('refunds in full when the owner forces a failure', async () => {
    s().setOutcome('fail');
    const before = s().txns.length;
    const t = await settle(s().pay(elec(1_500_000)));
    expect(t.status).toBe('failed');
    await vi.advanceTimersByTimeAsync(10_000);
    expect(s().balance).toBe(4_825_000);
    const kinds = s()
      .txns.slice(0, s().txns.length - before)
      .map((x) => x.kind + ':' + x.status);
    expect(kinds).toContain('refund:success');
    expect(kinds).toContain('bill:failed');
  });

  it('keeps the money held when the provider stays pending', async () => {
    s().setOutcome('pending');
    const t = await settle(s().pay(elec(1_500_000)));
    expect(t.status).toBe('pending');
    expect(s().balance).toBe(3_315_000);
  });

  it('refuses a payment that would overdraw the wallet, fee included', async () => {
    await expect(settle(s().pay(elec(4_820_000)))).rejects.toThrow('INSUFFICIENT');
    expect(s().balance).toBe(4_825_000);
  });

  it('charges once when the same payment is started twice', async () => {
    const a = s().pay(elec(100_000));
    const b = s().pay(elec(100_000));
    await expect(settle(b)).rejects.toThrow('BUSY');
    await settle(a);
    expect(s().balance).toBe(4_825_000 - 110_000);
  });
});

describe('store checkout', () => {
  it('creates a pending vendor order, charges the wallet and lowers stock', async () => {
    const p = s().products.find((x) => x.vendor === "Tolu's Gadgets")!;
    const stock = p.stock;
    s().addToCart(p.id);
    const orders = await settle(s().checkout());
    expect(orders).toHaveLength(1);
    expect(orders[0].status).toBe('pending');
    expect(s().orders[0].id).toBe(orders[0].id);
    expect(s().balance).toBe(4_825_000 - p.price - s().fees.delivery);
    expect(s().products.find((x) => x.id === p.id)!.stock).toBe(stock - 1);
    expect(s().cart).toHaveLength(0);
  });
});

describe('vendor payout', () => {
  it('never pays out more than fulfilled sales net of commission', () => {
    const v = s().vendor;
    const fulfilled = s()
      .orders.filter((o) => o.vendor === "Tolu's Gadgets" && o.status === 'fulfilled')
      .reduce((a, o) => a + o.total, 0);
    expect(v.available).toBeGreaterThan(0);
    expect(v.available).toBeLessThanOrEqual(fulfilled);
  });
  it('empties the available balance and never goes negative', async () => {
    await settle(s().withdrawPayout());
    expect(s().vendor.available).toBe(0);
    await expect(settle(s().withdrawPayout())).rejects.toThrow('NOTHING');
    expect(s().vendor.available).toBe(0);
  });
});

describe('persistence', () => {
  it('starts from seed when saved data is corrupt', () => {
    localStorage.setItem(STORAGE_KEY, '{garbage');
    expect(loadInitial().balance).toBe(seedState().balance);
  });
  it('starts from seed when saved data is from an older version', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: 0, balance: 5 }));
    expect(loadInitial().balance).toBe(4_825_000);
  });
  it('reset restores the seed exactly', async () => {
    s().setBalance(100);
    s().setFee('electricity', 99_00);
    s().reset();
    const { pay, ...rest } = s() as any;
    void pay;
    const seed = seedState() as any;
    for (const k of Object.keys(seed)) expect(rest[k]).toEqual(seed[k]);
  });
});

describe('owner controls', () => {
  it('an incoming transfer raises the balance and notifies', async () => {
    const n = s().notifs.length;
    await settle(s().sendTransfer(2_000_000, 'GTBank · Tolu Adebayo'));
    expect(s().balance).toBe(6_825_000);
    expect(s().notifs.length).toBe(n + 1);
  });
});

describe('v2: transfers, migration, sync', () => {
  const ada = () => s().recipients.find((r) => r.name === 'Ada Okafor')!;
  it('migrates v1 saved state to v2, keeping balance and txns', async () => {
    const { migrate } = await import('./store');
    const x = {
      id: 'zz',
      kind: 'bill',
      title: 'Old',
      meta: '',
      amount: -100,
      fee: 0,
      status: 'success',
      at: 1,
      ref: 'R',
      icon: 'bolt',
      detail: {},
    };
    const d = migrate({ v: 1, balance: 100_000, txns: [x], fees: { electricity: 1 } });
    expect(d.v).toBe(2);
    expect(d.balance).toBe(100_000);
    expect(d.txns.some((t) => t.id === 'zz')).toBe(true);
    expect(d.recipients.length).toBe(5);
    expect(d.fees.transfer).toBe(1_000);
    expect(d.fees.electricity).toBe(1);
    expect(migrate('garbage').balance).toBe(seedState().balance);
  });
  it('sendMoney charges amount plus the transfer fee and records the recipient', async () => {
    const before = s().balance;
    const r = ada();
    const t = await settle(
      s().sendMoney({
        recipient: { name: r.name, bankCode: r.bankCode, account: r.account, saved: false },
        amount: 4_500_000,
        note: 'Rent share',
      }),
    );
    expect(s().balance).toBe(before - 4_501_000);
    expect(t.kind).toBe('transfer');
    expect(t.amount).toBe(-4_500_000);
    expect(t.fee).toBe(1_000);
    expect(t.detail.Note).toBe('Rent share');
    expect(ada().lastSentAt).toBeGreaterThan(Date.now() - 20_000);
  });
  it('a failed transfer is refunded', async () => {
    const before = s().balance;
    s().setOutcome('fail');
    const r = ada();
    await settle(
      s().sendMoney({
        recipient: { name: r.name, bankCode: r.bankCode, account: r.account, saved: false },
        amount: 100_000,
      }),
    );
    expect(s().balance).toBe(before);
  });
  it('a second concurrent transfer is rejected as BUSY', async () => {
    const r = ada();
    const rec = { name: r.name, bankCode: r.bankCode, account: r.account, saved: false };
    const a = s().sendMoney({ recipient: rec, amount: 100_000 });
    const b = s().sendMoney({ recipient: rec, amount: 100_000 });
    await expect(settle(b)).rejects.toThrow('BUSY');
    await settle(a);
  });
  it('isDuplicate finds the same recipient and amount within 2 minutes', async () => {
    const { isDuplicate } = await import('./store');
    const t = {
      id: 'd',
      kind: 'transfer',
      title: '',
      meta: '',
      amount: -500_000,
      fee: 0,
      status: 'success',
      at: 1_000_000,
      ref: '',
      icon: '',
      detail: { Account: '0000000018' },
    } as const;
    expect(isDuplicate([t as never], '0000000018', 500_000, 1_060_000)).toBeTruthy();
    expect(isDuplicate([t as never], '0000000018', 500_000, 1_121_000)).toBeUndefined();
    expect(isDuplicate([t as never], '0000000018', 400_000, 1_060_000)).toBeUndefined();
  });
  it('an ops action made during a payment lands once the payment finishes, in both tabs', async () => {
    const { startSync } = await import('./store');
    const stop = startSync();
    const start = s().balance;
    const p = s().pay(elec(100_000));
    const opsView = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    // what the ops tab saved after "Send Tolu a ₦20,000 transfer": its own copy, before the app's payment completes
    const gift = {
      id: 't-gift',
      kind: 'transfer',
      title: 'From Ada Okafor',
      meta: 'GTBank',
      amount: 2_000_000,
      fee: 0,
      status: 'success',
      at: Date.now(),
      ref: 'HB-GIFT',
      icon: 'person',
      detail: {},
    };
    const fromOps = {
      ...opsView,
      balance: start + 2_000_000,
      txns: [gift, ...opsView.txns],
      inFlight: null,
    };
    window.dispatchEvent(
      new StorageEvent('storage', { key: STORAGE_KEY, newValue: JSON.stringify(fromOps) }),
    );
    await settle(p);
    const paid = s().txns.find((t) => t.kind === 'bill')!;
    expect(s().txns.some((t) => t.id === 't-gift')).toBe(true);
    expect(s().balance).toBe(start - 100_000 - paid.fee + 2_000_000);
    // and the merged state is what gets saved, so the ops tab keeps its transfer too
    expect(
      JSON.parse(localStorage.getItem(STORAGE_KEY)!).txns.some(
        (t: { id: string }) => t.id === 't-gift',
      ),
    ).toBe(true);
    stop();
  });
  it('sync from another tab applies settings but not balance while a payment is in flight', async () => {
    const { startSync } = await import('./store');
    const stop = startSync();
    const p = s().pay(elec(100_000)); // sets inFlight, holds money
    const held = s().balance;
    const other = {
      ...JSON.parse(localStorage.getItem(STORAGE_KEY)!),
      balance: 99,
      nextOutcome: 'fail',
      inFlight: null,
    };
    window.dispatchEvent(
      new StorageEvent('storage', { key: STORAGE_KEY, newValue: JSON.stringify(other) }),
    );
    expect(s().nextOutcome).toBe('fail');
    expect(s().balance).toBe(held);
    expect(s().inFlight).not.toBeNull();
    await settle(p);
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: STORAGE_KEY,
        newValue: JSON.stringify({ ...other, nextOutcome: 'success', balance: 12_345 }),
      }),
    );
    expect(s().balance).toBe(12_345);
    stop();
  });
});
