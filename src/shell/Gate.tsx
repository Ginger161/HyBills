import { useEffect, useState } from 'react';
import { Mark } from '../design/Mark';
import { PinPad } from '../ui/PinPad';
import { prefersReducedMotion } from '../motion/reduced';
import '../ui/anim.css';
import { SoonSheet } from '../ui/Soon';

const SEEN = 'hb-launched';

/** Launch (logo intro, short after the first time this session) → sign in with PIN. */
export function Gate({ onDone }: { onDone: () => void }) {
  const first = !sessionStorage.getItem(SEEN);
  const [soon, setSoon] = useState(false);
  const [stage, setStage] = useState<'intro' | 'dock' | 'pin' | 'out'>(
    first && !prefersReducedMotion() ? 'intro' : 'pin',
  );
  const intro = stage === 'intro';
  useEffect(() => {
    if (!intro) return;
    sessionStorage.setItem(SEEN, '1');
    // Both steps are scheduled once, on mount: keyed on the stage itself, moving to 'dock' would cancel the PIN step.
    const a = setTimeout(() => setStage('dock'), 2400);
    const b = setTimeout(() => setStage('pin'), 2400 + 450);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const docked = stage !== 'intro';
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'var(--bg)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: 'max(16px, var(--safe-top)) 20px calc(20px + var(--safe-bottom))',
        zIndex: 100,
        opacity: stage === 'out' ? 0 : 1,
        transition: 'opacity .35s var(--ease)',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: docked ? 'calc(max(16px, var(--safe-top)) + 56px)' : '40%',
          transform: `translate(-50%, -50%) scale(${docked ? 0.5 : 1})`,
          transition:
            'top .75s cubic-bezier(.32,.72,0,1), transform .75s cubic-bezier(.32,.72,0,1)',
        }}
      >
        <Mark mode={first ? 'intro' : 'static'} width={220} />
      </div>
      {stage === 'pin' || stage === 'out' ? (
        <div
          className="rise"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            flex: 1,
            width: '100%',
            paddingTop: 128,
          }}
        >
          <span className="muted" style={{ fontSize: 14, marginBottom: 6 }}>
            Welcome, Tolu · 0803 412 7781
          </span>
          <PinPad
            title="Enter your PIN"
            sub="Preview: any four digits except 0000"
            check={(p) => p !== '0000'}
            onComplete={() => {
              setStage('out');
              setTimeout(onDone, 300);
            }}
          />
          <button
            className="btn btn-ghost"
            style={{ marginTop: 8, fontSize: 13 }}
            onClick={() => setSoon(true)}
          >
            Not Tolu? Switch account
          </button>
        </div>
      ) : null}
      <SoonSheet
        feature="Account switching"
        blurb="Keep a personal and a business wallet on one phone and move between them with your PIN."
        open={soon}
        onClose={() => setSoon(false)}
      />
    </div>
  );
}
