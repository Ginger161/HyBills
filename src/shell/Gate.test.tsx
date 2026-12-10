import { render, screen } from '@testing-library/react'
import * as reduced from '../motion/reduced'
import { Gate } from './Gate'

it('the PIN hint tells you 0000 is the wrong-PIN example', () => {
  vi.spyOn(reduced, 'prefersReducedMotion').mockReturnValue(true)
  sessionStorage.setItem('hb-launched', '1')
  render(<Gate onDone={() => {}} />)
  expect(screen.getAllByText(/except 0000/).length).toBeGreaterThan(0)
})
