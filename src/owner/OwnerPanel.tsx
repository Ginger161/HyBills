import { useState, type ReactNode } from 'react'
import { BusinessOverview } from './BusinessOverview'
import { SoonSheet } from '../ui/Soon'
import { useDemo } from '../demo/store'
import { formatNaira } from '../lib/money'
import type { Fees, Outcome } from '../demo/types'
import './owner.css'

function Section({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return (
    <section className="own-sec">
      <header><h3>{title}</h3>{sub && <p>{sub}</p>}</header>
      {children}
    </section>
  )
}

function NairaField({ label, kobo, onSet, step = 50 }: { label: string; kobo: number; onSet: (k: number) => void; step?: number }) {
  const [v, setV] = useState<string | null>(null)
  const commit = () => { if (v != null) { const n = Number(v.replace(/[^\d.]/g, '')); if (Number.isFinite(n)) onSet(Math.round(n * 100)); setV(null) } }
  return (
    <label className="own-field">
      <span>{label}</span>
      <span className="own-input"><span>₦</span><input inputMode="decimal" step={step} value={v ?? String(kobo / 100)} onChange={e => setV(e.target.value)} onBlur={commit} onKeyDown={e => e.key === 'Enter' && (e.currentTarget.blur())} aria-label={label} /></span>
    </label>
  )
}

const FEES: [keyof Fees, string][] = [['electricity', 'Electricity fee'], ['airtime', 'Airtime fee'], ['flight', 'Flight booking fee'], ['delivery', 'Store delivery'], ['payoutFee', 'Vendor payout fee'], ['withdraw', 'Withdrawal fee']]

export function OwnerPanel() {
  const s = useDemo()
  const [sent, setSent] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [role, setRole] = useState<string | null>(null)
  return (
    <div className="own">
      <div className="own-head">
        <span className="own-kicker">Owner panel</span>
        <p>Control the preview while you tap through it. Changes show on the phone straight away.</p>
      </div>
      <Section title="Business overview"><BusinessOverview /></Section>
      <Section title="Customer wallet" sub="Tolu’s balance on the phone">
        <NairaField label="Balance" kobo={s.balance} onSet={s.setBalance} step={1000} />
        <button className="own-btn" disabled={sent} onClick={async () => { setSent(true); await s.sendTransfer(2_000_000, 'GTBank · Tolu Adebayo'); setTimeout(() => setSent(false), 1200) }}>{sent ? 'Sending…' : 'Send Tolu a ₦20,000 transfer'}</button>
      </Section>
      <Section title="Pricing" sub="Placeholder rates. Swap in the real ones any time.">
        <div className="own-grid">
          {FEES.map(([k, l]) => <NairaField key={k} label={l} kobo={s.fees[k]} onSet={v => s.setFee(k, v)} />)}
          <label className="own-field"><span>Store commission</span><span className="own-input"><input inputMode="decimal" value={s.fees.storeCommissionPct} onChange={e => { const n = Number(e.target.value); if (Number.isFinite(n)) s.setFee('storeCommissionPct', Math.min(30, n)) }} aria-label="Store commission percent" /><span>%</span></span></label>
        </div>
      </Section>
      <Section title="Next payment" sub="What happens the next time Tolu pays for something">
        <div className="own-seg" role="radiogroup" aria-label="Next payment outcome">
          {(['success', 'fail', 'pending'] as Outcome[]).map(o => <button key={o} role="radio" aria-checked={s.nextOutcome === o} onClick={() => s.setOutcome(o)}>{o === 'success' ? 'Succeeds' : o === 'fail' ? 'Fails, then refunds' : 'Stays pending'}</button>)}
        </div>
        <label className="own-field" style={{ marginTop: 4 }}>
          <span>Provider response time · {(s.latencyMs / 1000).toFixed(1)}s</span>
          <input type="range" min={400} max={5000} step={100} value={s.latencyMs} onChange={e => s.setLatency(Number(e.target.value))} aria-label="Provider response time" />
        </label>
      </Section>
      <Section title="Team" sub="Who else can run HyBills">
        <div className="own-grid">
          {[['Admins', 'Approve refunds, manage vendors, read every ledger'], ['Managers', 'Handle support chats and disputes, no money controls']].map(([t, d]) => (
            <button key={t} className="own-role" onClick={() => setRole(t)}><span>{t}<span className="soon">Soon</span></span><small>{d}</small></button>
          ))}
        </div>
      </Section>
      <Section title="Reset">
        {!confirm ? <button className="own-btn ghost" onClick={() => setConfirm(true)}>Reset the preview</button>
          : <div style={{ display: 'flex', gap: 8 }}><button className="own-btn danger" onClick={() => { s.reset(); setConfirm(false); location.reload() }}>Yes, start over</button><button className="own-btn ghost" onClick={() => setConfirm(false)}>Keep it</button></div>}
        <p className="own-note">Balance {formatNaira(s.balance)} · {s.txns.length} payments · {s.orders.filter(o => o.buyer === 'Tolu A.').length} store orders</p>
      </Section>
      <SoonSheet feature={`${role ?? ''} roles`} blurb="Invite your team with their own logins and limits. We’ll shape these roles together during the build." open={!!role} onClose={() => setRole(null)} />
    </div>
  )
}
