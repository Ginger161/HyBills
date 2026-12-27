import type { ReactNode } from 'react';
import type { Tier } from '../nav/tier';
import './frame.css';

/** The app fills the window on every tier: the phone shell below 600px, the workspace above. */
export function Frame({ children, tier }: { children: ReactNode; tier: Tier }) {
  return (
    <div className="frame-full" data-tier={tier}>
      <div className="frame-col">{children}</div>
    </div>
  );
}
