import { TabScreen } from './common';
import { useRoute } from '../nav/Navigator';
export function Placeholder() {
  const { name } = useRoute();
  return (
    <TabScreen title={name}>
      <p className="muted">…</p>
    </TabScreen>
  );
}
