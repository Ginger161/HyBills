import type { RouteMap } from './routes'
import { Home } from '../screens/home/Home'
import { Activity } from '../screens/home/Activity'
import { Receipt } from '../screens/Receipt'
import { Placeholder } from '../screens/Placeholder'
import { BillFlow } from '../screens/pay/BillFlow'
import { PayTab } from '../screens/pay/PayTab'
import { SoonService } from '../screens/pay/SoonService'
import { Assistant } from '../screens/pay/Assistant'
import { AddMoney } from '../screens/wallet/AddMoney'
import { Withdraw } from '../screens/wallet/Withdraw'

export const ROUTES: RouteMap = {
  home: Home,
  activity: Activity,
  receipt: Receipt,
  bill: BillFlow,
  service: SoonService,
  assistant: Assistant,
  'add-money': AddMoney,
  withdraw: Withdraw,
  pay: PayTab, travel: Placeholder, store: Placeholder, me: Placeholder,
  'v-overview': Placeholder, 'v-orders': Placeholder, 'v-products': Placeholder, 'v-payouts': Placeholder,
}
