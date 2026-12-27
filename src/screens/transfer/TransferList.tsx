import { useMemo } from 'react';
import { TabScreen } from '../common';
import { Avatar } from '../../ui/Avatar';
import { Button } from '../../ui/Button';
import { Plus } from '../../design/icons';
import { useDemo } from '../../demo/store';
import { useNav } from '../../nav/Navigator';
import { bankByCode } from '../../lib/banks';
import { when } from '../../lib/format';
import { useTransferDraft } from './draft';

/** Workspace Transfer list pane: recent people, then everyone you've paid. Picking one fills the form beside it. */
export function TransferList() {
  const nav = useNav();
  const recipients = useDemo((s) => s.recipients);
  const draft = useTransferDraft();
  const recent = useMemo(
    () => [...recipients].sort((a, b) => (b.lastSentAt ?? 0) - (a.lastSentAt ?? 0)),
    [recipients],
  );
  const saved = recent.filter((r) => r.saved),
    others = recent.filter((r) => !r.saved);
  const open = (account: string, bankCode: string) =>
    nav.push({ name: 'transfer', params: { account, bankCode } });
  const Row = ({ r }: { r: (typeof recipients)[number] }) => (
    <button
      data-row
      onClick={() => open(r.account, r.bankCode)}
      aria-current={
        draft.account === r.account && draft.bankCode === r.bankCode ? 'true' : undefined
      }
      className="ws-row"
    >
      <Avatar name={r.name} size={40} />
      <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
        <span style={{ fontWeight: 500 }}>{r.name}</span>
        <span className="muted" style={{ fontSize: 13 }}>
          {bankByCode(r.bankCode)?.short} · ••• {r.account.slice(-4)}
        </span>
      </span>
      {r.lastSentAt && (
        <span className="faint" style={{ fontSize: 12 }}>
          {when(r.lastSentAt).split(',')[0]}
        </span>
      )}
    </button>
  );
  return (
    <TabScreen title="Transfer">
      <Button
        block
        variant="secondary"
        style={{ marginTop: 8 }}
        onClick={() => {
          draft.clear();
          nav.push({ name: 'transfer' });
        }}
      >
        <Plus size={18} />
        New transfer
      </Button>
      <div className="label" style={{ margin: '20px 0 10px' }}>
        Recent
      </div>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
        {recent.slice(0, 5).map((r) => (
          <button
            key={r.id}
            onClick={() => open(r.account, r.bankCode)}
            style={{
              border: 0,
              background: 'transparent',
              color: 'var(--ink)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
              cursor: 'pointer',
              width: 60,
              padding: 0,
            }}
          >
            <Avatar name={r.name} size={48} />
            <span
              style={{
                fontSize: 12,
                maxWidth: 60,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {/^(Mr|Mrs|Ms|Dr)\b/.test(r.name) ? r.name : r.name.split(' ')[0]}
            </span>
          </button>
        ))}
      </div>
      {saved.length > 0 && (
        <>
          <div className="label" style={{ margin: '22px 0 4px' }}>
            Saved
          </div>
          {saved.map((r) => (
            <Row key={r.id} r={r} />
          ))}
        </>
      )}
      {others.length > 0 && (
        <>
          <div className="label" style={{ margin: '22px 0 4px' }}>
            Everyone you’ve paid
          </div>
          {others.map((r) => (
            <Row key={r.id} r={r} />
          ))}
        </>
      )}
    </TabScreen>
  );
}
