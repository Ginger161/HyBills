const DAY = 86_400_000;
function startOf(t: number) {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
export const hhmm = (t: number) =>
  new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
export const dayName = (t: number) => new Date(t).toLocaleDateString('en-GB', { weekday: 'short' });
export const dayMonth = (t: number) =>
  new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
export function when(t: number) {
  const d = (startOf(Date.now()) - startOf(t)) / DAY;
  if (d === 0) return 'Today, ' + hhmm(t);
  if (d === 1) return 'Yesterday, ' + hhmm(t);
  if (d < 7 && d > 0) return dayName(t) + ', ' + hhmm(t);
  return new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
export function greeting(now = new Date()) {
  const h = now.getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}
export const monthLabel = (t: number) =>
  new Date(t).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
