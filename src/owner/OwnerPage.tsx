import { useState } from 'react'
import { OwnerPanel } from './OwnerPanel'
import { PinPad } from '../ui/PinPad'
import { Mark } from '../design/Mark'

/** Phone route for the owner (#/owner): PIN 2468, then the same panel full-screen. */
export function OwnerPage() {
  const [ok, setOk] = useState(() => sessionStorage.getItem('hb-owner') === '1')
  if (!ok) return (
    <div className="own-page" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 48 }}>
      <Mark mode="static" width={96} />
      <div style={{ flex: 1, width: '100%', maxWidth: 360, display: 'flex', flexDirection: 'column', marginTop: 16 }}>
        <PinPad title="Owner access" sub="Enter the owner PIN" bio={false} check={p => p === '2468'} onComplete={() => { sessionStorage.setItem('hb-owner', '1'); setOk(true) }} />
      </div>
      <a href="#" style={{ color: 'var(--ink-2)', fontSize: 14, padding: 12 }}>Open the app instead</a>
    </div>
  )
  return (
    <div className="own-page">
      <a href="#" style={{ display: 'inline-flex', marginBottom: 14, color: 'var(--accent-ink)', fontSize: 14, fontWeight: 600, textDecoration: 'none' }}>← Open the app</a>
      <OwnerPanel />
    </div>
  )
}
