import { makeNuban } from '../lib/banks';
import type { DemoData, Order, Product, Recipient, Txn } from './types';

const DAY = 86_400_000;
/** Seed account numbers, NUBAN-valid for each recipient's bank. */
export const ACCT = {
  ada: makeNuban('100004', '904821553'),
  kunle: makeNuban('090267', '203456781'),
  mum: makeNuban('011', '301122045'),
  chidi: makeNuban('058', '012345678'),
  ajayi: makeNuban('057', '101930274'),
};
export const VENDOR = "Tolu's Gadgets";

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Deterministic PRNG (mulberry32) so seeded history is identical on every reset. */
export function prng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const P = (
  id: string,
  vendor: string,
  title: string,
  naira: number,
  stock: number,
  art: string,
  category: string,
  blurb: string,
): Product => ({ id, vendor, title, price: naira * 100, stock, art, category, blurb });

export const PRODUCTS: Product[] = [
  P(
    'p1',
    VENDOR,
    'Power bank, 20,000 mAh',
    18500,
    14,
    'powerbank',
    'Electronics',
    'Charges a phone four times over. USB-C in and out, 22.5W fast charge.',
  ),
  P(
    'p2',
    VENDOR,
    'Wireless earbuds',
    24000,
    9,
    'earbuds',
    'Electronics',
    'Noise-reducing, 30 hours with the case. Pairs in one tap.',
  ),
  P(
    'p3',
    VENDOR,
    'USB-C fast charger, 65W',
    12500,
    22,
    'charger',
    'Electronics',
    'Charges a laptop and a phone together.',
  ),
  P(
    'p4',
    VENDOR,
    'Rechargeable desk fan',
    32000,
    6,
    'fan',
    'Electronics',
    'Twelve hours on one charge. Made for NEPA days.',
  ),
  P(
    'p5',
    'Adire House',
    'Indigo adire shirt',
    28000,
    11,
    'shirt',
    'Fashion',
    'Hand-dyed in Abeokuta. Cotton, relaxed fit.',
  ),
  P(
    'p6',
    'Adire House',
    'Adire tote bag',
    9500,
    30,
    'tote',
    'Fashion',
    'Heavy canvas, inner pocket, holds a laptop.',
  ),
  P(
    'p7',
    'Adire House',
    'Silk adire scarf',
    15000,
    8,
    'scarf',
    'Fashion',
    'Two metres of hand-dyed silk.',
  ),
  P(
    'p8',
    'Ọjà Fresh',
    'Ofada rice, 5 kg',
    11000,
    40,
    'rice',
    'Groceries',
    'Locally grown, stone-free, delivered within Lagos in a day.',
  ),
  P(
    'p9',
    'Ọjà Fresh',
    'Palm oil, 4 L',
    9800,
    25,
    'oil',
    'Groceries',
    'Fresh red palm oil from Imo.',
  ),
  P(
    'p10',
    'Kòkó Home',
    'Scented candle, cedar',
    8500,
    18,
    'candle',
    'Home',
    'Fifty hours. Cedar, vanilla and a little smoke.',
  ),
  P(
    'p11',
    'Kòkó Home',
    'Stoneware mug, pair',
    12000,
    16,
    'mug',
    'Home',
    'Glazed by hand in Ilorin. Dishwasher safe.',
  ),
  P('p12', 'Kòkó Home', 'Woven throw', 26500, 7, 'throw', 'Home', 'Aso-oke weave, 130 × 170 cm.'),
];

const CITIES = ['Lagos', 'Abuja', 'Ibadan', 'Port Harcourt', 'Lagos', 'Enugu', 'Lagos', 'Kano'];
const BUYERS = [
  'Chidi O.',
  'Amaka N.',
  'Bola A.',
  'Seyi K.',
  'Ifeoma E.',
  'Musa D.',
  'Kemi B.',
  'Tunde F.',
];

function vendorHistory(): Order[] {
  const r = prng(7),
    today = startOfToday(),
    out: Order[] = [];
  const mine = PRODUCTS.filter((p) => p.vendor === VENDOR);
  let n = 160;
  for (let d = 59; d >= 0; d--) {
    const count = 1 + Math.floor(r() * (d < 7 ? 3 : 2.4));
    for (let i = 0; i < count; i++) {
      const p = mine[Math.floor(r() * mine.length)];
      const qty = r() < 0.8 ? 1 : 2;
      const status: Order['status'] =
        d > 1 ? 'fulfilled' : d === 1 ? (i === 0 ? 'processing' : 'fulfilled') : 'pending';
      out.push({
        id: 'ORD-' + n++,
        productId: p.id,
        vendor: VENDOR,
        title: p.title,
        qty,
        total: p.price * qty,
        buyer: BUYERS[Math.floor(r() * BUYERS.length)],
        city: CITIES[Math.floor(r() * CITIES.length)],
        status,
        at: today - d * DAY + (9 + Math.floor(r() * 11)) * 3_600_000,
      });
    }
  }
  return out.reverse();
}

