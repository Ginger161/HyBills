import { useEffect, useState } from 'react'
import { Frame } from './shell/Frame'
import { Gate } from './shell/Gate'
import { Navigator } from './nav/Navigator'
import { ROUTES } from './nav/registry'
import { LaunchCtx } from './shell/launch'
import { Toaster } from './shell/Toaster'
import { OwnerPanel } from './owner/OwnerPanel'
import { OwnerPage } from './owner/OwnerPage'

export default function App() {
  const dev = import.meta.env.DEV ? new URLSearchParams(location.search) : null
  const [inApp, setInApp] = useState(!!dev?.get('start'))
  const [justLaunched, setJust] = useState(false)
  const [ownerRoute, setOwnerRoute] = useState(() => location.hash === '#/owner')
  useEffect(() => { const on = () => setOwnerRoute(location.hash === '#/owner'); window.addEventListener('hashchange', on); return () => window.removeEventListener('hashchange', on) }, [])
  if (ownerRoute && window.innerWidth < 600) return <OwnerPage />
  return (
    <Frame console={<OwnerPanel />}>
      <LaunchCtx.Provider value={{ justLaunched }}>
        {inApp && <Navigator routes={ROUTES} overlay={<Toaster />} devStart={dev?.get('start') ?? undefined} devParams={dev?.get('p') ?? undefined} />}
        {!inApp && <Gate onDone={() => { setJust(true); setInApp(true); setTimeout(() => setJust(false), 1500) }} />}
      </LaunchCtx.Provider>
    </Frame>
  )
}
