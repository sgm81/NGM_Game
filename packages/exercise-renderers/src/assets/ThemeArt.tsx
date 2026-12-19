import type { ThemeId } from '@nubo/shared-types';
import { fill, stroke } from '@nubo/ui';

/** Width and height of the scene in drawing units. Objects use the same height unit (normalized y * 100). */
export const SCENE_W = 200;
export const SCENE_H = 100;

const pairs = (a: Array<[number, number]>) => a;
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

function Forest() {
  return (
    <>
      <rect width={SCENE_W} height={SCENE_H} {...{ style: fill('success') }} />
      <rect width={SCENE_W} height="62" {...{ style: fill('ink'), opacity: 0.38 }} />
      {twinkles.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="0.9" style={fill('star')} opacity="0.7" />
      ))}
      {[22, 98, 176].map((x) => (
        <g key={x} opacity="0.2" style={fill('ink')}>
          <rect x={x - 2} y="46" width="4" height="30" rx="2" />
          <circle cx={x} cy="40" r="14" />
          <circle cx={x - 9} cy="50" r="9" />
          <circle cx={x + 9} cy="50" r="9" />
        </g>
      ))}
      <path d="M0 80 Q46 66 100 78 T200 72 V100 H0 Z" style={fill('success')} />
      <path d="M0 90 Q60 80 120 90 T200 86 V100 H0 Z" style={fill('success')} opacity="0.7" />
      <path d="M0 80 Q46 66 100 78 T200 72" fill="none" style={stroke('star')} strokeWidth="0.8" opacity="0.5" />
    </>
  );
}

function Islands() {
  return (
    <>
      <rect width={SCENE_W} height={SCENE_H} style={fill('dusk-2')} />
      <rect y="46" width={SCENE_W} height="54" style={fill('dusk-3')} opacity="0.45" />
      {twinkles.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="0.9" style={fill('snow')} opacity="0.8" />
      ))}
      {triples([
        [34, 80, 1],
        [112, 90, 1.25],
        [176, 74, 0.9],
      ]).map(([x, y, s]) => (
        <g key={`${x}`} transform={`translate(${x} ${y}) scale(${s})`} style={fill('snow')} opacity="0.5">
          <ellipse cx="0" cy="0" rx="20" ry="5.5" />
          <circle cx="-7" cy="-4" r="6" />
          <circle cx="4" cy="-6" r="7.5" />
          <circle cx="13" cy="-2.5" r="5" />
        </g>
      ))}
    </>
  );
}

function Sea() {
  return (
    <>
      <rect width={SCENE_W} height={SCENE_H} style={fill('ink-soft')} />
      <rect width={SCENE_W} height="58" style={fill('magic')} opacity="0.55" />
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
          opacity="0.3"
        />
      ))}
      {triples([
        [12, 52, 2],
        [96, 46, 1.4],
        [170, 50, 2.2],
        [140, 88, 1.6],
        [34, 90, 1.8],
      ]).map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="none" style={stroke('snow')} strokeWidth="0.7" opacity="0.4" />
      ))}
      <path d="M0 92 Q50 84 100 92 T200 90 V100 H0 Z" style={fill('dusk-3')} opacity="0.3" />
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
  }
}
