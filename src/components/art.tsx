import { useId } from 'react';
import { motion, isMotionValue, useMotionValue, useTransform, type MotionValue } from 'framer-motion';

const GOLD = 'var(--accent)';

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f6e3a8" /><stop offset="0.45" stopColor={GOLD} /><stop offset="1" stopColor="#6e5420" />
      </linearGradient>
    </defs>
  );
}

function Piece({ g, mirror, rot }: { g: string; mirror?: boolean; rot: MotionValue<number> }) {
  return (
    <motion.g style={{ rotate: rot }}>
      {/* invisible disc centred on the pivot so framer's default 50% origin = screw */}
      <circle cx="100" cy="100" r="100" fill="none" />
      <g transform={mirror ? 'translate(200 0) scale(-1 1)' : undefined}>
        <path d="M96 103 C94 70 96 32 100 3 C106 34 108 70 106 103 Z" fill={`url(#${g})`} />
        <path d="M100 8 C101 40 101 70 101 100" stroke="#fff" strokeOpacity=".45" strokeWidth=".8" fill="none" />
        <path d="M96 100 L105 100 L82 152 L72 146 Z" fill={`url(#${g})`} />
        <ellipse cx="64" cy="173" rx="20" ry="24" fill="none" stroke={`url(#${g})`} strokeWidth="5" transform="rotate(18 64 173)" />
        <ellipse cx="64" cy="173" rx="12" ry="16" fill="none" stroke={GOLD} strokeOpacity=".35" strokeWidth=".8" transform="rotate(18 64 173)" />
      </g>
    </motion.g>
  );
}

/** open: degrees each blade rotates away from closed (number or MotionValue). */
export function Scissors({ open = 14, className }: { open?: number | MotionValue<number>; className?: string }) {
  const g = useId().replace(/:/g, '');
  const fallback = useMotionValue(typeof open === 'number' ? open : 0);
  const a = isMotionValue(open) ? open : fallback;
  const b = useTransform(a, (v) => -v);
  return (
    <svg viewBox="0 0 200 200" className={className} style={{ overflow: 'visible' }} aria-hidden="true" focusable="false">
      <Defs id={g} />
      <Piece g={g} rot={a} />
      <Piece g={g} rot={b} mirror />
      <circle cx="100" cy="100" r="7" fill={`url(#${g})`} stroke="#000" strokeOpacity=".5" />
      <circle cx="100" cy="100" r="2.2" fill="#0a0a0a" />
    </svg>
  );
}

export function Razor({ className }: { className?: string }) {
  const g = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true" focusable="false">
      <Defs id={g} />
      <g transform="rotate(-30 100 100)">
        <path d="M20 90 L130 90 C140 90 140 110 130 110 L20 110 Q12 100 20 90Z" fill={`url(#${g})`} opacity=".9" />
        <path d="M24 95 L126 95" stroke="#fff" strokeOpacity=".5" strokeWidth=".8" />
        <rect x="128" y="86" width="64" height="28" rx="14" fill="none" stroke={`url(#${g})`} strokeWidth="4" />
        <circle cx="132" cy="100" r="5" fill={`url(#${g})`} />
      </g>
    </svg>
  );
}

export function Comb({ className }: { className?: string }) {
  const g = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 200 120" className={className} aria-hidden="true" focusable="false">
      <Defs id={g} />
      <rect x="10" y="16" width="180" height="26" rx="6" fill={`url(#${g})`} />
      {Array.from({ length: 22 }, (_, i) => (
        <path key={i} d={`M${18 + i * 8} 42 L${18 + i * 8} ${86 + (i % 2) * 6}`} stroke={`url(#${g})`} strokeWidth="3.2" strokeLinecap="round" />
      ))}
    </svg>
  );
}

export type ArtKind = 'portrait' | 'scissors' | 'razor' | 'comb' | 'mirror';
const KINDS: ArtKind[] = ['scissors', 'portrait', 'razor', 'mirror', 'comb'];

/** Generated placeholder: dark gradient + gold line art. seed varies tint/kind. */
export function ArtImage({ kind, seed = 0, className }: { kind?: ArtKind; seed?: number; className?: string }) {
  const k = kind ?? KINDS[Math.abs(seed) % KINDS.length];
  const id = useId().replace(/:/g, '');
  const tilt = 20 + ((seed * 37) % 60);
  const s = { stroke: GOLD, strokeWidth: 1.2, fill: 'none', strokeOpacity: 0.85 } as const;
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className={className} style={{ width: '100%', height: '100%', display: 'block' }} role="img" aria-label="Görsel yer tutucu">
      <defs>
        <linearGradient id={id} gradientTransform={`rotate(${tilt} .5 .5)`}>
          <stop offset="0" stopColor="#1d1810" /><stop offset="1" stopColor="#070707" />
        </linearGradient>
      </defs>
      <rect width="400" height="500" fill={`url(#${id})`} />
      <rect x="18" y="18" width="364" height="464" {...s} strokeOpacity={0.3} />
      <g {...s}>
        {k === 'portrait' && (<><circle cx="200" cy="190" r="62" /><path d="M70 440 C80 330 140 290 200 290 C260 290 320 330 330 440" /><path d="M150 150 C170 110 230 110 250 150" /></>)}
        {k === 'scissors' && (<><path d="M200 250 L150 70 M200 250 L250 70" /><ellipse cx="140" cy="360" rx="36" ry="46" /><ellipse cx="260" cy="360" rx="36" ry="46" /><path d="M200 250 L150 330 M200 250 L250 330" /><circle cx="200" cy="250" r="7" /></>)}
        {k === 'razor' && (<><path d="M90 250 L250 250 Q270 250 270 270 L90 270 Q80 260 90 250Z" /><rect x="250" y="240" width="90" height="40" rx="20" /><path d="M95 258 L255 258" strokeOpacity=".4" /></>)}
        {k === 'mirror' && (<><ellipse cx="200" cy="230" rx="100" ry="130" /><ellipse cx="200" cy="230" rx="86" ry="116" strokeOpacity=".4" /><path d="M200 360 L200 440 M160 440 L240 440" /></>)}
        {k === 'comb' && (<><rect x="80" y="200" width="240" height="34" rx="8" />{Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${96 + i * 14} 234 L${96 + i * 14} 300`} />)}</>)}
      </g>
    </svg>
  );
}

/** Shows src when set, otherwise generated art. */
export function Img({ src, fallbackKind, seed = 0, alt = '', className }: { src?: string; fallbackKind?: ArtKind; seed?: number; alt?: string; className?: string }) {
  return src ? <img src={src} alt={alt} loading="lazy" className={className} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <ArtImage kind={fallbackKind} seed={seed} className={className} />;
}
