import { useState } from 'react';
import { Sheet } from './Sheet';
import { Switch } from './Switch';
import { Button } from './Button';
import './ui.css';

export const NOTIFY_KEY = 'hybills-notify';

function readNotify(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(NOTIFY_KEY) || '{}');
  } catch {
    return {};
  }
}

export function SoonBadge() {
  return <span className="soon">Soon</span>;
}

/** The final-action sheet for features that are designed but not launched yet. */
export function SoonSheet({
  feature,
  blurb,
  when,
  open,
  onClose,
}: {
  feature: string;
  blurb: string;
  when?: string;
  open: boolean;
  onClose: () => void;
}) {
  const [on, setOn] = useState(() => !!readNotify()[feature]);
  const set = (v: boolean) => {
    setOn(v);
    const all = readNotify();
    all[feature] = v;
    localStorage.setItem(NOTIFY_KEY, JSON.stringify(all));
  };
  return (
    <Sheet open={open} onClose={onClose} label={feature + ' is coming soon'}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <span className="soon" style={{ alignSelf: 'flex-start' }}>
          {when ? 'Launching ' + when : 'Launching soon'}
        </span>
        <div>
          <h3 className="sheet-title">{feature} is almost here</h3>
          <p className="sheet-text">{blurb}</p>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '14px 16px',
            borderRadius: 16,
            background: 'var(--bg)',
            border: '1px solid var(--line)',
          }}
        >
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontSize: 15, fontWeight: 500 }}>Tell me when it opens</span>
            <span style={{ fontSize: 12, color: 'var(--ink-2)' }}>
              {on
                ? "You're on the list. We'll send a notification."
                : 'One notification on launch day. Nothing else.'}
            </span>
          </div>
          <Switch on={on} onChange={set} label={'Notify me when ' + feature + ' launches'} />
        </div>
        <Button variant="secondary" block onClick={onClose}>
          Got it
        </Button>
      </div>
    </Sheet>
  );
}
