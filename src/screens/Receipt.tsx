import { useNav, useRoute } from '../nav/Navigator';
import { useDemo } from '../demo/store';
import { Screen } from './common';
import { ReceiptView } from './ReceiptView';
import { Button } from '../ui/Button';
import { Share } from '../design/icons';
import { BANKS } from '../lib/banks';

const bankCodeOf = (short: string) =>
  BANKS.find((b) => b.short === short || b.code === short)?.code ?? '';

export function Receipt() {
  const nav = useNav();
  const { params } = useRoute<{ txnId: string }>();
  const txn = useDemo((s) => s.txns.find((t) => t.id === params.txnId));
  if (!txn)
    return (
      <Screen title="Receipt" close>
        <p className="muted">This receipt is no longer available.</p>
      </Screen>
    );
  const share = () => {
    const text = `HyBills receipt · ${txn.title} · ${txn.ref}`;
    if (navigator.share) navigator.share({ title: 'HyBills receipt', text }).catch(() => {});
    else navigator.clipboard?.writeText(text);
  };
  return (
    <Screen
      title={
        txn.kind === 'transfer'
          ? 'Transfer'
          : txn.kind === 'fund'
            ? 'Money in'
            : txn.kind === 'refund'
              ? 'Refund'
              : 'Receipt'
      }
      close
      footer={
        <div style={{ display: 'flex', gap: 10 }}>
          <Button variant="secondary" style={{ flex: 1 }} onClick={share}>
            <Share size={18} />
            Share
          </Button>
          {txn.kind === 'transfer' && txn.amount < 0 && txn.detail.Account ? (
            <Button
              style={{ flex: 1 }}
              onClick={() =>
                nav.push({
                  name: 'transfer',
                  params: {
                    account: txn.detail.Account,
                    bankCode: bankCodeOf(txn.detail.Bank),
                    amount: String(-txn.amount / 100),
                  },
                })
              }
            >
              Send again
            </Button>
          ) : (
            <Button style={{ flex: 1 }} onClick={nav.back}>
              Done
            </Button>
          )}
        </div>
      }
    >
      <ReceiptView
        txn={txn}
        phase="static"
        title={txn.title}
        amount={txn.amount}
        sub={`${txn.title} · ${txn.meta}`}
      />
    </Screen>
  );
}
