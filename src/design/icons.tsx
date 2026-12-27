import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { size?: number };
const mk =
  (...d: string[]) =>
  ({ size = 22, ...rest }: P) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...rest}
    >
      {d.map((x, i) => (
        <path key={i} d={x} />
      ))}
    </svg>
  );

export const Home = mk('M4 10.5L12 4l8 6.5V20H4z', 'M10 20v-5h4v5');
export const Pay = mk('M3 6.5h18v11H3z', 'M3 10.5h18M7 14.5h3');
export const Travel = mk('M2.5 15.5l19-7.5-5.5 11.5-3-5-5 2.5z');
export const Store = mk('M5 8h14l-1 12H6z', 'M9 8V7a3 3 0 0 1 6 0v1');
export const Me = mk(
  'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  'M4.5 20.5c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5',
);
export const Bell = mk(
  'M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z',
  'M10 20a2 2 0 0 0 4 0',
);
export const Plus = mk('M12 5v14M5 12h14');
export const Minus = mk('M5 12h14');
export const Phone = mk(
  'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z',
  'M11 18h2',
);
export const Wifi = mk(
  'M3.5 9.5a12 12 0 0 1 17 0',
  'M6.8 13a7.5 7.5 0 0 1 10.4 0M10 16.5a3 3 0 0 1 4 0',
);
export const Bolt = mk('M13 3L5 13.5h6L10.5 21 19 10h-6z');
export const Tv = mk('M3.5 7.5h17v11h-17z', 'M9 3.5l3 3 3-3');
export const More = mk('M5 12h.5M11.75 12h.5M18.5 12h.5');
export const Bus = mk('M5 4h14v12H5z', 'M5 11h14M8 20l1-4M16 20l-1-4');
export const Plane = mk(
  'M10.5 13.5L4 11l1.5-1.5 7 1L17 6c1-1 2.5-1 3 0s0 2-1 3l-4.5 4.5 1 7L14 22l-2.5-6.5',
  'M7 17l-2 2',
);
export const Train = mk(
  'M7 3.5h10a2 2 0 0 1 2 2V15a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2z',
  'M5 10h14M8.5 13.5h.5M15 13.5h.5M8 17l-2 3.5M16 17l2 3.5',
);
export const Bed = mk('M3 18V6M3 13h18v5M21 13a3 3 0 0 0-3-3h-7v3', 'M7 10.5a1.5 1.5 0 1 0 0-.01');
export const Sim = mk(
  'M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z',
  'M9 11h6v6H9zM12 11v6M9 14h6',
);
export const Cart = mk(
  'M3 4h2.5l2 11h10.5l2-8H6.5',
  'M9.5 20a1 1 0 1 0 0-.01M17 20a1 1 0 1 0 0-.01',
);
export const Chat = mk('M4 5h16v11H9l-5 4z');
export const Spark = mk(
  'M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8z',
  'M18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z',
);
export const Shield = mk(
  'M12 3l7.5 3v5.5c0 4.5-3.2 8.2-7.5 9.5-4.3-1.3-7.5-5-7.5-9.5V6z',
  'M9 12l2 2 4-4',
);
export const Bank = mk('M3 9.5L12 4l9 5.5', 'M5 10v7M9.5 10v7M14.5 10v7M19 10v7M3 20h18');
export const Copy = mk('M9 9h11v11H9z', 'M5 15H4V4h11v1');
export const Check = mk('M5 12.5l4.5 4.5L19 7.5');
export const ArrowUp = mk('M12 19V5M6 11l6-6 6 6');
export const ArrowDown = mk('M12 5v14M6 13l6 6 6-6');
export const Back = mk('M15 5l-7 7 7 7');
export const Chevron = mk('M9 5l7 7-7 7');
export const Close = mk('M6 6l12 12M18 6L6 18');
export const Search = mk('M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15z', 'M16 16l5 5');
export const Gift = mk(
  'M4 10h16v10H4zM3 7h18v3H3zM12 7v13',
  'M12 7c-1-3-5-4-5-1.5S12 7 12 7zM12 7c1-3 5-4 5-1.5S12 7 12 7z',
);
export const Book = mk(
  'M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5c-.8 0-1.5-.7-1.5-1.5z',
  'M20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z',
);
export const Game = mk(
  'M7 8h10a4 4 0 0 1 4 4v1a4 4 0 0 1-7 2.6h-4A4 4 0 0 1 3 13v-1a4 4 0 0 1 4-4z',
  'M7.5 11v3M6 12.5h3M15.5 12h.5M17.5 14h.5',
);
export const Sms = mk('M4 5h16v11H9l-5 4z', 'M8 9.5h8M8 12.5h5');
export const Megaphone = mk('M4 10v4h3l8 4V6L7 10z', 'M18 9.5a3.5 3.5 0 0 1 0 5M7 14l1.5 5');
export const Users = mk(
  'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
  'M2.5 20c.8-3.5 3.3-5 6.5-5s5.7 1.5 6.5 5M16 4.5a3.5 3.5 0 0 1 0 6.5M18 15c2 .6 3.2 2.2 3.5 5',
);
export const Printer = mk(
  'M7 9V3h10v6',
  'M5 9h14a2 2 0 0 1 2 2v6h-4M7 17H3v-6a2 2 0 0 1 2-2',
  'M7 14h10v7H7z',
);
export const Card = mk('M3 6h18v12H3z', 'M3 10h18M7 14.5h4');
export const Transit = mk('M4 7h16v10H4z', 'M8 12h.5M15.5 12h.5M4 10h16');
export const Eye = mk(
  'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z',
  'M12 14.8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6z',
);
export const EyeOff = mk(
  'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z',
  'M12 14.8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6z',
  'M4 4l16 16',
);
export const Lock = mk('M6 11h12v9H6z', 'M8.5 11V8a3.5 3.5 0 0 1 7 0v3');
export const Fingerprint = mk(
  'M7 16c1-2 1-4 1-6a4 4 0 0 1 8 0c0 3-.5 6-2 8.5',
  'M12 10c0 4-1 7-3 10M4.5 13c.3-1 .5-2 .5-3a7 7 0 0 1 12.5-4.3M19 9.5c.3 2.5 0 5-.8 7.5',
);
export const Help = mk(
  'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  'M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 16.5h.01',
);
export const Doc = mk('M6 3h8l4 4v14H6z', 'M14 3v4h4M9 12h6M9 16h6');
export const Logout = mk('M14 4h5v16h-5', 'M10 8l-4 4 4 4M6 12h10');
export const Box = mk('M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z', 'M3.5 7.5L12 12l8.5-4.5M12 12v9');
export const Chart = mk('M4 19h16', 'M4 15l5-5 4 3 7-7');
export const Wallet = mk('M4 7h15a1 1 0 0 1 1 1v11H5a1 1 0 0 1-1-1z', 'M4 7l11-3v3M16 13.5h.5');
export const Tag = mk('M3.5 12.5V4h8.5l8.5 8.5-8 8z', 'M8 8.5h.01');
export const Swap = mk('M7 4L4 7l3 3M4 7h13M17 20l3-3-3-3M20 17H7');
export const Settings = mk(
  'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  'M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2-1.2L14 3h-4l-.6 2.6a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.5a7 7 0 0 0 0 2.4l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2 1.2L10 21h4l.6-2.6a7 7 0 0 0 2-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z',
);
export const Seat = mk('M7 4v9h10', 'M7 13l-1 7M17 13v7M10 9h7');
export const Location = mk(
  'M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z',
  'M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
);
export const Clock = mk('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 7v5l3 2');
export const Share = mk('M12 4v11M8 8l4-4 4 4', 'M5 13v7h14v-7');
export const Refresh = mk('M20 12a8 8 0 1 1-2.4-5.7', 'M20 4v4.5h-4.5');
