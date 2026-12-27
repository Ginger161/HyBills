import type { ComponentType } from 'react';

export type Tab = 'home' | 'pay' | 'travel' | 'store' | 'me';
export type VTab = 'overview' | 'orders' | 'products' | 'payouts';
export type Mode = 'customer' | 'vendor';
export interface Route {
  name: string;
  params?: Record<string, unknown>;
}
export type RouteMap = Record<string, ComponentType>;

export const CUSTOMER_TABS: { id: Tab; label: string; route: string }[] = [
  { id: 'home', label: 'Home', route: 'home' },
  { id: 'pay', label: 'Pay', route: 'pay' },
  { id: 'travel', label: 'Travel', route: 'travel' },
  { id: 'store', label: 'Store', route: 'store' },
  { id: 'me', label: 'Me', route: 'me' },
];
export const VENDOR_TABS: { id: VTab; label: string; route: string }[] = [
  { id: 'overview', label: 'Overview', route: 'v-overview' },
  { id: 'orders', label: 'Orders', route: 'v-orders' },
  { id: 'products', label: 'Products', route: 'v-products' },
  { id: 'payouts', label: 'Payouts', route: 'v-payouts' },
];
