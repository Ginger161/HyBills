import { formatNaira } from '../lib/money';
import { prefersReducedMotion } from '../motion/reduced';

/** Rolling balance: each digit column slides to its value, rightmost first (900ms, 70ms stagger). */
export function Odometer({
  kobo,
  size,
  color = 'var(--ink)',
  koboColor = 'var(--ink-3)',
  hidden = false,
  whole = false,
}: {
  kobo: number;
  size: number;
  color?: string;
  koboColor?: string;
  hidden?: boolean;
  whole?: boolean;
}) {
  const label = whole ? formatNaira(kobo, { kobo: false }) + '.' : formatNaira(kobo);
  const reduce = prefersReducedMotion();
  const wholePart = label.slice(0, label.lastIndexOf('.'));
  const dec = whole ? '' : label.slice(label.lastIndexOf('.'));
  const lh = Math.round(size * 1.15);
  const chars = wholePart.split('');
  const digitCount = chars.filter((c) => /\d/.test(c)).length;
  let seen = 0;
  return (
    <span
      aria-label={hidden ? 'Balance hidden' : whole ? wholePart : label}
      role="img"
      style={{
        display: 'inline-flex',
        alignItems: 'baseline',
        fontSize: size,
        lineHeight: lh + 'px',
        color,
        filter: hidden ? 'blur(9px)' : 'none',
        transition: 'filter .3s var(--ease)',
      }}
    >
      {chars.map((ch, i) => {
        if (!/\d/.test(ch))
          return (
            <span key={'s' + i} aria-hidden>
              {ch}
            </span>
          );
        const fromRight = digitCount - 1 - seen++;
        return (
          <span
            key={'d' + fromRight}
            aria-hidden
            style={{
              display: 'inline-block',
              height: lh,
              overflow: 'hidden',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <span
              data-digit={ch}
              style={{
                display: 'flex',
                flexDirection: 'column',
                transform: `translateY(${-Number(ch) * lh}px)`,
                transition: reduce
                  ? 'none'
                  : `transform 900ms cubic-bezier(.2,.8,.2,1) ${fromRight * 70}ms`,
              }}
            >
              {'0123456789'.split('').map((d) => (
                <span key={d} style={{ height: lh }}>
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
      {dec && (
        <span aria-hidden style={{ color: koboColor }}>
          {dec}
        </span>
      )}
    </span>
  );
}
