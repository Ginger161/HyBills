import type { RouteMap } from './routes'
import { Home } from '../screens/home/Home'
import { Activity } from '../screens/home/Activity'
import { Receipt } from '../screens/Receipt'
import { Placeholder } from '../screens/Placeholder'
import { BillFlow } from '../screens/pay/BillFlow'

export const ROUTES: RouteMap = {
  home: Home,
  activity: Activity,
  receipt: Receipt,
  bill: BillFlow,
  pay: Placeholder, travel: Placeholder, store: Placeholder, me: Placeholder,
  'v-overview': Placeholder, 'v-orders': Placeholder, 'v-products': Placeholder, 'v-payouts': Placeholder,
}
