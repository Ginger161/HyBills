import { useEffect, useState } from 'react';
import { Frame } from './shell/Frame';
import { Gate } from './shell/Gate';
import { Navigator } from './nav/Navigator';
import { Workspace } from './shell/workspace/Workspace';
import { ROUTES } from './nav/registry';
import { LaunchCtx } from './shell/launch';
import { Toaster } from './shell/Toaster';
import { useTier } from './nav/tier';
import { Ops } from './owner/ops/Ops';

export default function App() {
  const dev = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
  const [inApp, setInApp] = useState(!!dev?.get('start'));
  const [justLaunched, setJust] = useState(false);
  const [ownerRoute, setOwnerRoute] = useState(() => location.hash === '#/owner');
  useEffect(() => {
    const on = () => setOwnerRoute(location.hash === '#/owner');
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const { tier } = useTier();
  if (ownerRoute) return <Ops />;
  return (
    <Frame tier={tier}>
      <LaunchCtx.Provider value={{ justLaunched }}>
        {inApp &&
          (tier === 'phone' ? (
            <Navigator routes={ROUTES} overlay={<Toaster />} />
          ) : (
            <Workspace variant={tier} routes={ROUTES} overlay={<Toaster />} />
          ))}
        {!inApp && (
          <Gate
            onDone={() => {
              setJust(true);
              setInApp(true);
              setTimeout(() => setJust(false), 1500);
            }}
          />
        )}
      </LaunchCtx.Provider>
    </Frame>
  );
}
