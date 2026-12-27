import {
  ArrowDown,
  Bolt,
  Bus,
  Phone,
  Plane,
  Store,
  Tv,
  Wifi,
  Bank,
  Refresh,
  Book,
  Game,
  Gift,
  Transit,
} from '../design/icons';
import type { Txn } from '../demo/types';
import { initials } from '../screens/transfer/match';

const MAP: Record<string, typeof Bolt> = {
  bolt: Bolt,
  electricity: Bolt,
  bus: Bus,
  phone: Phone,
  airtime: Phone,
  plane: Plane,
  flight: Plane,
  store: Store,
  tv: Tv,
  wifi: Wifi,
  data: Wifi,
  in: ArrowDown,
  fund: ArrowDown,
  withdraw: Bank,
  refund: Refresh,
  book: Book,
  game: Game,
  gift: Gift,
  transit: Transit,
};
export function TxnIcon({
  txn,
  size = 18,
}: {
  txn: Pick<Txn, 'icon' | 'kind'> & Partial<Pick<Txn, 'detail'>>;
  size?: number;
}) {
  if (txn.kind === 'transfer' && txn.detail?.Recipient)
    return (
      <span
        aria-hidden
        style={{ fontSize: Math.round(size * 0.72), fontWeight: 600, letterSpacing: 0.3 }}
      >
        {initials(txn.detail.Recipient)}
      </span>
    );
  const I = MAP[txn.icon] ?? MAP[txn.kind] ?? Bank;
  return <I size={size} />;
}
