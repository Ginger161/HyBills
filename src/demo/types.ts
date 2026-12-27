export type TxnKind =
  'bill' | 'fund' | 'refund' | 'flight' | 'bus' | 'store' | 'withdraw' | 'transfer';
export type Status = 'success' | 'failed' | 'pending';
export type Outcome = 'success' | 'fail' | 'pending';
export type FeeKey =
  | 'electricity'
  | 'airtime'
  | 'data'
  | 'tv'
  | 'flight'
  | 'bus'
  | 'delivery'
  | 'withdraw'
  | 'transfer';

export interface Txn {
  id: string;
  kind: TxnKind;
  title: string;
  meta: string;
  amount: number; /* kobo, signed: negative leaves the wallet */
  fee: number;
  status: Status;
  at: number;
  ref: string;
  icon: string;
  detail: Record<string, string>;
}
export interface Product {
  id: string;
  vendor: string;
  title: string;
  price: number;
  stock: number;
  art: string;
  category: string;
  blurb: string;
}
export interface Order {
  id: string;
  productId: string;
  vendor: string;
  title: string;
  qty: number;
  total: number;
  buyer: string;
  city: string;
  status: 'pending' | 'processing' | 'fulfilled';
  at: number;
}
export interface Notif {
  id: string;
  title: string;
  body: string;
  at: number;
  read: boolean;
}
export interface Fees {
  electricity: number;
  airtime: number;
  data: number;
  tv: number;
  flight: number;
  bus: number;
  delivery: number;
  withdraw: number;
  transfer: number;
  storeCommissionPct: number;
  payoutFee: number;
}
export interface Recipient {
  id: string;
  name: string;
  bankCode: string;
  account: string;
  saved: boolean;
  lastSentAt?: number;
}
export interface Payout {
  id: string;
  amount: number;
  at: number;
}

export interface DemoData {
  v: 2;
  balance: number;
  txns: Txn[];
  fees: Fees;
  nextOutcome: Outcome;
  latencyMs: number;
  products: Product[];
  cart: { productId: string; qty: number }[];
  orders: Order[];
  vendor: {
    name: string;
    available: number;
    settlement: { bank: string; last4: string };
    payouts: Payout[];
  };
  notifs: Notif[];
  recipients: Recipient[];
  inFlight: string | null;
}

export interface PayInput {
  kind: TxnKind;
  title: string;
  meta: string;
  amount: number;
  detail: Record<string, string>;
  feeKey: FeeKey;
  icon?: string;
}
