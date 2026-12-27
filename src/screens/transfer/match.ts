import type { Recipient } from '../../demo/types';
import { digitsOnly } from '../../lib/banks';

/** Recent and saved people matching what's typed: letters match names, digits match account numbers. Saved first, then most recent. */
export function matchRecipients(query: string, recipients: Recipient[]): Recipient[] {
  const q = query.trim().toLowerCase();
  const digits = digitsOnly(q);
  const hits = !q
    ? recipients
    : /[a-z]/.test(q)
      ? recipients.filter(
          (r) =>
            r.name
              .toLowerCase()
              .split(/\s+/)
              .some((w) => w.startsWith(q)) || r.name.toLowerCase().startsWith(q),
        )
      : recipients.filter((r) => r.account.includes(digits));
  return [...hits].sort(
    (a, b) => Number(b.saved) - Number(a.saved) || (b.lastSentAt ?? 0) - (a.lastSentAt ?? 0),
  );
}

export const initials = (name: string) =>
  name
    .replace(/^(Mr|Mrs|Ms|Dr)\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
