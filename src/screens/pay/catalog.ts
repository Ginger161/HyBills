import type { Route } from '../../nav/routes';

export type Section = 'Bills' | 'Transit' | 'Lifestyle' | 'Business tools';
export interface ServiceDef {
  key: string;
  title: string;
  icon: string;
  section: Section;
  level: 1 | 2;
  route: Route;
  blurb: string;
}

export const SERVICES: ServiceDef[] = [
  {
    key: 'airtime',
    title: 'Airtime',
    icon: 'phone',
    section: 'Bills',
    level: 1,
    route: { name: 'bill', params: { service: 'airtime' } },
    blurb: 'Any network, any number',
  },
  {
    key: 'data',
    title: 'Data',
    icon: 'wifi',
    section: 'Bills',
    level: 2,
    route: { name: 'service', params: { key: 'data' } },
    blurb: 'Daily, weekly and monthly bundles',
  },
  {
    key: 'electricity',
    title: 'Electricity',
    icon: 'bolt',
    section: 'Bills',
    level: 1,
    route: { name: 'bill', params: { service: 'electricity' } },
    blurb: 'Prepaid tokens and postpaid bills',
  },
  {
    key: 'tv',
    title: 'Cable TV',
    icon: 'tv',
    section: 'Bills',
    level: 2,
    route: { name: 'service', params: { key: 'tv' } },
    blurb: 'DStv, GOtv, StarTimes, Showmax',
  },
  {
    key: 'education',
    title: 'Education PINs',
    icon: 'book',
    section: 'Bills',
    level: 2,
    route: { name: 'service', params: { key: 'education' } },
    blurb: 'WAEC, NECO, JAMB',
  },
  {
    key: 'gaming',
    title: 'Gaming',
    icon: 'game',
    section: 'Bills',
    level: 2,
    route: { name: 'service', params: { key: 'gaming' } },
    blurb: 'Fund betting and game wallets',
  },
  {
    key: 'giftcards',
    title: 'Gift cards',
    icon: 'gift',
    section: 'Bills',
    level: 2,
    route: { name: 'service', params: { key: 'giftcards' } },
    blurb: 'Apple, Google Play, Netflix, Steam',
  },
  {
    key: 'cowry',
    title: 'Cowry Card',
    icon: 'transit',
    section: 'Transit',
    level: 2,
    route: { name: 'service', params: { key: 'cowry' } },
    blurb: 'Top up for BRT, LagRide and the Blue Line',
  },
  {
    key: 'splits',
    title: 'Premium Splits',
    icon: 'users',
    section: 'Lifestyle',
    level: 2,
    route: { name: 'service', params: { key: 'splits' } },
    blurb: 'Share Netflix, Spotify and more, pay your part',
  },
  {
    key: 'boosts',
    title: 'Social boosts',
    icon: 'megaphone',
    section: 'Lifestyle',
    level: 2,
    route: { name: 'service', params: { key: 'boosts' } },
    blurb: 'Grow a page or a post',
  },
  {
    key: 'bulksms',
    title: 'Bulk SMS',
    icon: 'sms',
    section: 'Business tools',
    level: 2,
    route: { name: 'service', params: { key: 'bulksms' } },
    blurb: 'Reach customers with your sender name',
  },
  {
    key: 'vtu',
    title: 'VTU reseller',
    icon: 'chart',
    section: 'Business tools',
    level: 2,
    route: { name: 'service', params: { key: 'vtu' } },
    blurb: 'Sell airtime and data at a discount',
  },
  {
    key: 'pins',
    title: 'Recharge PINs',
    icon: 'printer',
    section: 'Business tools',
    level: 2,
    route: { name: 'service', params: { key: 'pins' } },
    blurb: 'Print recharge cards for your shop',
  },
];
export const SECTIONS: Section[] = ['Bills', 'Transit', 'Lifestyle', 'Business tools'];
