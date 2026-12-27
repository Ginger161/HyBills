import { create } from 'zustand';
import { seedState, VENDOR } from './seed';
import type {
  DemoData,
  FeeKey,
  Fees,
  Notif,
  Order,
  Outcome,
  PayInput,
  Recipient,
  Txn,
} from './types';
import { NOTIFY_KEY } from '../ui/Soon';
import { formatNaira } from '../lib/money';

export { seedState };
export const STORAGE_KEY = 'hybills-demo';

/** Saved data → current shape. v2 passes through; v1 keeps balance, txns and fees and gains recipients and the transfer fee; anything else is the seed. */
export function migrate(raw: unknown): DemoData {
  const seed = seedState();
  const d = raw as (Omit<Partial<DemoData>, 'v'> & { v?: number }) | null;
  if (
    !d ||
    typeof d !== 'object' ||
    (d.v !== 1 && d.v !== 2) ||
    typeof d.balance !== 'number' ||
    !Array.isArray(d.txns)
  )
    return seed;
  const fees = { ...seed.fees, ...(d.fees ?? {}) };
  return {
    ...seed,
    ...d,
    v: 2,
    fees,
    recipients: Array.isArray(d.recipients) ? d.recipients : seed.recipients,
    inFlight: null,
  } as DemoData;
}

export function loadInitial(): DemoData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? migrate(JSON.parse(raw)) : seedState();
  } catch {
    return seedState();
  }
}

/** A successful transfer to this account for this amount in the last 2 minutes, if any. */
export function isDuplicate(
  txns: Txn[],
  account: string,
  amount: number,
  now: number,
): Txn | undefined {
  return txns.find(
    (t) =>
      t.kind === 'transfer' &&
      t.status === 'success' &&
      t.amount === -amount &&
      t.detail.Account === account &&
      now - t.at <= 120_000 &&
      now >= t.at,
  );
}

export interface SendInput {
  recipient: Omit<Recipient, 'id' | 'lastSentAt'>;
  amount: number;
  note?: string;
  save?: boolean;
  bankName?: string;
}

let seq = 0;
const uid = (p: string) => p + Date.now().toString(36).slice(-5) + (seq++).toString(36);
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const refCode = () =>
  'HB-' +
  Math.floor(1000 + Math.random() * 9000) +
  '-' +
  Math.random().toString(36).slice(2, 5).toUpperCase();

export interface Demo extends DemoData {
  pay(input: PayInput): Promise<Txn>;
  fund(amount: number, from: string): Promise<Txn>;
  addToCart(productId: string): void;
  setQty(productId: string, qty: number): void;
  checkout(): Promise<Order[]>;
  advanceOrder(id: string): void;
  withdrawPayout(): Promise<void>;
  markRead(): void;
  setBalance(kobo: number): void;
  setFee(key: keyof Fees, value: number): void;
  setOutcome(o: Outcome): void;
  setLatency(ms: number): void;
  sendTransfer(amount: number, from: string): Promise<Txn>;
  sendMoney(input: SendInput): Promise<Txn>;
  receiveTransfer(amount: number, from: string, bank: string): Txn;
  reset(): void;
}

