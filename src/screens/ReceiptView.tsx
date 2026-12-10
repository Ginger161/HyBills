import { useEffect, useState } from 'react'
import { Mark, type MarkMode } from '../design/Mark'
import { Check, Copy } from '../design/icons'
import { KV } from './common'
import { formatNaira, splitNaira } from '../lib/money'
import { when } from '../lib/format'
import type { Txn } from '../demo/types'
import '../ui/anim.css'

export type ReceiptPhase = 'waiting' | 'done' | 'failed' | 'refunded' | 'static'

const CODE_KEYS = ['Token', 'PIN', 'Booking', 'Code']

export function ReceiptView({ txn, phase, title, amount, sub, statusText }: { txn?: Txn; phase: ReceiptPhase; title: string; amount: number; sub: string; statusText?: string }) {
  const [copied, setCopied] = useState(false)
  const [token, setToken] = useState(0)
  useEffect(() => { setToken(t => t + 1) }, [phase])
  const mode: MarkMode = phase === 'waiting' ? 'loading' : phase === 'failed' ? 'fail' : phase === 'refunded' ? 'refund' : phase === 'static' ? (txn?.status === 'failed' ? 'fail' : 'static') : 'success'
  const status = statusText ?? (phase === 'waiting' ? 'Confirming with ' + title
    : phase === 'failed' ? 'Payment didn’t go through'
    : phase === 'refunded' ? 'Refunded to your wallet'
    : txn?.status === 'pending' ? 'Pending with ' + title
    : txn?.status === 'failed' ? 'Failed · refunded'
    : txn && txn.amount > 0 ? 'Money received' : 'Payment complete')
  const statusColor = phase === 'failed' || txn?.status === 'pending' || (phase === 'static' && txn?.status === 'failed') ? 'var(--amber)' : phase === 'waiting' ? 'var(--ink-2)' : 'var(--mint)'
  const split = splitNaira(Math.abs(amount))
  const codeKey = txn ? CODE_KEYS.find(k => txn.detail[k]) : undefined
  const code = codeKey && txn ? txn.detail[codeKey] : undefined
  const waiting = phase === 'waiting'
  const extra = txn ? Object.entries(txn.detail).filter(([k]) => k !== codeKey && !['Date', 'FromCity', 'ToCity', 'From', 'To'].includes(k) || (txn.kind !== 'flight' && ['From', 'To'].includes(k))) : []
  const copy = () => { if (!code) return; navigator.clipboard?.writeText(code.replace(/\s/g, '')).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1600) }

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 4 }}>
        <Mark mode={mode} token={token} width={168} />
        <span key={status} className="rise-sm" style={{ marginTop: 12, fontSize: 14, color: statusColor, minHeight: 20 }} aria-live="polite">{status}</span>
        <span style={{ marginTop: 10, fontSize: 40, fontWeight: 600, letterSpacing: -1.2, lineHeight: 1.1 }}>{amount > 0 && phase === 'static' ? '+' : ''}{split.whole}<span className="faint">{split.kobo}</span></span>
        <span className="muted" style={{ marginTop: 6, fontSize: 13, textAlign: 'center' }}>{sub}</span>
      </div>
      {(code || (waiting && txn === undefined && sub.includes('Meter'))) && (
        <div style={{ marginTop: 24, borderRadius: 18, background: 'var(--raised)', border: '1px solid var(--line)', padding: '14px 14px 14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
            <span style={{ fontSize: 12 }} className="muted">{codeKey === 'Booking' ? 'Booking reference' : codeKey === 'PIN' ? 'Your PIN' : codeKey === 'Code' ? 'Your code' : 'Your token'}</span>
            {waiting || !code ? (
              <div style={{ display: 'flex', gap: 8, height: 26, alignItems: 'center' }}>{[0, 1, 2, 3, 4].map(i => <span key={i} className="skel" style={{ width: 44, height: 16 }} />)}</div>
            ) : <span className="sweep" style={{ fontSize: 17, fontWeight: 600, letterSpacing: .2, height: 26, lineHeight: '26px', whiteSpace: 'nowrap' }}>{code}</span>}
          </div>
          <button onClick={copy} disabled={waiting} aria-label="Copy" className="btn btn-sm" style={{ minWidth: 86, background: copied ? 'var(--raised-2)' : 'var(--mint)', color: copied ? 'var(--mint)' : 'var(--on-mint)' }}>
            {copied ? <Check size={15} strokeWidth={2} /> : <Copy size={15} strokeWidth={2} />}{copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      )}
      <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column' }}>
        {waiting ? [0, 1, 2].map(i => <div key={i} style={{ height: 44, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--raised-2)' }}><span className="skel" style={{ width: 70, height: 14 }} /><span className="skel" style={{ width: 110, height: 14 }} /></div>)
          : txn && (<>
            {extra.map(([k, v]) => <KV key={k} k={k} v={v} sweep={phase === 'done'} />)}
            {txn.fee > 0 && <KV k="Fee" v={formatNaira(txn.fee)} />}
            {txn.amount < 0 && <KV k="Total" v={formatNaira(Math.abs(txn.amount) + txn.fee)} />}
            <KV k="Reference" v={txn.ref} />
            <KV k="Date" v={when(txn.at)} />
          </>)}
      </div>
    </div>
  )
}