const T = (
  t: Omit<Txn, 'fee' | 'detail' | 'ref'> & Partial<Pick<Txn, 'fee' | 'detail' | 'ref'>>,
): Txn => ({ fee: 0, detail: {}, ref: 'HB-' + t.id.toUpperCase(), ...t });

export function seedState(): DemoData {
  const today = startOfToday();
  const h = (d: number, hh: number, mm = 0) => today - d * DAY + hh * 3_600_000 + mm * 60_000;
  const flightDay = today + 2 * DAY;
  const orders = vendorHistory();
  const fulfilledNet = orders
    .filter((o) => o.status === 'fulfilled')
    .reduce((a, o) => a + Math.round(o.total * 0.95), 0);
  const available = 12_450_000;
  const paidOut = fulfilledNet - available;
  const payouts = [0.38, 0.33, 0.29].map((k, i) => ({
    id: 'PO-' + (31 + i),
    amount: Math.round(paidOut * k),
    at: today - (45 - i * 15) * DAY + 10 * 3_600_000,
  }));
  payouts[2].amount = paidOut - payouts[0].amount - payouts[1].amount;

  const txns: Txn[] = [
    T({
      id: 'x1',
      kind: 'bill',
      title: 'Ikeja Electric',
      meta: 'Prepaid token',
      amount: -1_500_000,
      fee: 10_000,
      status: 'success',
      at: h(0, 17, 42),
      icon: 'bolt',
      ref: 'HB-7781-ZQ4',
      detail: {
        Meter: '4501 2877 309',
        Name: 'TOLU ADEBAYO',
        Token: '4821 0937 5520 1164 0082',
        Units: '98.2 kWh',
      },
    }),
    T({
      id: 'x2',
      kind: 'fund',
      title: 'Money in from GTBank',
      meta: 'Tolu Adebayo · Transfer',
      amount: 2_000_000,
      status: 'success',
      at: h(0, 9, 12),
      icon: 'in',
    }),
    T({
      id: 'x3',
      kind: 'bus',
      title: 'ABC Transport',
      meta: 'Lagos → Ibadan · Sat',
      amount: -950_000,
      status: 'pending',
      at: h(1, 20, 4),
      icon: 'bus',
      detail: { Route: 'Jibowu, Lagos → Challenge, Ibadan', Departs: '07:30', Seat: '9' },
    }),
    T({
      id: 'x4',
      kind: 'flight',
      title: 'Air Peace P4 7122',
      meta: 'Lagos → Abuja',
      amount: -8_640_000,
      fee: 150_000,
      status: 'success',
      at: h(3, 13, 20),
      icon: 'plane',
      ref: 'HB-PNR-K7Q2LM',
      detail: {
        From: 'LOS',
        To: 'ABV',
        FromCity: 'Lagos',
        ToCity: 'Abuja',
        Departs: '07:15',
        Arrives: '08:20',
        Date: String(flightDay),
        Seat: '14C',
        Flight: 'P4 7122',
        Airline: 'Air Peace',
        Duration: '1h 05m',
        Passenger: 'Tolu Adebayo',
        Booking: 'K7Q2LM',
        Gate: 'B4',
      },
    }),
    T({
      id: 'x5',
      kind: 'bill',
      title: 'MTN Airtime',
      meta: '0803 412 7781',
      amount: -200_000,
      status: 'success',
      at: h(4, 8, 30),
      icon: 'phone',
    }),
    T({
      id: 'x6',
      kind: 'store',
      title: 'Adire House',
      meta: 'Adire tote bag',
      amount: -1_100_000,
      status: 'success',
      at: h(6, 19, 2),
      icon: 'store',
    }),
    T({
      id: 'x7',
      kind: 'bill',
      title: 'DStv Compact',
      meta: 'Smartcard 7023 118 455',
      amount: -1_570_000,
      fee: 10_000,
      status: 'success',
      at: h(9, 11, 45),
      icon: 'tv',
    }),
    T({
      id: 'x8',
      kind: 'fund',
      title: 'Money in from Access Bank',
      meta: 'Salary',
      amount: 18_500_000,
      status: 'success',
      at: h(12, 8, 0),
      icon: 'in',
    }),
    T({
      id: 'x9',
      kind: 'bill',
      title: 'Glo Data',
      meta: '10 GB · 30 days',
      amount: -500_000,
      status: 'success',
      at: h(14, 21, 10),
      icon: 'wifi',
    }),
  ];
  // Recipients: accounts are NUBAN-valid for their bank (checked in banks.test.ts).
  const recipients: Recipient[] = [
    {
      id: 'r1',
      name: 'Ada Okafor',
      bankCode: '100004',
      account: ACCT.ada,
      saved: false,
      lastSentAt: h(0, 9, 41),
    },
    {
      id: 'r2',
      name: 'Kunle Bello',
      bankCode: '090267',
      account: ACCT.kunle,
      saved: false,
      lastSentAt: h(5, 14, 3),
    },
    {
      id: 'r3',
      name: 'Mum',
      bankCode: '011',
      account: ACCT.mum,
      saved: true,
      lastSentAt: h(8, 10, 0),
    },
    {
      id: 'r4',
      name: 'Chidi Eze',
      bankCode: '058',
      account: ACCT.chidi,
      saved: false,
      lastSentAt: h(20, 16, 30),
    },
    {
      id: 'r5',
      name: 'Mr Ajayi',
      bankCode: '057',
      account: ACCT.ajayi,
      saved: true,
      lastSentAt: h(27, 9, 0),
    },
  ];
  const TR = (id: string, r: Recipient, bank: string, amount: number, at: number, note: string) =>
    T({
      id,
      kind: 'transfer',
      title: (amount < 0 ? 'To ' : 'From ') + r.name,
      meta: bank + (note ? ' · ' + note : ''),
      amount,
      fee: amount < 0 ? 1_000 : 0,
      status: 'success',
      at,
      icon: 'person',
      detail: {
        Recipient: r.name,
        Bank: bank,
        Account: r.account,
        Note: note,
        'Session ID': '1000042612' + id.replace(/\D/g, '').padStart(6, '0') + '4417',
      },
    });
  txns.push(
    TR('tr1', recipients[0], 'OPay', -4_500_000, h(0, 9, 41), 'Rent share'),
    TR('tr2', recipients[0], 'OPay', 1_500_000, h(2, 18, 20), 'Refund for tickets'),
    TR('tr3', recipients[1], 'Kuda', -800_000, h(5, 14, 3), 'Suya and drinks'),
    TR('tr4', recipients[2], 'First Bank', -3_000_000, h(8, 10, 0), 'Upkeep'),
    TR('tr5', recipients[0], 'OPay', -1_250_000, h(16, 20, 15), 'Owambe'),
    TR('tr6', recipients[3], 'GTBank', -2_500_000, h(20, 16, 30), 'Laptop repair'),
    TR('tr7', recipients[4], 'Zenith', -35_000_000, h(27, 9, 0), 'December rent'),
    TR('tr8', recipients[2], 'First Bank', -2_000_000, h(38, 12, 0), 'Upkeep'),
  );
  txns.sort((a, b) => b.at - a.at);
  return {
    v: 2,
    recipients,
    balance: 4_825_000,
    txns,
    fees: {
      electricity: 10_000,
      airtime: 0,
      data: 0,
      tv: 10_000,
      flight: 150_000,
      bus: 0,
      delivery: 150_000,
      withdraw: 0,
      transfer: 1_000,
      storeCommissionPct: 5,
      payoutFee: 5_000,
    },
    nextOutcome: 'success',
    latencyMs: 1400,
    products: PRODUCTS.map((p) => ({ ...p })),
    cart: [],
    orders,
    vendor: {
      name: VENDOR,
      available,
      settlement: { bank: 'Access Bank', last4: '6789' },
      payouts,
    },
    notifs: [
      {
        id: 'n1',
        title: 'Check-in opens tomorrow',
        body: 'Air Peace P4 7122 to Abuja. Online check-in opens 24 hours before departure.',
        at: h(0, 18, 0),
        read: false,
      },
      {
        id: 'n2',
        title: '₦20,000.00 received',
        body: 'From Tolu Adebayo, GTBank. Your balance is up to date.',
        at: h(0, 9, 12),
        read: false,
      },
      {
        id: 'n3',
        title: 'Token ready',
        body: 'Ikeja Electric token 4821 0937 5520 1164 0082 · 98.2 kWh.',
        at: h(0, 17, 42),
        read: true,
      },
    ],
    inFlight: null,
  };
}