export const useDemo = create<Demo>()((set, get) => {
  const notify = (title: string, body: string) => {
    const n: Notif = { id: uid('n'), title, body, at: Date.now(), read: false };
    set((s) => ({ notifs: [n, ...s.notifs] }));
  };
  const takeOutcome = (): Outcome => {
    const o = get().nextOutcome;
    if (o !== 'success') set({ nextOutcome: 'success' });
    return o;
  };

  return {
    ...loadInitial(),

    async pay(input) {
      const s = get();
      if (s.inFlight) throw new Error('BUSY');
      const fee = input.feeKey ? (s.fees[input.feeKey] ?? 0) : 0;
      const total = input.amount + fee;
      if (total > s.balance) throw new Error('INSUFFICIENT');
      const id = uid('t');
      set({ inFlight: id, balance: s.balance - total });
      await wait(get().latencyMs);
      const outcome = takeOutcome();
      const status = outcome === 'fail' ? 'failed' : outcome;
      const txn: Txn = {
        id,
        kind: input.kind,
        title: input.title,
        meta: input.meta,
        amount: -input.amount,
        fee,
        status,
        at: Date.now(),
        ref: refCode(),
        icon: input.icon ?? input.kind,
        detail: input.detail,
      };
      set((st) => ({ txns: [txn, ...st.txns], inFlight: null }));
      if (outcome === 'fail') {
        setTimeout(() => {
          const r: Txn = {
            id: uid('r'),
            kind: 'refund',
            title: 'Refund · ' + input.title,
            meta: 'Returned to your wallet',
            amount: total,
            fee: 0,
            status: 'success',
            at: Date.now(),
            ref: txn.ref,
            icon: 'in',
            detail: { For: txn.ref },
          };
          set((st) => ({ balance: st.balance + total, txns: [r, ...st.txns] }));
          notify(
            formatNaira(total) + ' returned',
            `${input.title} didn't go through, so we put the money back.`,
          );
        }, 2400);
      }
      return txn;
    },

    async fund(amount, from) {
      const t: Txn = {
        id: uid('t'),
        kind: 'fund',
        title: 'Money in from ' + from.split(' · ')[0],
        meta: from.split(' · ')[1] ?? 'Transfer',
        amount,
        fee: 0,
        status: 'success',
        at: Date.now(),
        ref: refCode(),
        icon: 'in',
        detail: { From: from },
      };
      set((s) => ({ balance: s.balance + amount, txns: [t, ...s.txns] }));
      notify(formatNaira(amount) + ' received', 'From ' + from + '. Your balance is up to date.');
      return t;
    },

    addToCart(productId) {
      set((s) => {
        const line = s.cart.find((c) => c.productId === productId);
        return {
          cart: line
            ? s.cart.map((c) => (c.productId === productId ? { ...c, qty: c.qty + 1 } : c))
            : [...s.cart, { productId, qty: 1 }],
        };
      });
    },
    setQty(productId, qty) {
      set((s) => ({
        cart:
          qty <= 0
            ? s.cart.filter((c) => c.productId !== productId)
            : s.cart.map((c) => (c.productId === productId ? { ...c, qty } : c)),
      }));
    },

    async checkout() {
      const s = get();
      if (s.inFlight) throw new Error('BUSY');
      if (!s.cart.length) throw new Error('EMPTY');
      const lines = s.cart.map((c) => ({ ...c, p: s.products.find((p) => p.id === c.productId)! }));
      const sub = lines.reduce((a, l) => a + l.p.price * l.qty, 0);
      const total = sub + s.fees.delivery;
      if (total > s.balance) throw new Error('INSUFFICIENT');
      const id = uid('t');
      set({ inFlight: id, balance: s.balance - total });
      await wait(get().latencyMs);
      const orders: Order[] = lines.map((l, i) => ({
        id: 'ORD-' + (400 + get().orders.length + i),
        productId: l.p.id,
        vendor: l.p.vendor,
        title: l.p.title,
        qty: l.qty,
        total: l.p.price * l.qty,
        buyer: 'Tolu A.',
        city: 'Lagos',
        status: 'pending',
        at: Date.now(),
      }));
      const txn: Txn = {
        id,
        kind: 'store',
        title: lines.length === 1 ? lines[0].p.vendor : 'HyBills Store',
        meta: lines.map((l) => l.p.title).join(', '),
        amount: -sub,
        fee: s.fees.delivery,
        status: 'success',
        at: Date.now(),
        ref: refCode(),
        icon: 'store',
        detail: { Orders: orders.map((o) => o.id).join(', '), Delivery: 'Within 2 days, Lagos' },
      };
      set((st) => ({
        inFlight: null,
        cart: [],
        orders: [...orders, ...st.orders],
        txns: [txn, ...st.txns],
        products: st.products.map((p) => {
          const l = lines.find((x) => x.productId === p.id);
          return l ? { ...p, stock: Math.max(0, p.stock - l.qty) } : p;
        }),
      }));
      return orders;
    },

    advanceOrder(id) {
      const o = get().orders.find((x) => x.id === id);
      if (!o || o.status === 'fulfilled') return;
      const next = o.status === 'pending' ? 'processing' : 'fulfilled';
      const net = Math.round(o.total * (1 - get().fees.storeCommissionPct / 100));
      set((s) => ({
        orders: s.orders.map((x) => (x.id === id ? { ...x, status: next } : x)),
        vendor:
          next === 'fulfilled' && o.vendor === VENDOR
            ? { ...s.vendor, available: s.vendor.available + net }
            : s.vendor,
      }));
      if (o.buyer === 'Tolu A.')
        notify(
          next === 'processing' ? 'Your order is being packed' : 'Your order is on its way',
          `${o.title} from ${o.vendor}.`,
        );
    },

    async withdrawPayout() {
      const amt = get().vendor.available;
      if (amt <= 0) throw new Error('NOTHING');
      if (get().inFlight) throw new Error('BUSY');
      set({ inFlight: 'payout' });
      await wait(get().latencyMs);
      set((s) => ({
        inFlight: null,
        vendor: {
          ...s.vendor,
          available: 0,
          payouts: [
            { id: 'PO-' + (31 + s.vendor.payouts.length), amount: amt, at: Date.now() },
            ...s.vendor.payouts,
          ],
        },
      }));
    },

    markRead() {
      set((s) => ({ notifs: s.notifs.map((n) => ({ ...n, read: true })) }));
    },
    setBalance(kobo) {
      set({ balance: Math.max(0, Math.round(kobo)) });
    },
    setFee(key, value) {
      set((s) => ({ fees: { ...s.fees, [key]: Math.max(0, value) } }));
    },
    setOutcome(o) {
      set({ nextOutcome: o });
    },
    setLatency(ms) {
      set({ latencyMs: ms });
    },
    async sendTransfer(amount, from) {
      return get().fund(amount, from);
    },

    async sendMoney({ recipient, amount, note = '', save, bankName }) {
      const bank = bankName ?? recipient.bankCode;
      const session =
        '100004' +
        Date.now().toString().slice(-12) +
        Math.floor(Math.random() * 1e6)
          .toString()
          .padStart(6, '0');
      const t = await get().pay({
        kind: 'transfer',
        title: 'To ' + recipient.name,
        meta: bank + (note ? ' · ' + note : ''),
        amount,
        feeKey: 'transfer',
        icon: 'person',
        detail: {
          Recipient: recipient.name,
          Bank: bank,
          Account: recipient.account,
          Note: note,
          'Session ID': session,
        },
      });
      set((s) => {
        const i = s.recipients.findIndex(
          (r) => r.account === recipient.account && r.bankCode === recipient.bankCode,
        );
        const now = Date.now();
        if (i >= 0)
          return {
            recipients: s.recipients.map((r, k) =>
              k === i ? { ...r, lastSentAt: now, saved: r.saved || !!save } : r,
            ),
          };
        return {
          recipients: [
            { ...recipient, id: uid('r'), saved: !!save, lastSentAt: now },
            ...s.recipients,
          ],
        };
      });
      return t;
    },

    receiveTransfer(amount, from, bank) {
      const t: Txn = {
        id: uid('t'),
        kind: 'transfer',
        title: 'From ' + from,
        meta: bank,
        amount,
        fee: 0,
        status: 'success',
        at: Date.now(),
        ref: refCode(),
        icon: 'person',
        detail: { Recipient: from, Bank: bank, 'Session ID': '100004' + Date.now() },
      };
      set((s) => ({ balance: s.balance + amount, txns: [t, ...s.txns] }));
      notify(formatNaira(amount) + ' received', 'From ' + from + ', ' + bank + '.');
      return t;
    },
    reset() {
      try {
        localStorage.removeItem(NOTIFY_KEY);
      } catch {
        /* ignore */
      }
      set({ ...seedState() });
    },
  };
});

