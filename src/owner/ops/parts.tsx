import { useState, type ReactNode } from 'react';
import './ops.css';

export function Section({
  title,
  sub,
  children,
}: {
  title: string;
  sub?: string;
  children: ReactNode;
}) {
  return (
    <section className="own-sec">
      <header>
        <h3>{title}</h3>
        {sub && <p>{sub}</p>}
      </header>
      {children}
    </section>
  );
}

/** A naira amount edited as whole naira, stored as kobo. Commits on blur or Enter. */
export function NairaField({
  label,
  kobo,
  onSet,
}: {
  label: string;
  kobo: number;
  onSet: (k: number) => void;
}) {
  const [v, setV] = useState<string | null>(null);
  const commit = () => {
    if (v != null) {
      const n = Number(v.replace(/[^\d.]/g, ''));
      if (v.trim() !== '' && Number.isFinite(n)) onSet(Math.round(n * 100));
      setV(null);
    }
  };
  return (
    <label className="own-field">
      <span>{label}</span>
      <span className="own-input">
        <span>₦</span>
        <input
          inputMode="decimal"
          value={v ?? String(kobo / 100)}
          onChange={(e) => setV(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          aria-label={label}
        />
      </span>
    </label>
  );
}

export function Page({
  title,
  sub,
  children,
}: {
  title: string;
  sub?: string;
  children: ReactNode;
}) {
  return (
    <div className="ops-page">
      <header className="ops-page-h">
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </header>
      {children}
    </div>
  );
}

export function Kpi({
  label,
  value,
  note,
  tone,
}: {
  label: string;
  value: ReactNode;
  note?: ReactNode;
  tone?: 'up' | 'warn';
}) {
  return (
    <div className="ops-kpi">
      <span className="muted" style={{ fontSize: 12 }}>
        {label}
      </span>
      <span style={{ fontSize: 24, fontWeight: 600, letterSpacing: -0.5 }}>{value}</span>
      {note && (
        <span
          style={{
            fontSize: 12,
            color:
              tone === 'up'
                ? 'var(--accent-ink)'
                : tone === 'warn'
                  ? 'var(--amber-ink)'
                  : 'var(--ink-3)',
          }}
        >
          {note}
        </span>
      )}
    </div>
  );
}
