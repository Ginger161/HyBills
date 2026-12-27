import { Screen } from '../common';
import { useTheme, type ThemePref } from '../../design/theme';

const OPTS: { v: ThemePref; label: string; sub: string }[] = [
  { v: 'system', label: 'System', sub: 'Match this device' },
  { v: 'light', label: 'Light', sub: 'Always light' },
  { v: 'dark', label: 'Dark', sub: 'Always dark' },
];

export function Appearance() {
  const { pref, resolved, setPref } = useTheme();
  return (
    <Screen title="Appearance">
      <div
        role="radiogroup"
        aria-label="Theme"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginTop: 8 }}
      >
        {OPTS.map((o) => (
          <button
            key={o.v}
            role="radio"
            aria-checked={pref === o.v}
            onClick={() => setPref(o.v)}
            className="card"
            style={{
              cursor: 'pointer',
              textAlign: 'left',
              color: 'var(--ink)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              padding: 12,
              borderColor: pref === o.v ? 'var(--accent-ink)' : 'var(--line)',
              transition: 'border-color .2s',
            }}
          >
            <Swatch kind={o.v} />
            <span style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <span style={{ fontWeight: 600, fontSize: 14 }}>{o.label}</span>
              <span className="muted" style={{ fontSize: 12 }}>
                {o.sub}
              </span>
            </span>
          </button>
        ))}
      </div>
      <p className="faint" style={{ fontSize: 12, marginTop: 14 }}>
        Showing {resolved} now.
      </p>
    </Screen>
  );
}

function Swatch({ kind }: { kind: ThemePref }) {
  const half = (bg: string, ink: string) => (
    <span
      style={{
        flex: 1,
        background: bg,
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        padding: 6,
      }}
    >
      <span style={{ height: 5, width: '70%', borderRadius: 3, background: ink }} />
      <span style={{ height: 8, width: '50%', borderRadius: 3, background: '#8AE2B9' }} />
    </span>
  );
  return (
    <span
      aria-hidden
      style={{
        height: 52,
        borderRadius: 10,
        overflow: 'hidden',
        display: 'flex',
        border: '1px solid var(--line)',
      }}
    >
      {kind !== 'dark' && half('#F3F6F4', '#0B1A13')}
      {kind !== 'light' && half('#06100C', '#E9F1ED')}
    </span>
  );
}
