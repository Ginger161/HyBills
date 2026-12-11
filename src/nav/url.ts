import { useNavModel, toHash, fromHash } from './model'
import { CUSTOMER_TABS, VENDOR_TABS } from './routes'
import { ALL_SECTIONS, type Section } from './sections'

/** Start the model from the URL: a section link (#/activity/receipt?p=…) or the dev `?start=` route. */
export function initNav(devStart?: string, devParams?: string, devSection?: string) {
  const m = useNavModel.getState()
  const fromUrl = fromHash(location.hash)
  if (fromUrl) { m.restore(fromUrl); return }
  if (devSection && (ALL_SECTIONS as string[]).includes(devSection)) {
    m.restore({ section: devSection as Section })
    if (devStart && devStart !== devSection) { let p; try { p = devParams ? JSON.parse(devParams) : undefined } catch { p = undefined } m.select({ name: devStart, params: p }) }
    return
  }
  if (!devStart) return
  const tab = [...CUSTOMER_TABS, ...VENDOR_TABS].find(t => t.route === devStart)
  if (tab || (ALL_SECTIONS as string[]).includes(devStart)) { m.restore({ section: devStart as Section }); return }
  let params: Record<string, unknown> | undefined
  try { params = devParams ? JSON.parse(devParams) : undefined } catch { params = undefined }
  m.push({ name: devStart, params }, { wide: false })
}

let started = false
/** Mirror the model into the URL hash: a new history entry when you go deeper or change section, a replace otherwise. */
export function startHashSync() {
  if (started) return; started = true
  let prev = useNavModel.getState()
  useNavModel.subscribe(s => {
    if (location.hash === '#/owner') { prev = s; return }
    const h = toHash(s)
    if (h !== location.hash) {
      const deeper = s.section !== prev.section || s.stacks[s.section].length > prev.stacks[s.section].length
      try { (deeper ? history.pushState : history.replaceState).call(history, { hb: true }, '', location.pathname + location.search + h) } catch { /* ignore */ }
    }
    prev = s
  })
}
