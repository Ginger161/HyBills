import type { ReactElement } from 'react';
/** Flat still-life illustrations in the Deep Green palette: no stock photos, no gradients. */
const A = {
  bg: '#0F2019',
  s1: '#1B4A3B',
  s2: '#2F7560',
  s3: '#4E9E82',
  m: '#8AE2B9',
  ink: '#E9F1ED',
  amber: '#E6B260',
  dark: '#0A1712',
};
const ART: Record<string, ReactElement> = {
  powerbank: (
    <>
      <rect x="62" y="34" width="76" height="132" rx="16" fill={A.s1} />
      <rect
        x="62"
        y="34"
        width="76"
        height="132"
        rx="16"
        fill="none"
        stroke={A.s2}
        strokeWidth="2"
      />
      <circle cx="100" cy="72" r="5" fill={A.m} />
      <circle cx="100" cy="88" r="5" fill={A.m} />
      <circle cx="100" cy="104" r="5" fill={A.m} opacity=".35" />
      <rect x="88" y="150" width="24" height="5" rx="2.5" fill={A.dark} />
    </>
  ),
  earbuds: (
    <>
      <rect x="46" y="88" width="108" height="66" rx="33" fill={A.s1} />
      <path d="M46 112h108" stroke={A.dark} strokeWidth="2" />
      <path d="M78 66c-14 0-20 10-20 22s8 20 18 20h6V66z" fill={A.ink} />
      <path d="M122 66c14 0 20 10 20 22s-8 20-18 20h-6V66z" fill={A.ink} />
      <circle cx="100" cy="132" r="3" fill={A.m} />
    </>
  ),
  charger: (
    <>
      <rect x="64" y="56" width="72" height="80" rx="14" fill={A.ink} />
      <rect x="84" y="36" width="8" height="22" rx="2" fill={A.s3} />
      <rect x="108" y="36" width="8" height="22" rx="2" fill={A.s3} />
      <path
        d="M100 136v24c0 8 6 12 14 12h30"
        stroke={A.s2}
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <text
        x="100"
        y="104"
        textAnchor="middle"
        fontSize="16"
        fontWeight="700"
        fill={A.s1}
        fontFamily="Schibsted Grotesk"
      >
        65W
      </text>
    </>
  ),
  fan: (
    <>
      <circle cx="100" cy="88" r="52" fill="none" stroke={A.s2} strokeWidth="4" />
      <g fill={A.s3}>
        <ellipse cx="100" cy="62" rx="12" ry="24" />
        <ellipse cx="100" cy="62" rx="12" ry="24" transform="rotate(120 100 88)" />
        <ellipse cx="100" cy="62" rx="12" ry="24" transform="rotate(240 100 88)" />
      </g>
      <circle cx="100" cy="88" r="8" fill={A.ink} />
      <rect x="96" y="140" width="8" height="22" fill={A.s1} />
      <rect x="70" y="160" width="60" height="10" rx="5" fill={A.s1} />
    </>
  ),
  shirt: (
    <>
      <path
        d="M70 40l-34 22 14 26 18-10v86h64V78l18 10 14-26-34-22c-4 10-14 16-30 16S74 50 70 40z"
        fill="#1E3A5F"
      />
      <g stroke="#C9D7E8" strokeWidth="2" opacity=".55" fill="none">
        <circle cx="84" cy="100" r="8" />
        <circle cx="116" cy="120" r="8" />
        <circle cx="90" cy="146" r="8" />
        <circle cx="118" cy="82" r="6" />
      </g>
    </>
  ),
  tote: (
    <>
      <path d="M76 74c0-22 48-22 48 0" stroke={A.s3} strokeWidth="6" fill="none" />
      <rect x="50" y="72" width="100" height="98" rx="8" fill="#1E3A5F" />
      <g stroke="#C9D7E8" strokeWidth="2" opacity=".5" fill="none">
        <path d="M62 96h76M62 116h76M62 136h76M62 156h76" strokeDasharray="6 6" />
      </g>
    </>
  ),
  scarf: (
    <>
      <path d="M60 40c20 30 60 30 80 0l10 30c-20 40-80 40-100 0z" fill="#1E3A5F" />
      <path d="M92 92l-16 78h20l12-60z" fill="#284B78" />
      <path d="M108 92l14 70h-18l-10-52z" fill="#1E3A5F" />
    </>
  ),
  rice: (
    <>
      <path d="M60 60h80l8 106H52z" fill="#E8DCC0" />
      <path d="M60 60c10-14 70-14 80 0" fill="#D6C7A2" />
      <rect x="70" y="96" width="60" height="40" rx="4" fill={A.s1} />
      <text
        x="100"
        y="121"
        textAnchor="middle"
        fontSize="13"
        fontWeight="700"
        fill={A.m}
        fontFamily="Schibsted Grotesk"
      >
        OFADA
      </text>
    </>
  ),
  oil: (
    <>
      <rect x="70" y="62" width="60" height="106" rx="12" fill="#B4471F" />
      <rect x="86" y="40" width="28" height="24" rx="4" fill={A.amber} />
      <rect x="76" y="100" width="48" height="34" rx="4" fill={A.ink} opacity=".9" />
      <text
        x="100"
        y="122"
        textAnchor="middle"
        fontSize="12"
        fontWeight="700"
        fill="#7A2E12"
        fontFamily="Schibsted Grotesk"
      >
        4 L
      </text>
    </>
  ),
  candle: (
    <>
      <rect x="66" y="80" width="68" height="86" rx="10" fill={A.ink} />
      <rect x="66" y="80" width="68" height="16" rx="8" fill="#D8E3DE" />
      <path d="M100 76c-6-10 0-18 0-26 6 8 10 16 0 26z" fill={A.amber} />
      <rect x="99" y="70" width="2" height="12" fill={A.dark} />
    </>
  ),
  mug: (
    <>
      <rect x="52" y="74" width="62" height="74" rx="10" fill={A.s2} />
      <path d="M114 92h8a14 14 0 0 1 0 28h-8" stroke={A.s2} strokeWidth="8" fill="none" />
      <rect x="96" y="88" width="56" height="66" rx="10" fill={A.s3} />
      <path d="M52 86h62" stroke={A.dark} strokeWidth="2" opacity=".4" />
    </>
  ),
  throw: (
    <>
      <rect x="44" y="70" width="112" height="90" rx="10" fill="#7A3B2E" />
      <g fill="#E6B260" opacity=".8">
        <rect x="44" y="90" width="112" height="6" />
        <rect x="44" y="122" width="112" height="6" />
      </g>
      <g fill={A.ink} opacity=".7">
        <rect x="44" y="104" width="112" height="3" />
        <rect x="44" y="136" width="112" height="3" />
      </g>
      <path
        d="M50 160v10M62 160v10M74 160v10M86 160v10M98 160v10M110 160v10M122 160v10M134 160v10M146 160v10"
        stroke="#7A3B2E"
        strokeWidth="2"
      />
    </>
  ),
};
export function ProductArt({
  art,
  size = '100%',
  radius = 18,
}: {
  art: string;
  size?: number | string;
  radius?: number;
}) {
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      role="img"
      aria-hidden
      style={{ display: 'block', borderRadius: radius, background: 'var(--art-bg)' }}
    >
      <ellipse cx="100" cy="176" rx="64" ry="7" fill="var(--art-shadow)" />
      {ART[art] ?? null}
    </svg>
  );
}
