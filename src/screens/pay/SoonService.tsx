import { useState } from 'react';
import { Screen } from '../common';
import { Button } from '../../ui/Button';
import { ListRow } from '../../ui/ListRow';
import { SoonSheet } from '../../ui/Soon';
import { Check } from '../../design/icons';
import { SOON, type Block } from './soonConfigs';
import { SvcIcon } from './svcIcon';
import { useRoute } from '../../nav/Navigator';

function BlockView({ b, i }: { b: Block; i: number }) {
  const [pick, setPick] = useState(0);
  const label =
    'label' in b && b.label ? (
      <div className="label" style={{ margin: '0 0 6px' }}>
        {b.label}
      </div>
    ) : null;
  switch (b.t) {
    case 'field':
      return (
        <div className="field">
          {label}
          <input
            className={'input' + (b.mono ? ' mono' : '')}
            defaultValue={b.value}
            placeholder={b.placeholder}
            aria-label={b.label}
          />
        </div>
      );
    case 'chips':
      return (
        <div>
          {label}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {b.items.map((c, k) => (
              <button key={c} className="chip" aria-pressed={pick === k} onClick={() => setPick(k)}>
                {c}
              </button>
            ))}
          </div>
        </div>
      );
    case 'choice':
      return (
        <div>
          {label}
          {b.items.map((it, k) => (
            <ListRow
              key={k}
              title={it.title}
              sub={it.sub}
              onClick={() => setPick(k)}
              end={
                <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {it.end}
                  {
                    <span
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 10,
                        border: `1.6px solid ${pick === k ? 'var(--mint)' : 'var(--line-strong)'}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: pick === k ? 'var(--mint)' : 'transparent',
                        transition: 'all .2s',
                      }}
                    >
                      {pick === k && (
                        <Check size={12} strokeWidth={2.6} style={{ color: 'var(--on-mint)' }} />
                      )}
                    </span>
                  }
                </span>
              }
            />
          ))}
        </div>
      );
    case 'kv':
      return (
        <div>
          {label}
          <div className="card" style={{ padding: '4px 16px' }}>
            {b.items.map(([k, v], n) => (
              <div
                key={k}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  minHeight: 44,
                  alignItems: 'center',
                  borderTop: n ? '1px solid var(--line)' : 0,
                  fontSize: 14,
                  gap: 12,
                }}
              >
                <span className="muted">{k}</span>
                <span style={{ fontWeight: 500, textAlign: 'right' }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      );
    case 'note':
      return (
        <p className="muted" style={{ fontSize: 13, margin: 0, lineHeight: 1.5 }}>
          {b.text}
        </p>
      );
    case 'cards':
      return (
        <div>
          {label}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {b.items.map((c, k) => (
              <button
                key={k}
                className="card"
                onClick={() => setPick(k)}
                style={{
                  textAlign: 'left',
                  cursor: 'pointer',
                  color: 'var(--ink)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  borderColor: pick === k ? 'var(--line-strong)' : 'var(--line)',
                  transition: 'border-color .2s',
                }}
              >
                <span style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <span style={{ fontWeight: 600 }}>{c.title}</span>
                  <span style={{ fontWeight: 600 }}>{c.end}</span>
                </span>
                <span className="muted" style={{ fontSize: 13 }}>
                  {c.sub}
                </span>
                {c.meta && (
                  <span className="faint" style={{ fontSize: 12 }}>
                    {c.meta}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      );
  }
  void i;
}

export function SoonService() {
  const { params } = useRoute<{ key: string }>();
  const c = SOON[params.key];
  const [open, setOpen] = useState(false);
  if (!c) return <Screen title="">{null}</Screen>;
  return (
    <Screen
      title={c.title}
      footer={
        <Button block onClick={() => setOpen(true)}>
          {c.action}
        </Button>
      }
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '6px 0 22px' }}>
        <span className="row-icon" style={{ width: 48, height: 48, borderRadius: 14 }}>
          <SvcIcon name={c.icon} size={22} />
        </span>
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: 'var(--ink-2)', flex: 1 }}>
          {c.intro}
        </p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        {c.blocks.map((b, i) => (
          <BlockView key={i} b={b} i={i} />
        ))}
      </div>
      <SoonSheet
        feature={c.feature}
        blurb={c.blurb}
        when={c.when}
        open={open}
        onClose={() => setOpen(false)}
      />
    </Screen>
  );
}
