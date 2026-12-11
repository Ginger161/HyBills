import type { ReactNode } from 'react'
import type { Tier } from '../nav/tier'
import './frame.css'

/** The app fills the window. Until the workspace shells land, wider screens centre the phone layout. */
export function Frame({ children, tier }: { children: ReactNode; tier: Tier }) {
  return <div className={'frame-full' + (tier === 'phone' ? '' : ' frame-centred')}><div className="frame-col">{children}</div></div>
}
