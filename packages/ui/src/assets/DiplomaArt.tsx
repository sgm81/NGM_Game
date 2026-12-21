import { fill, stroke } from '../cn';
import { ArtDetail, ArtLine, ArtPart, Glint, circlePath, ellipsePath } from './art';

/** What a diploma shows. The art is the whole message: it carries no text to read. */
export type DiplomaMotif = 'counting' | 'comparison' | 'addition' | 'shapes' | 'series' | 'letters' | 'sounds' | 'activities' | 'streak';

export interface DiplomaArtProps {
  motif: DiplomaMotif;
  /** Level (1 or 2) for the skills, steps (1, 2, 3) for activities, number of days for a streak. */
  tier: number;
  /** Not earned yet: a faded dashed silhouette with a question mark. */
  locked?: boolean;
  className?: string;
  'data-testid'?: string;
}

const STAR = 'M0 -5 L1.7 -1.7 L5.2 -1.4 L2.6 1 L3.3 4.6 L0 2.8 L-3.3 4.6 L-2.6 1 L-5.2 -1.4 L-1.7 -1.7 Z';
const SCROLL = 'M18 12 H82 Q88 12 88 18 V78 Q88 84 82 84 H18 Q12 84 12 78 V18 Q12 12 18 12 Z';
const O = 0.7;

function Star({ x, y, size = 1, color = 'star' }: { x: number; y: number; size?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <ArtPart d={STAR} color={color} outline={O / size} outlineColor="gold-deep" />
    </g>
  );
}

function Dots({ points, color = 'circus-berry', r = 3.4 }: { points: Array<[number, number]>; color?: string; r?: number }) {
  return (
    <>
      {points.map(([x, y]) => (
        <ArtPart key={`${x}-${y}`} d={circlePath(x, y, r)} color={color} light={[ellipsePath(x - 1, y - 1.2, 1.4, 1)]} outline={O} />
      ))}
    </>
  );
}

function grid(cols: number, rows: number, x0: number, y0: number, gap: number): Array<[number, number]> {
  return Array.from({ length: cols * rows }, (_, i) => [x0 + (i % cols) * gap, y0 + Math.floor(i / cols) * gap] as [number, number]);
}

