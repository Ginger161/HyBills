import { prng } from '../../demo/seed';

export interface Airport {
  code: string;
  city: string;
  name: string;
  intl?: boolean;
}
export const AIRPORTS: Airport[] = [
  { code: 'LOS', city: 'Lagos', name: 'Murtala Muhammed' },
  { code: 'ABV', city: 'Abuja', name: 'Nnamdi Azikiwe' },
  { code: 'PHC', city: 'Port Harcourt', name: 'Port Harcourt Intl' },
  { code: 'KAN', city: 'Kano', name: 'Mallam Aminu Kano' },
  { code: 'ENU', city: 'Enugu', name: 'Akanu Ibiam' },
  { code: 'QOW', city: 'Owerri', name: 'Sam Mbakwe' },
  { code: 'ACC', city: 'Accra', name: 'Kotoka', intl: true },
  { code: 'LHR', city: 'London', name: 'Heathrow', intl: true },
  { code: 'DXB', city: 'Dubai', name: 'Dubai Intl', intl: true },
];
export interface Flight {
  id: string;
  airline: string;
  code: string;
  dep: string;
  arr: string;
  dur: string;
  price: number;
  seatsLeft: number;
  cabin: string;
}
const AIRLINES = [
  ['Air Peace', 'P4'],
  ['Ibom Air', 'QI'],
  ['United Nigeria', 'UN'],
  ['Overland', 'OF'],
  ['Arik Air', 'W3'],
] as const;
const pad = (n: number) => String(n).padStart(2, '0');

export function searchFlights(
  from: string,
  to: string,
  date: number,
): { flights: Flight[]; international: boolean } {
  const a = AIRPORTS.find((x) => x.code === from),
    b = AIRPORTS.find((x) => x.code === to);
  if (!a || !b || a.code === b.code) return { flights: [], international: false };
  if (a.intl || b.intl) return { flights: [], international: true };
  const seed =
    [...(from + to)].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) + Math.floor(date / 86_400_000);
  const r = prng(seed);
  const durMin = 55 + Math.floor(r() * 35);
  return {
    international: false,
    flights: [7.25, 9.5, 12, 15.75, 18.5]
      .map((h, i) => {
        const [name, code] = AIRLINES[(i + Math.floor(r() * 5)) % AIRLINES.length];
        const depM = Math.round(h * 60 + r() * 20);
        const arrM = depM + durMin;
        return {
          id: `${code}${7100 + i * 13 + Math.floor(r() * 9)}`,
          airline: name,
          code: `${code} ${7100 + i * 13 + Math.floor(r() * 9)}`,
          dep: `${pad(Math.floor(depM / 60))}:${pad(depM % 60)}`,
          arr: `${pad(Math.floor(arrM / 60))}:${pad(arrM % 60)}`,
          dur: `${Math.floor(durMin / 60)}h ${pad(durMin % 60)}m`,
          price: (68_000 + Math.floor(r() * 9) * 6_500) * 100,
          seatsLeft: 2 + Math.floor(r() * 14),
          cabin: 'Economy',
        };
      })
      .sort((x, y) => x.price - y.price),
  };
}
