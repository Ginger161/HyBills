const nf = new Intl.NumberFormat('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nf0 = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 });

/** Format integer kobo as naira: 4825000 → "₦48,250.00". */
export function formatNaira(kobo: number, opts: { kobo?: boolean } = {}): string {
  const neg = kobo < 0;
  const n = Math.abs(kobo) / 100;
  const body = opts.kobo === false ? nf0.format(Math.floor(n)) : nf.format(n);
  return (neg ? '−' : '') + '₦' + body;
}

/** Split into the bold whole part and the dimmed kobo part. */
export function splitNaira(kobo: number): { whole: string; kobo: string } {
  const full = formatNaira(kobo);
  const i = full.lastIndexOf('.');
  return { whole: full.slice(0, i), kobo: full.slice(i) };
}

export const naira = (n: number) => Math.round(n * 100);
