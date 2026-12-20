import type { ThemeId } from '@nubo/shared-types';
import { fill, stroke } from '@nubo/ui';

/** Width and height of the scene in drawing units. Objects use the same height unit (normalized y * 100). */
export const SCENE_W = 200;
export const SCENE_H = 100;

/**
 * Backdrops of the four themes (D1, D4). They stay calm and low in contrast, so the objects to
 * count are always the brightest thing in the scene. Only design tokens are used as colors.
 */

type Pair = [number, number];
const pairs = (a: Pair[]) => a;
const triples = (a: Array<[number, number, number]>) => a;

const twinkles = pairs([
  [18, 14],
  [64, 8],
  [112, 16],
  [158, 9],
  [186, 24],
  [40, 30],
  [140, 30],
]);

const Glint4 = ({ x, y, s = 1, color = 'snow', opacity = 0.9 }: { x: number; y: number; s?: number; color?: string; opacity?: number }) => (
  <path
    d="M0 -2.6 Q0.4 -0.4 2.6 0 Q0.4 0.4 0 2.6 Q-0.4 0.4 -2.6 0 Q-0.4 -0.4 0 -2.6Z"
    transform={`translate(${x} ${y}) scale(${s})`}
    style={fill(color)}
    opacity={opacity}
  />
);

function Forest() {
  return (
    <>
      <rect width={SCENE_W} height={SCENE_H} style={fill('success')} />
      <rect width={SCENE_W} height="66" style={fill('ink')} opacity="0.5" />
      <circle cx="150" cy="22" r="22" style={fill('star')} opacity="0.1" />
      <circle cx="150" cy="22" r="12" style={fill('star')} opacity="0.14" />
      {twinkles.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="0.9" style={fill('star')} opacity="0.7" />
      ))}
      {/* far trees */}
      {[10, 58, 120, 188].map((x) => (
        <g key={x} opacity="0.16" style={fill('ink')}>
          <rect x={x - 1.6} y="46" width="3.2" height="26" rx="1.6" />
          <circle cx={x} cy="40" r="11" />
          <circle cx={x - 7} cy="48" r="7" />
          <circle cx={x + 7} cy="48" r="7" />
        </g>
      ))}
      {/* near trees with a soft light side */}
      {[26, 98, 172].map((x) => (
        <g key={x}>
          <g opacity="0.24" style={fill('ink')}>
            <rect x={x - 2.4} y="46" width="4.8" height="32" rx="2.4" />
            <circle cx={x} cy="38" r="15" />
            <circle cx={x - 10} cy="49" r="10" />
            <circle cx={x + 10} cy="49" r="10" />
          </g>
          <circle cx={x - 5} cy="34" r="6" style={fill('success')} opacity="0.3" />
        </g>
      ))}
      <path d="M0 80 Q46 66 100 78 T200 72 V100 H0 Z" style={fill('success')} />
      <path d="M0 80 Q46 66 100 78 T200 72 V100 H0 Z" style={fill('ink')} opacity="0.1" />
      <path d="M0 91 Q60 81 120 91 T200 87 V100 H0 Z" style={fill('ink')} opacity="0.18" />
      <path d="M0 80 Q46 66 100 78 T200 72" fill="none" style={stroke('star')} strokeWidth="0.9" opacity="0.5" strokeLinecap="round" />
      {/* grass tufts and little flowers */}
      {triples([
        [14, 88, 1],
        [72, 94, 1.2],
        [128, 90, 1],
        [188, 96, 1.1],
        [46, 76, 0.8],
      ]).map(([x, y, s]) => (
        <path
          key={`${x}-${y}`}
          d="M-3 0 Q-2.6 -4 -1.6 -5 Q-1.4 -2 -0.6 0 Q0 -5 1.2 -6.4 Q1.2 -2.4 1.8 0 Q3 -3 4 -3.6 Q3.4 -1 3.4 0"
          transform={`translate(${x} ${y}) scale(${s})`}
          fill="none"
          style={stroke('star')}
          strokeWidth="0.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.5"
        />
      ))}
      {pairs([
        [32, 92],
        [100, 86],
        [160, 94],
      ]).map(([x, y]) => (
        <g key={`${x}-${y}`} opacity="0.55">
          <circle cx={x} cy={y} r="1.5" style={fill('dusk-3')} />
          <circle cx={x} cy={y} r="0.6" style={fill('star')} />
        </g>
      ))}
    </>
  );
}

