import { Frame } from './shell/Frame'

export default function App() {
  return (
    <Frame console={<div style={{ color: 'var(--ink-2)' }}>Owner panel</div>}>
      <div style={{ height: '100%', display: 'grid', placeItems: 'center', color: 'var(--ink-2)' }}>HyBills</div>
    </Frame>
  )
}
