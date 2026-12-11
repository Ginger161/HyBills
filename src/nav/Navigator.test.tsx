import { act, render, screen } from '@testing-library/react'
import { Navigator, useNav } from './Navigator'
import type { RouteMap } from './routes'
import { useNavModel } from './model'

function Probe() {
  const nav = useNav()
  return (
    <div>
      <span data-testid="cur">{nav.current.name}</span>
      <button onClick={() => nav.push({ name: 'detail' })}>push</button>
      <button onClick={() => nav.back()}>back</button>
      <button onClick={() => nav.tab('store')}>store</button>
      <button onClick={() => nav.setMode('vendor')}>vendor</button>
    </div>
  )
}
const routes: RouteMap = { home: Probe, pay: Probe, travel: Probe, store: Probe, me: Probe, detail: Probe, 'v-overview': Probe, 'v-orders': Probe, 'v-products': Probe, 'v-payouts': Probe }

const top = () => screen.getAllByTestId('cur').at(-1)!.textContent

beforeEach(() => useNavModel.getState().reset())

describe('Navigator', () => {
  it('a flow survives swapping the phone shell for another one', () => {
    const { unmount } = render(<Navigator routes={routes} />)
    act(() => screen.getAllByText('push').at(-1)!.click())
    unmount()
    function Stub() { const s = useNavModel(); return <span data-testid="stub">{s.stacks[s.section][0]?.route.name}</span> }
    render(<Stub />)
    expect(screen.getByTestId('stub').textContent).toBe('detail')
  })
  it('push then back returns to the screen you came from', async () => {
    render(<Navigator routes={routes} />)
    expect(top()).toBe('home')
    act(() => screen.getAllByText('push').at(-1)!.click())
    expect(top()).toBe('detail')
    await act(async () => { screen.getAllByText('back').at(-1)!.click(); await new Promise(r => setTimeout(r, 500)) })
    expect(top()).toBe('home')
  })
  it('switching tab shows that tab’s root screen', () => {
    render(<Navigator routes={routes} />)
    act(() => screen.getAllByText('store').at(-1)!.click())
    expect(top()).toBe('store')
  })
  it('vendor mode shows the vendor tabs', () => {
    render(<Navigator routes={routes} />)
    act(() => screen.getAllByText('vendor').at(-1)!.click())
    expect(screen.getByRole('tab', { name: 'Orders' })).toBeInTheDocument()
    expect(screen.queryByRole('tab', { name: 'Travel' })).toBeNull()
  })
})
