import { useEffect, useState, type ReactNode } from 'react'
import './frame.css'

const DESKTOP_MIN = 600

function useIsDesktop() {
  const [desktop, setDesktop] = useState(() => window.innerWidth >= DESKTOP_MIN)
  useEffect(() => {
    const on = () => setDesktop(window.innerWidth >= DESKTOP_MIN)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return desktop
}

export function Frame({ children, console: consoleSlot }: { children: ReactNode; console?: ReactNode }) {
  const desktop = useIsDesktop()
  const [panel, setPanel] = useState(true)

  if (!desktop) return <div className="frame-full">{children}</div>

  return (
    <div className="frame-desk">
      <div className="frame-stage">
        <div className="frame-phone" data-testid="phone">
          <div className="frame-screen">{children}</div>
        </div>
        <p className="frame-caption">Best on your phone: open this link there and add it to your home screen.</p>
      </div>
      {consoleSlot && (
        <aside className={'frame-console' + (panel ? '' : ' is-closed')} aria-label="Owner panel">
          <button className="frame-toggle" onClick={() => setPanel(!panel)} aria-expanded={panel}>
            {panel ? 'Hide owner panel' : 'Owner panel'}
          </button>
          <div className="frame-console-body" hidden={!panel}>{consoleSlot}</div>
        </aside>
      )}
    </div>
  )
}
