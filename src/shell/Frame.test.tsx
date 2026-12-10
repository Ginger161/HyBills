import { render, screen } from '@testing-library/react'
import { Frame } from './Frame'

function setWidth(w: number) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: w })
}

describe('Frame', () => {
  it('shows a phone frame with the owner console on desktop', () => {
    setWidth(1280)
    render(<Frame console={<div>owner</div>}><div>app</div></Frame>)
    expect(screen.getByTestId('phone')).toBeInTheDocument()
    expect(screen.getByText('owner')).toBeInTheDocument()
  })
  it('renders the app full-screen on a phone, with no frame', () => {
    setWidth(390)
    render(<Frame console={<div>owner</div>}><div>app</div></Frame>)
    expect(screen.queryByTestId('phone')).toBeNull()
    expect(screen.getByText('app')).toBeInTheDocument()
  })
})