function Islands() {
  return (
    <>
      <rect width={SCENE_W} height={SCENE_H} style={fill('dusk-2')} />
      <rect y="40" width={SCENE_W} height="60" style={fill('dusk-3')} opacity="0.38" />
      <rect y="70" width={SCENE_W} height="30" style={fill('dusk-3')} opacity="0.3" />
      {twinkles.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="0.9" style={fill('snow')} opacity="0.8" />
      ))}
      <Glint4 x={76} y={20} s={1.4} />
      <Glint4 x={170} y={14} s={1} color="star" />
      <Glint4 x={22} y={42} s={0.9} />
      {/* distant islands */}
      {triples([
        [48, 28, 0.9],
        [150, 36, 0.7],
      ]).map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`} opacity="0.2" style={fill('ink')}>
          <path d="M-16 0 Q-10 12 0 15 Q10 12 16 0 Z" />
          <ellipse cx="0" cy="0" rx="17" ry="3.4" />
          <circle cx="4" cy="-6" r="5" />
          <rect x="3" y="-4" width="2" height="5" />
        </g>
      ))}
      {/* clouds with a soft underside */}
      {triples([
        [34, 82, 1],
        [112, 92, 1.25],
        [176, 76, 0.9],
      ]).map(([x, y, s]) => (
        <g key={`${x}`} transform={`translate(${x} ${y}) scale(${s})`} opacity="0.55">
          <g style={fill('mist')}>
            <ellipse cx="0" cy="1.6" rx="20" ry="5.5" />
          </g>
          <g style={fill('snow')}>
            <ellipse cx="0" cy="0" rx="20" ry="5.2" />
            <circle cx="-7" cy="-4" r="6" />
            <circle cx="4" cy="-6" r="7.5" />
            <circle cx="13" cy="-2.5" r="5" />
          </g>
        </g>
      ))}
    </>
  );
}

function Sea() {
  return (
    <>
      <rect width={SCENE_W} height={SCENE_H} style={fill('ink-soft')} />
      <rect width={SCENE_W} height="60" style={fill('magic')} opacity="0.5" />
      {/* soft rays of light from the surface */}
      {[30, 96, 152].map((x) => (
        <polygon key={x} points={`${x},0 ${x + 14},0 ${x + 34},100 ${x - 6},100`} style={fill('snow')} opacity="0.05" />
      ))}
      {pairs([
        [20, 28],
        [88, 22],
        [150, 34],
        [60, 62],
        [124, 74],
        [182, 64],
      ]).map(([x, y]) => (
        <path
          key={`${x}-${y}`}
          d={`M${x - 11} ${y} q5.5 -4 11 0 t11 0`}
          fill="none"
          style={stroke('snow')}
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.28"
        />
      ))}
      {triples([
        [12, 52, 2],
        [96, 46, 1.4],
        [170, 50, 2.2],
        [140, 88, 1.6],
        [34, 90, 1.8],
      ]).map(([x, y, r]) => (
        <g key={`${x}-${y}`} opacity="0.4">
          <circle cx={x} cy={y} r={r} fill="none" style={stroke('snow')} strokeWidth="0.7" />
          <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.25} style={fill('snow')} />
        </g>
      ))}
      {/* sandy floor and seaweed */}
      <path d="M0 90 Q50 82 100 90 T200 88 V100 H0 Z" style={fill('gold-deep')} opacity="0.45" />
      <path d="M0 95 Q60 90 120 95 T200 94 V100 H0 Z" style={fill('ink')} opacity="0.25" />
      {[6, 70, 186].map((x, i) => (
        <path
          key={x}
          d={`M${x} 100 Q${x - 4} 90 ${x} 82 Q${x + 4} 74 ${x} 66`}
          fill="none"
          style={stroke('success')}
          strokeWidth="2.6"
          strokeLinecap="round"
          opacity={0.45 - i * 0.04}
        />
      ))}
    </>
  );
}

/** Theatre of the stars: curtains, footlights, wooden stage floor and a starry sky behind. */
function BalletStage() {
  const curtain = (side: 'left' | 'right') => {
    const mirror = side === 'right' ? `translate(${SCENE_W} 0) scale(-1 1)` : undefined;
    return (
      <g transform={mirror}>
        <path d="M0 0 H40 C36 22 46 56 32 100 H0 Z" style={fill('magic')} />
        <path d="M0 0 H40 C36 22 46 56 32 100 H0 Z" style={fill('dusk-1')} opacity="0.35" />
        {/* folds */}
        <path d="M10 0 C8 30 14 62 8 100 L0 100 L0 0 Z" style={fill('ink')} opacity="0.28" />
        <path d="M24 0 C22 28 30 64 20 100 L10 100 C16 64 12 30 14 0 Z" style={fill('ink')} opacity="0.18" />
        <path d="M17 0 C16 26 22 60 15 100" fill="none" style={stroke('snow')} strokeWidth="1.3" opacity="0.18" strokeLinecap="round" />
        <path d="M31 0 C29 24 38 58 26 100" fill="none" style={stroke('snow')} strokeWidth="1.3" opacity="0.14" strokeLinecap="round" />
        {/* gold trim on the inner edge and a tie-back */}
        <path d="M40 0 C36 22 46 56 32 100" fill="none" style={stroke('gold')} strokeWidth="1.6" strokeLinecap="round" opacity="0.9" />
        <path d="M37.6 54 Q30 58 28 62" fill="none" style={stroke('gold')} strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="37" cy="54" r="2.3" style={fill('gold')} />
        <circle cx="37" cy="54" r="2.3" fill="none" style={stroke('gold-deep')} strokeWidth="0.5" />
      </g>
    );
  };
  return (
    <>
      {/* night sky behind the stage */}
      <rect width={SCENE_W} height={SCENE_H} style={fill('dusk-1')} />
      <rect y="30" width={SCENE_W} height="40" style={fill('dusk-2')} opacity="0.35" />
      {twinkles.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x + 6} cy={y + 2} r="0.9" style={fill('star')} opacity="0.85" />
      ))}
      <Glint4 x={100} y={24} s={1.5} color="star" opacity={0.85} />
      <Glint4 x={132} y={44} s={0.9} />
      <Glint4 x={70} y={40} s={0.8} color="star" />
      {/* spotlight cones */}
      <polygon points="40,0 56,0 96,70 14,70" style={fill('star')} opacity="0.12" />
      <polygon points="144,0 160,0 186,70 104,70" style={fill('star')} opacity="0.12" />
      {/* wooden stage floor in soft perspective */}
      <path d="M0 64 H200 V100 H0 Z" style={fill('gold-deep')} />
      <path d="M0 64 H200 V70 H0 Z" style={fill('ink')} opacity="0.3" />
      <path d="M0 64 H200" fill="none" style={stroke('gold')} strokeWidth="1" opacity="0.65" />
      {[-60, -10, 40, 90, 140, 190, 240, 290].map((x) => (
        <path key={x} d={`M${100 + (x - 100) * 0.12} 64 L${x} 100`} fill="none" style={stroke('star')} strokeWidth="0.6" opacity="0.22" />
      ))}
      {[74, 86].map((y) => (
        <path key={y} d={`M0 ${y} H200`} fill="none" style={stroke('star')} strokeWidth="0.5" opacity="0.18" />
      ))}
      <ellipse cx="52" cy="82" rx="36" ry="9" style={fill('star')} opacity="0.2" />
      <ellipse cx="150" cy="82" rx="36" ry="9" style={fill('star')} opacity="0.2" />
      {curtain('left')}
      {curtain('right')}
      {/* scalloped valance across the top */}
      <path
        d="M0 0 H200 V6 Q190 11 180 6 Q170 11 160 6 Q150 11 140 6 Q130 11 120 6 Q110 11 100 6 Q90 11 80 6 Q70 11 60 6 Q50 11 40 6 Q30 11 20 6 Q10 11 0 6 Z"
        style={fill('dusk-2')}
      />
      <path
        d="M0 6 Q10 11 20 6 Q30 11 40 6 Q50 11 60 6 Q70 11 80 6 Q90 11 100 6 Q110 11 120 6 Q130 11 140 6 Q150 11 160 6 Q170 11 180 6 Q190 11 200 6"
        fill="none"
        style={stroke('gold')}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path d="M0 0 H200 V1.6 H0 Z" style={fill('gold')} />
    </>
  );
}

/** Background of a theme, drawn on the full scene. Groups show a window of it. */
export function ThemeBackdrop({ theme }: { theme: ThemeId }) {
  switch (theme) {
    case 'enchanted-forest':
      return <Forest />;
    case 'floating-islands':
      return <Islands />;
    case 'magic-sea':
      return <Sea />;
    case 'ballet-stage':
      return <BalletStage />;
  }
}
