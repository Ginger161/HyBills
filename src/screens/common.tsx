import type { ReactNode } from 'react';
import { Back, Close } from '../design/icons';
import { useNav } from '../nav/Navigator';
import { usePane } from '../shell/workspace/panes';
import '../ui/ui.css';
import '../ui/anim.css';

export function Header({
  title,
  close,
  right,
  onBack,
}: {
  title?: ReactNode;
  close?: boolean;
  right?: ReactNode;
  onBack?: () => void;
}) {
  const nav = useNav();
  const pane = usePane();
  // In a workspace pane the first screen has nowhere to go back to: no button, unless the screen steps back itself.
  const noBack = pane.inPane && pane.depth <= 1 && !onBack;
  return (
    <div style={{ display: 'flex', alignItems: 'center', height: 44, gap: 8, flex: 'none' }}>
      {noBack ? (
        <span style={{ width: 34 }} />
      ) : (
        <button
          className="icon-btn bare"
          style={{ marginLeft: -10 }}
          aria-label={close ? 'Close' : 'Back'}
          onClick={onBack ?? nav.back}
        >
          {close ? <Close size={20} /> : <Back size={22} />}
        </button>
      )}
      <span
        style={{
          flex: 1,
          textAlign: 'center',
          fontSize: 15,
          fontWeight: 600,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {title}
      </span>
      <span style={{ minWidth: 34, display: 'flex', justifyContent: 'flex-end', marginRight: -6 }}>
        {right}
      </span>
    </div>
  );
}

/** A pushed screen: header, scrolling body, optional pinned footer. */
export function Screen({
  title,
  children,
  footer,
  close,
  right,
  onBack,
  pad = true,
}: {
  title?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  close?: boolean;
  right?: ReactNode;
  onBack?: () => void;
  pad?: boolean;
}) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        paddingTop: 'max(16px, var(--safe-top))',
      }}
    >
      <div style={{ padding: '0 20px' }}>
        <Header title={title} close={close} right={right} onBack={onBack} />
      </div>
      <div
        className="screen-body"
        tabIndex={0}
        style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          overscrollBehavior: 'contain',
          padding: pad ? '8px 20px 24px' : 0,
        }}
      >
        {children}
      </div>
      {footer && (
        <div
          style={{
            padding: '12px 20px calc(16px + var(--safe-bottom))',
            borderTop: '1px solid var(--line)',
            background: 'var(--bg)',
          }}
        >
          {footer}
        </div>
      )}
    </div>
  );
}

/** A tab root: big title, scrolling body. */
export function TabScreen({
  title,
  right,
  children,
}: {
  title: ReactNode;
  right?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="scroll" style={{ paddingTop: 'max(16px, var(--safe-top))' }}>
      <div style={{ padding: '0 20px 32px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            height: 44,
            justifyContent: 'space-between',
          }}
        >
          <h1 style={{ fontSize: 22, fontWeight: 600, margin: 0, letterSpacing: -0.4 }}>{title}</h1>
          {right}
        </div>
        {children}
      </div>
    </div>
  );
}

export function KV({ k, v, sweep }: { k: ReactNode; v: ReactNode; sweep?: boolean }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        minHeight: 44,
        borderBottom: '1px solid var(--raised-2)',
        fontSize: 14,
        gap: 16,
      }}
    >
      <span className="muted" style={{ flex: 'none' }}>
        {k}
      </span>
      <span
        className={sweep ? 'sweep' : ''}
        style={{ fontWeight: 500, textAlign: 'right', maxWidth: '68%', overflowWrap: 'anywhere' }}
      >
        {v}
      </span>
    </div>
  );
}
