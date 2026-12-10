import { useDemo, seedState, STORAGE_KEY, loadInitial } from './store'

const s = () => useDemo.getState()
const elec = (amount: number) => ({ kind: 'bill' as const, title: 'Ikeja Electric', meta: 'Prepaid token', amount, detail: {}, feeKey: 'electricity' as const })

beforeEach(() => {
  vi.useFakeTimers()
  localStorage.clear()
  s().reset()
})
afterEach(() => vi.useRealTimers())

async function settle<T>(p: Promise<T>) {
  p.catch(() => {}) // the caller asserts on p; this only marks the rejection as handled
  await vi.advanceTimersByTimeAsync(10_000)
  return p
}

describe('pay', () => {
  it('deducts amount plus fee on success', async () => {
    expect(s().balance).toBe(4_825_000)
    const t = await settle(s().pay(elec(1_500_000)))
    expect(t.status).toBe('success')
    expect(s().balance).toBe(3_315_000)
  })

  it('refunds in full when the owner forces a failure', async () => {
    s().setOutcome('fail')
    const before = s().txns.length
    const t = await settle(s().pay(elec(1_500_000)))
    expect(t.status).toBe('failed')
    await vi.advanceTimersByTimeAsync(10_000)
    expect(s().balance).toBe(4_825_000)
    const kinds = s().txns.slice(0, s().txns.length - before).map(x => x.kind + ':' + x.status)
    expect(kinds).toContain('refund:success')
    expect(kinds).toContain('bill:failed')
  })

  it('keeps the money held when the provider stays pending', async () => {
    s().setOutcome('pending')
    const t = await settle(s().pay(elec(1_500_000)))
    expect(t.status).toBe('pending')
    expect(s().balance).toBe(3_315_000)
  })

  it('refuses a payment that would overdraw the wallet, fee included', async () => {
    await expect(settle(s().pay(elec(4_820_000)))).rejects.toThrow('INSUFFICIENT')
    expect(s().balance).toBe(4_825_000)
  })

  it('charges once when the same payment is started twice', async () => {
    const a = s().pay(elec(100_000))
    const b = s().pay(elec(100_000))
    await expect(settle(b)).rejects.toThrow('BUSY')
    await settle(a)
    expect(s().balance).toBe(4_825_000 - 110_000)
  })
})

describe('store checkout', () => {
  it('creates a pending vendor order, charges the wallet and lowers stock', async () => {
    const p = s().products.find(x => x.vendor === "Tolu's Gadgets")!
    const stock = p.stock
    s().addToCart(p.id)
    const orders = await settle(s().checkout())
    expect(orders).toHaveLength(1)
    expect(orders[0].status).toBe('pending')
    expect(s().orders[0].id).toBe(orders[0].id)
    expect(s().balance).toBe(4_825_000 - p.price - s().fees.delivery)
    expect(s().products.find(x => x.id === p.id)!.stock).toBe(stock - 1)
    expect(s().cart).toHaveLength(0)
  })
})

describe('vendor payout', () => {
  it('never pays out more than fulfilled sales net of commission', () => {
    const v = s().vendor
    const fulfilled = s().orders.filter(o => o.vendor === "Tolu's Gadgets" && o.status === 'fulfilled').reduce((a, o) => a + o.total, 0)
    expect(v.available).toBeGreaterThan(0)
    expect(v.available).toBeLessThanOrEqual(fulfilled)
  })
  it('empties the available balance and never goes negative', async () => {
    await settle(s().withdrawPayout())
    expect(s().vendor.available).toBe(0)
    await expect(settle(s().withdrawPayout())).rejects.toThrow('NOTHING')
    expect(s().vendor.available).toBe(0)
  })
})

describe('persistence', () => {
  it('starts from seed when saved data is corrupt', () => {
    localStorage.setItem(STORAGE_KEY, '{garbage')
    expect(loadInitial().balance).toBe(seedState().balance)
  })
  it('starts from seed when saved data is from an older version', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: 0, balance: 5 }))
    expect(loadInitial().balance).toBe(4_825_000)
  })
  it('reset restores the seed exactly', async () => {
    s().setBalance(100)
    s().setFee('electricity', 99_00)
    s().reset()
    const { pay, ...rest } = s() as any
    void pay
    const seed = seedState() as any
    for (const k of Object.keys(seed)) expect(rest[k]).toEqual(seed[k])
  })
})

describe('owner controls', () => {
  it('an incoming transfer raises the balance and notifies', async () => {
    const n = s().notifs.length
    await settle(s().sendTransfer(2_000_000, 'GTBank · Tolu Adebayo'))
    expect(s().balance).toBe(6_825_000)
    expect(s().notifs.length).toBe(n + 1)
  })
})
