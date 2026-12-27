import { createContext, useContext, type ReactNode } from 'react';

/** Set by the workspace detail pane. `depth` is how many routes are open in it (0 = the section's default). */
export const PaneCtx = createContext<{ inPane: boolean; depth: number; list?: boolean }>({
  inPane: false,
  depth: 0,
});
export const usePane = () => useContext(PaneCtx);

export function ListPane({ children }: { children: ReactNode }) {
  return (
    <section className="ws-list" role="region" aria-label="List">
      <PaneCtx.Provider value={{ inPane: true, depth: 0, list: true }}>{children}</PaneCtx.Provider>
    </section>
  );
}

export function DetailPane({
  depth,
  children,
  k,
}: {
  depth: number;
  children: ReactNode;
  k: string | number;
}) {
  return (
    <section className="ws-detail" role="region" aria-label="Detail">
      <div className="ws-detail-col" key={k}>
        <PaneCtx.Provider value={{ inPane: true, depth }}>{children}</PaneCtx.Provider>
      </div>
    </section>
  );
}

/** Portrait tablets: the detail slides up over the list. */
export function DetailSheet({
  depth,
  children,
  onClose,
  k,
}: {
  depth: number;
  children: ReactNode;
  onClose: () => void;
  k: string | number;
}) {
  return (
    <div className="ws-sheet-wrap">
      <div className="ws-sheet-back" onClick={onClose} />
      <div className="ws-sheet" role="dialog" aria-modal="true" aria-label="Detail">
        <div className="ws-detail-col" key={k}>
          <PaneCtx.Provider value={{ inPane: true, depth: Math.max(depth, 2) }}>
            {children}
          </PaneCtx.Provider>
        </div>
      </div>
    </div>
  );
}