function Motif({ motif, tier }: Pick<DiplomaArtProps, 'motif' | 'tier'>) {
  switch (motif) {
    case 'counting':
      // Counted dots in a tidy group: three, and then six.
      return <Dots points={tier >= 2 ? grid(3, 2, 38, 36, 12) : grid(3, 1, 38, 44, 12)} />;
    case 'comparison': {
      // A balance: the fuller side sinks.
      const left = tier >= 2 ? grid(2, 2, 24, 41, 8).slice(0, 3) : [[30, 46]] as Array<[number, number]>;
      const right = tier >= 2 ? grid(3, 2, 62, 32, 8).slice(0, 5) : grid(3, 1, 60, 44, 8);
      return (
        <>
          <ArtPart d="M46 70 L54 70 L52 44 L48 44 Z" color="gold" outline={O} />
          <ArtLine d="M24 38 L76 38" color="gold-deep" width={2.2} outline={O} />
          <ArtDetail d="M30 49 Q36 60 42 49 M58 49 Q66 60 72 49" color="gold-deep" width={0.9} />
          <Dots points={left.map(([x, y]) => [x + 2, y + 3] as [number, number])} r={2.6} />
          <Dots points={right.map(([x, y]) => [x + 3, y + 5] as [number, number])} r={2.6} color="magic" />
        </>
      );
    }
    case 'addition': {
      const a = tier >= 2 ? grid(2, 2, 24, 38, 8).slice(0, 3) : grid(2, 1, 24, 46, 8);
      const b = tier >= 2 ? grid(2, 2, 64, 38, 8).slice(0, 3) : grid(2, 1, 64, 46, 8);
      return (
        <>
          <Dots points={a} r={3} />
          <ArtLine d="M45 46 H55 M50 41 V51" color="gold" width={2.4} outline={O} />
          <Dots points={b} r={3} color="magic" />
        </>
      );
    }
    case 'shapes': {
      // Level 1: circle, square and triangle in a row. Level 2: the four, with a square and a rectangle turned.
      const tri = (x: number, y: number, r: number) => `M${x} ${y - r} L${x + r * 0.87} ${y + r * 0.5} L${x - r * 0.87} ${y + r * 0.5} Z`;
      if (tier < 2) {
        return (
          <>
            <ArtPart d={circlePath(33, 50, 7.5)} color="circus-berry" light={[ellipsePath(30.5, 47, 3.5, 1.6)]} outline={O} />
            <ArtPart d="M43 43 H57 V57 H43 Z" color="gold" light={[ellipsePath(48, 46, 3.5, 1.4)]} outline={O} />
            <ArtPart d={tri(67, 50, 9)} color="sky" light={[ellipsePath(65, 49, 2.6, 1.3)]} outline={O} />
          </>
        );
      }
      return (
        <>
          <ArtPart d={circlePath(38, 38, 7)} color="circus-berry" light={[ellipsePath(35.8, 35.2, 3.2, 1.5)]} outline={O} />
          <ArtPart d={tri(62, 38, 9)} color="sky" light={[ellipsePath(60, 37, 2.6, 1.3)]} outline={O} />
          <g transform="translate(38 60) rotate(30)">
            <ArtPart d="M-6.5 -6.5 H6.5 V6.5 H-6.5 Z" color="gold" light={[ellipsePath(-2, -4, 3, 1.2)]} outline={O} />
          </g>
          <g transform="translate(62 60) rotate(-20)">
            <ArtPart d="M-9 -5 H9 V5 H-9 Z" color="mint" light={[ellipsePath(-3, -2.6, 3.5, 1.2)]} outline={O} />
          </g>
        </>
      );
    }
    case 'series': {
      // A row that repeats. Level 1: circle, star, circle, star. Level 2: circle, star, triangle, circle, star.
      const tri = (x: number, y: number, r: number) => `M${x} ${y - r} L${x + r * 0.87} ${y + r * 0.5} L${x - r * 0.87} ${y + r * 0.5} Z`;
      const row = tier < 2 ? [25, 42, 58, 75] : [23, 37, 51, 65, 79];
      const figure = (i: number, x: number) => {
        const unit = tier < 2 ? 2 : 3;
        const k = i % unit;
        if (k === 0) return <ArtPart key={x} d={circlePath(x, 50, 5.4)} color="circus-berry" light={[ellipsePath(x - 1.8, 48, 2.2, 1.1)]} outline={O} />;
        if (k === 1) return <Star key={x} x={x} y={50} size={1.25} />;
        return <ArtPart key={x} d={tri(x, 50, 6.2)} color="sky" light={[ellipsePath(x - 1.4, 49, 1.8, 0.9)]} outline={O} />;
      };
      return (
        <>
          {row.map((x, i) => figure(i, x))}
        </>
      );
    }
    case 'letters': {
      // Cream tiles with capital letters drawn as strokes (the art carries no text). Level 1: A, E, I. Level 2: A, M, S and a star.
      const STROKES: Record<string, string> = {
        A: 'M-5.5 7 L0 -7 L5.5 7 M-3 2 H3',
        E: 'M5 -7 H-4.5 V7 H5 M-4.5 0 H3',
        I: 'M0 -7 V7 M-3.5 -7 H3.5 M-3.5 7 H3.5',
        M: 'M-6 7 V-7 L0 2 L6 -7 V7',
        S: 'M5 -4.5 Q4 -7 0 -7 Q-5 -7 -5 -3.5 Q-5 -0.5 0 0 Q5 0.5 5 3.5 Q5 7 0 7 Q-4 7 -5 4.5',
      };
      const letters = tier < 2 ? ['A', 'E', 'I'] : ['A', 'M', 'S'];
      return (
        <>
          {letters.map((letter, i) => (
            <g key={letter} transform={`translate(${26 + i * 24} ${tier < 2 ? 50 : 55})`}>
              <ArtPart d="M-10 -11 H10 Q12 -11 12 -9 V9 Q12 11 10 11 H-10 Q-12 11 -12 9 V-9 Q-12 -11 -10 -11 Z" color="circus-cream" shade={['M-12 3 H12 V11 H-12 Z']} shadeColor="gold-deep" shadeOpacity={0.2} outline={O} />
              <ArtLine d={STROKES[letter]!} color="circus-berry" width={2.6} outline={0.5} />
            </g>
          ))}
          {tier >= 2 && <Star x={50} y={34} size={1.3} />}
        </>
      );
    }
    case 'sounds': {
      // Two pictures that start alike (a sun and a moon, linked by a gold line); at level 2 the two halves of a word.
      if (tier < 2) {
        const ray = Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4;
          return `M${(31 + 9.5 * Math.cos(a)).toFixed(1)} ${(50 + 9.5 * Math.sin(a)).toFixed(1)} L${(31 + 14 * Math.cos(a)).toFixed(1)} ${(50 + 14 * Math.sin(a)).toFixed(1)}`;
        }).join(' ');
        return (
          <>
            <ArtDetail d={ray} color="gold-deep" width={1.6} />
            <ArtPart d={circlePath(31, 50, 8.5)} color="star" light={[ellipsePath(28.5, 47, 3, 1.6)]} outline={O} outlineColor="gold-deep" />
            <ArtPart d="M70 38 A15 15 0 1 0 70 66 A17 17 0 0 1 70 38 Z" color="gold" light={[ellipsePath(70, 44, 2.4, 1.2)]} outline={O} />
            <ArtLine d="M47 50 H56" color="gold" width={1.8} outline={O} />
          </>
        );
      }
      // Level 2: the two halves of a word, each a tile with a notch that fits the other, and a star.
      return (
        <>
          <ArtPart d="M16 42 H46 V50 Q40 50 40 56 Q40 62 46 62 V70 H16 Q14 70 14 68 V44 Q14 42 16 42 Z" color="circus-berry" shade={['M14 62 H46 V70 H14 Z']} light={[ellipsePath(24, 47, 6, 1.6)]} outline={O} />
          <ArtPart d="M54 42 H84 Q86 42 86 44 V68 Q86 70 84 70 H54 V62 Q60 62 60 56 Q60 50 54 50 Z" color="sky" shade={['M54 62 H86 V70 H54 Z']} light={[ellipsePath(70, 47, 6, 1.6)]} outline={O} />
          <Star x={50} y={30} size={1.2} />
        </>
      );
    }
    case 'activities': {
      // A ballet slipper, with one, two or three stars above it.
      const stars = Math.min(3, Math.max(1, tier));
      return (
        <>
          <ArtPart d="M26 62 Q38 50 54 54 Q70 54 76 64 Q78 70 70 71 H32 Q22 70 26 62 Z" color="dusk-3" shade={['M20 66 H82 V76 H20 Z']} light={[ellipsePath(40, 57, 8, 2.4)]} outline={O} />
          <ArtDetail d="M44 58 L56 68 M56 58 L44 68" color="gold-deep" width={1.2} />
          {Array.from({ length: stars }, (_, i) => (
            <Star key={i} x={50 + (i - (stars - 1) / 2) * 14} y={36} size={1.2} />
          ))}
        </>
      );
    }
    case 'streak': {
      // One lit star for every day in a row.
      const days = Math.min(7, Math.max(1, tier));
      return (
        <>
          {Array.from({ length: days }, (_, i) => (
            <Star key={i} x={50 + (i - (days - 1) / 2) * (days > 4 ? 7.6 : 14)} y={days > 4 ? 46 : 44} size={days > 4 ? 0.7 : 1.3} />
          ))}
          <ArtDetail d="M22 58 H78" color="gold-deep" width={0.8} opacity={0.5} />
        </>
      );
    }
  }
}