if (import.meta.env.DEV) (window as unknown as { __demo: typeof useDemo }).__demo = useDemo;

let applyingRemote = false;
const DATA_SKIP_WHEN_BUSY = [
  'balance',
  'txns',
  'cart',
  'orders',
  'products',
  'notifs',
  'recipients',
  'vendor',
] as const;

/** Keep tabs of this browser in step: another tab's saved state is applied here without a reload.
 * While this tab has a payment in flight, only settings (fees, outcome, latency) are taken, so a held payment is never rolled back. */
export function startSync(): () => void {
  const on = (e: StorageEvent) => {
    if (e.key !== STORAGE_KEY || !e.newValue) return;
    let incoming: DemoData;
    try {
      incoming = migrate(JSON.parse(e.newValue));
    } catch {
      return;
    }
    const { inFlight, ...rest } = incoming;
    void inFlight;
    const patch: Partial<DemoData> = { ...rest };
    if (useDemo.getState().inFlight) {
      for (const k of DATA_SKIP_WHEN_BUSY) delete patch[k];
      deferred = incoming; // merged in when the payment finishes, so the other tab's action isn't lost
    }
    applyingRemote = true;
    try {
      useDemo.setState(patch);
    } finally {
      applyingRemote = false;
    }
  };
  // Remember the state just before a payment holds money: the other tab's changes are measured against it.
  const unsub = useDemo.subscribe((st, prev) => {
    if (st.inFlight && !prev.inFlight) {
      base = prev;
      deferred = null;
    }
    if (!st.inFlight && prev.inFlight && deferred && base) {
      const d = deferred;
      deferred = null;
      useDemo.setState(mergeDeferred(st, base, d));
    }
  });
  window.addEventListener('storage', on);
  return () => {
    window.removeEventListener('storage', on);
    unsub();
  };
}

let deferred: DemoData | null = null;
let base: DemoData | null = null;
/** Another tab changed data while this tab was paying. Apply what it did, on top of the payment:
 * its balance change, its new transactions and notifications. A reset there (our history gone) wins outright. */
export function mergeDeferred(
  local: DemoData,
  before: DemoData,
  remote: DemoData,
): Partial<DemoData> {
  const remoteIds = new Set(remote.txns.map((t) => t.id));
  if (before.txns.length && !remoteIds.has(before.txns[0].id)) {
    const { inFlight, ...r } = remote;
    void inFlight;
    return r;
  }
  const localIds = new Set(local.txns.map((t) => t.id));
  const added = remote.txns.filter((t) => !localIds.has(t.id));
  const notifIds = new Set(local.notifs.map((n) => n.id));
  return {
    balance: Math.max(0, local.balance + (remote.balance - before.balance)),
    txns: [...added, ...local.txns].sort((a, b) => b.at - a.at),
    notifs: [...remote.notifs.filter((n) => !notifIds.has(n.id)), ...local.notifs],
  };
}

useDemo.subscribe((s) => {
  if (applyingRemote) return;
  try {
    const data = Object.fromEntries(Object.entries(s).filter(([, v]) => typeof v !== 'function'));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* storage full or blocked: demo keeps running in memory */
  }
});

export type { FeeKey };
