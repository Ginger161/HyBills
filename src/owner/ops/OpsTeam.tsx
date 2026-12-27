import { useState } from 'react';
import { Page } from './parts';
import { SoonSheet } from '../../ui/Soon';

export function OpsTeam() {
  const [role, setRole] = useState<string | null>(null);
  return (
    <Page title="Team" sub="Who else can run HyBills.">
      <div className="ops-grid">
        {[
          ['Admins', 'Approve refunds, manage vendors, read every ledger'],
          ['Managers', 'Handle support chats and disputes, no money controls'],
        ].map(([t, d]) => (
          <button key={t} className="own-role" onClick={() => setRole(t)}>
            <span>
              {t}
              <span className="soon">Soon</span>
            </span>
            <small>{d}</small>
          </button>
        ))}
      </div>
      <SoonSheet
        feature={`${role ?? ''} roles`}
        blurb="Invite your team with their own logins and limits. We’ll shape these roles together during the build."
        open={!!role}
        onClose={() => setRole(null)}
      />
    </Page>
  );
}
