import { useMemo, useState } from 'react'
import { Screen } from '../common'
import { ListRow } from '../../ui/ListRow'
import { useDemo } from '../../demo/store'
import { useNav } from '../../nav/Navigator'
import { formatNaira } from '../../lib/money'
import { when, monthLabel } from '../../lib/format'
import { TxnIcon } from '../../lib/txnIcon'

const FILTERS: { k: string; l: string; f: (kind: string) => boolean }[] = [
  { k: 'all', l: 'All', f: () => true },
  { k: 'bills', l: 'Bills', f: k => k === 'bill' },
  { k: 'travel', l: 'Travel', f: k => k === 'flight' || k === 'bus' },
  { k: 'store', l: 'Store', f: k => k === 'store' },
  { k: 'in', l: 'Money in', f: k => k === 'fund' || k === 'refund' },
]

export function Activity() {
  const nav = useNav()
  const txns = useDemo(s => s.txns)
  const [f, setF] = useState('all')
  const groups = useMemo(() => {
    const out: { m: string; items: typeof txns }[] = []
    txns.filter(t => FILTERS.find(x => x.k === f)!.f(t.kind)).forEach(t => {
      const m = monthLabel(t.at); const g = out.find(x => x.m === m)
      if (g) g.items.push(t); else out.push({ m, items: [t] })
    })
    return out
  }, [txns, f])
  return (
    <Screen title="Activity">
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', margin: '4px -20px 8px', padding: '0 20px' }}>
        {FILTERS.map(x => <button key={x.k} className="chip" aria-pressed={f === x.k} onClick={() => setF(x.k)}>{x.l}</button>)}
      </div>
      {groups.map(g => (
        <div key={g.m}>
          <div style={{ fontSize: 12, color: 'var(--ink-3)', margin: '16px 0 4px', fontWeight: 600, letterSpacing: .3, textTransform: 'uppercase' }}>{g.m}</div>
          {g.items.map(t => (
            <ListRow key={t.id} icon={<TxnIcon txn={t} />} title={t.title} sub={`${when(t.at)} · ${t.meta}`}
              end={<><span style={{ color: t.amount > 0 ? 'var(--accent-ink)' : undefined }}>{t.amount > 0 ? '+' : '−'}{formatNaira(Math.abs(t.amount))}</span>{t.status !== 'success' && <span style={{ fontSize: 12, color: 'var(--amber-ink)' }}>{t.status === 'pending' ? 'Pending' : 'Failed'}</span>}</>}
              onClick={() => nav.push({ name: 'receipt', params: { txnId: t.id } })} />
          ))}
        </div>
      ))}
      {!groups.length && <p className="muted" style={{ textAlign: 'center', marginTop: 40 }}>Nothing here yet.</p>}
    </Screen>
  )
}