/** A diploma: a parchment scroll with a gold frame and a seal, and one motif. Colors are tokens only. */
export function DiplomaArt({ motif, tier, locked = false, className, 'data-testid': testId }: DiplomaArtProps) {
  const common = { 'data-testid': testId, viewBox: '0 0 100 100', 'aria-hidden': true as const, focusable: false as const, role: 'presentation' as const, className, 'data-diploma-art': motif };
  if (locked) {
    return (
      <svg {...common} data-locked="true">
        <path d={SCROLL} strokeWidth={1.6} strokeDasharray="4 3" strokeLinejoin="round" style={{ ...fill('mist'), ...stroke('ink-soft') }} />
        <text x="50" y="58" textAnchor="middle" fontSize="30" fontWeight="700" style={{ ...fill('ink-soft'), fontFamily: 'var(--font-sans)' }}>
          ?
        </text>
      </svg>
    );
  }
  return (
    <svg {...common}>
      <ArtPart d={SCROLL} color="parchment" shade={['M12 74 H88 V84 H12 Z']} shadeColor="gold-deep" shadeOpacity={0.18} light={[ellipsePath(30, 22, 14, 3)]} lightOpacity={0.6} outline={O} />
      <ArtDetail d="M19 19 H81 V77 H19 Z" color="gold" width={1.4} />
      <ArtDetail d="M22 22 H78 V74 H22 Z" color="gold-deep" width={0.5} opacity={0.7} />
      <Motif motif={motif} tier={tier} />
      <ArtPart d="M42 82 L36 96 L44 92 L48 98 L50 84 Z" color="circus-berry" outline={O} />
      <ArtPart d="M58 82 L64 96 L56 92 L52 98 L50 84 Z" color="circus-berry" outline={O} />
      <ArtPart d={circlePath(50, 80, 8)} color="gold" light={[ellipsePath(47, 77, 3.5, 2)]} outline={O} outlineColor="gold-deep" />
      <Star x={50} y={80} size={0.8} color="star" />
      <Glint x={20} y={20} size={1.1} color="star" />
      <Glint x={80} y={30} size={0.8} color="star" />
    </svg>
  );
}
