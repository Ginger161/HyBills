import type { RouteMap } from './routes';
import { Home } from '../screens/home/Home';
import { Activity } from '../screens/home/Activity';
import { Receipt } from '../screens/Receipt';
import { BillFlow } from '../screens/pay/BillFlow';
import { PayTab } from '../screens/pay/PayTab';
import { SoonService } from '../screens/pay/SoonService';
import { Assistant } from '../screens/pay/Assistant';
import { AddMoney } from '../screens/wallet/AddMoney';
import { Withdraw } from '../screens/wallet/Withdraw';
import { TravelTab } from '../screens/travel/TravelTab';
import { FlightFlow } from '../screens/travel/FlightFlow';
import { Trip } from '../screens/travel/Trip';
import { StoreTab } from '../screens/store/StoreTab';
import { Product } from '../screens/store/Product';
import { Cart } from '../screens/store/Cart';
import { Orders } from '../screens/store/Orders';
import { MeTab } from '../screens/me/MeTab';
import { Appearance } from '../screens/me/Appearance';
import { Transfer } from '../screens/transfer/Transfer';
import { Profile, Security, NotifSettings, Support, Legal } from '../screens/me/MeScreens';
import {
  VendorOverview,
  VendorOrders,
  VendorProducts,
  VendorPayouts,
  VendorOrder,
} from '../screens/vendor/Vendor';

export const ROUTES: RouteMap = {
  home: Home,
  activity: Activity,
  receipt: Receipt,
  bill: BillFlow,
  service: SoonService,
  assistant: Assistant,
  'add-money': AddMoney,
  withdraw: Withdraw,
  flights: FlightFlow,
  trip: Trip,
  product: Product,
  cart: Cart,
  orders: Orders,
  profile: Profile,
  security: Security,
  'notif-settings': NotifSettings,
  support: Support,
  legal: Legal,
  appearance: Appearance,
  transfer: Transfer,
  'v-order': VendorOrder,
  pay: PayTab,
  travel: TravelTab,
  store: StoreTab,
  me: MeTab,
  'v-overview': VendorOverview,
  'v-orders': VendorOrders,
  'v-products': VendorProducts,
  'v-payouts': VendorPayouts,
};
