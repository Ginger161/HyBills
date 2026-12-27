import { initials } from '../screens/transfer/match';

export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        flex: 'none',
        background: 'var(--raised-2)',
        color: 'var(--accent-ink)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 600,
        fontSize: Math.round(size * 0.34),
        letterSpacing: 0.3,
      }}
    >
      {initials(name)}
    </span>
  );
}
