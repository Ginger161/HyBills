import type { Tab } from './routes';

export type Section =
  | 'home'
  | 'transfer'
  | 'pay'
  | 'activity'
  | 'travel'
  | 'store'
  | 'me'
  | 'v-overview'
  | 'v-orders'
  | 'v-products'
  | 'v-payouts';
export const CUSTOMER_SECTIONS: { id: Section; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'transfer', label: 'Transfer' },
  { id: 'pay', label: 'Pay bills' },
  { id: 'activity', label: 'Activity' },
  { id: 'travel', label: 'Travel' },
  { id: 'store', label: 'Store' },
  { id: 'me', label: 'Me' },
];
export const VENDOR_SECTIONS: { id: Section; label: string }[] = [
  { id: 'v-overview', label: 'Overview' },
  { id: 'v-orders', label: 'Orders' },
  { id: 'v-products', label: 'Products' },
  { id: 'v-payouts', label: 'Payouts' },
];
export const ALL_SECTIONS: Section[] = [...CUSTOMER_SECTIONS, ...VENDOR_SECTIONS].map((s) => s.id);

/** Which section a route belongs to on wide screens. Missing = it opens where you are. */
export const ROUTE_SECTION: Partial<Record<string, Section>> = {
  transfer: 'transfer',
  bill: 'pay',
  service: 'pay',
  assistant: 'pay',
  flights: 'travel',
  trip: 'travel',
  product: 'store',
  cart: 'store',
  orders: 'store',
  'add-money': 'home',
  withdraw: 'home',
  profile: 'me',
  security: 'me',
  'notif-settings': 'me',
  support: 'me',
  legal: 'me',
  appearance: 'me',
};

const PHONE_TABS: Section[] = ['home', 'pay', 'travel', 'store', 'me'];
/** The phone tab that shows a section. Transfer and Activity live under Home on a phone. */
export const SECTION_LABEL = Object.fromEntries(
  [...CUSTOMER_SECTIONS, ...VENDOR_SECTIONS].map((s) => [s.id, s.label]),
) as Record<Section, string>;
export const phoneTabOf = (s: Section): Tab | string =>
  s.startsWith('v-') ? s.slice(2) : PHONE_TABS.includes(s) ? (s as Tab) : 'home';
export const isPhoneTab = (s: Section) => s.startsWith('v-') || PHONE_TABS.includes(s);
export const sectionOfTab = (tab: string, vendor: boolean): Section =>
  (vendor && !tab.startsWith('v-') ? 'v-' + tab : tab) as Section;
