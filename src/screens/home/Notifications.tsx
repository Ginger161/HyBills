import { useEffect } from 'react';
import { Sheet } from '../../ui/Sheet';
import { useDemo } from '../../demo/store';
import { when } from '../../lib/format';

export function Notifications({ open, onClose }: { open: boolean; onClose: () => void }) {
  const notifs = useDemo((s) => s.notifs);
  const markRead = useDemo((s) => s.markRead);
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(markRead, 1200);
    return () => clearTimeout(t);
  }, [open, markRead]);
  return (
    <Sheet open={open} onClose={onClose} label="Notifications">
      <h3 className="sheet-title" style={{ marginBottom: 12 }}>
        Notifications
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {notifs.slice(0, 12).map((n) => (
          <div
            key={n.id}
            style={{
              display: 'flex',
              gap: 12,
              padding: '12px 0',
              borderBottom: '1px solid var(--line)',
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                marginTop: 6,
                flex: 'none',
                background: n.read ? 'transparent' : 'var(--mint)',
                transition: 'background-color .6s',
              }}
            />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <span style={{ fontSize: 15, fontWeight: 500 }}>{n.title}</span>
              <span style={{ fontSize: 13, color: 'var(--ink-2)', lineHeight: 1.45 }}>
                {n.body}
              </span>
              <span style={{ fontSize: 12, color: 'var(--ink-3)' }}>{when(n.at)}</span>
            </div>
          </div>
        ))}
      </div>
    </Sheet>
  );
}
