import { useId } from 'react';
import { prefersReducedMotion } from '../motion/reduced';
import './orbit.css';

const A = 0.2;
const stops = (s: [number, number][]) =>
  s.map(([o, a]) => <stop key={o} offset={o} stopColor="var(--deco)" stopOpacity={a} />);

/**
 * Orbit · Sweep: three arcs from the logo's orbit fanning toward the top corners, a satellite on the main arc
 * (14s a loop) and a slow drift (one turn a minute). A still image with reduced motion. Decoration only.
 */
export function OrbitBg({
  faint = false,
  height = 380,
}: {
  faint?: boolean;
  height?: number | string;
}) {
  const id = useId().replace(/:/g, '');
  const still = prefersReducedMotion();
  return (
    <div
      aria-hidden="true"
      className="orbit-bg"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        height,
        pointerEvents: 'none',
        zIndex: -1,
        opacity: faint ? 0.5 : 1,
        overflow: 'hidden',
      }}
    >
      <svg viewBox="0 0 800 380" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
        <defs>
          <linearGradient id={'oa' + id} x1="0" y1="0" x2="1" y2="0.3">
            {stops([
              [0, 0],
              [0.35, A],
              [0.6, A * 0.6],
              [1, 0],
            ])}
          </linearGradient>
          <linearGradient id={'ob' + id} x1="0" y1="0" x2="1" y2="0.3">
            {stops([
              [0, 0],
              [0.5, A * 0.7],
              [1, 0],
            ])}
          </linearGradient>
        </defs>
        <g className={still ? undefined : 'orbit-drift'} fill="none" strokeWidth={0.75}>
          <ellipse
            cx="480"
            cy="120"
            rx="360"
            ry="96"
            transform="rotate(-16 480 120)"
            stroke={`url(#oa${id})`}
          />
          <ellipse
            cx="500"
            cy="150"
            rx="470"
            ry="150"
            transform="rotate(-10 500 150)"
            stroke={`url(#ob${id})`}
          />
          <ellipse
            cx="460"
            cy="96"
            rx="250"
            ry="60"
            transform="rotate(-22 460 96)"
            stroke={`url(#ob${id})`}
          />
        </g>
        {!still && (
          <g transform="rotate(-16 480 120)">
            <circle r="2.2" fill="var(--deco)" fillOpacity=".55">
              <animateMotion
                dur="14s"
                repeatCount="indefinite"
                path="M840 120 A360 96 0 1 1 120 120 A360 96 0 1 1 840 120"
              />
            </circle>
          </g>
        )}
      </svg>
    </div>
  );
}
