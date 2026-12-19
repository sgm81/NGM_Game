import { fill, stroke } from '@nubo/ui';

/**
 * Original objects of the three Nubo themes (D8), drawn as SVG code.
 * Each one fits a box of -10..10 around its center, uses only design tokens and
 * has the same soft outline and rounded look as the cloud mascot.
 */
export const OBJECT_KINDS = [
  'mushroom',
  'firefly',
  'golden-leaf',
  'crystal',
  'star',
  'lantern',
  'shell',
  'pearl',
  'moonfish',
] as const;
export type ObjectKind = (typeof OBJECT_KINDS)[number];

/** Soft ink outline plus a token fill. */
const paint = (color: string, opacity?: number) => ({
  style: { ...fill(color), ...stroke('ink-soft') },
  strokeWidth: 0.9,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
  opacity,
});
const flat = (color: string, opacity?: number) => ({ style: fill(color), opacity });
const line = (color = 'ink', width = 0.8) => ({
  fill: 'none',
  style: stroke(color),
  strokeWidth: width,
  strokeLinecap: 'round' as const,
});

const Eyes = ({ y = 0, gap = 2.2, r = 0.75 }: { y?: number; gap?: number; r?: number }) => (
  <>
    <circle cx={-gap} cy={y} r={r} {...flat('ink')} />
    <circle cx={gap} cy={y} r={r} {...flat('ink')} />
    <path d={`M${-gap * 0.6} ${y + 1.8} Q0 ${y + 3} ${gap * 0.6} ${y + 1.8}`} {...line('ink', 0.6)} />
  </>
);

const ART: Record<ObjectKind, () => React.JSX.Element> = {
  mushroom: () => (
    <>
      <path d="M-3.4 1 Q-4 9 -2 9 L2 9 Q4 9 3.4 1 Z" {...paint('parchment')} />
      <path d="M-9.2 3 Q-9.8 -9 0 -9 Q9.8 -9 9.2 3 Q0 5.8 -9.2 3 Z" {...paint('dusk-3')} />
      <circle cx="-4.2" cy="-3.2" r="1.7" {...flat('snow')} />
      <circle cx="3.2" cy="-5.2" r="1.4" {...flat('snow')} />
      <circle cx="5.4" cy="-0.6" r="1.1" {...flat('snow')} />
      <Eyes y={5.2} gap={1.3} r={0.55} />
    </>
  ),
  firefly: () => (
    <>
      <circle cx="0" cy="1" r="8" {...flat('star', 0.25)} />
      <ellipse cx="-4.6" cy="-1.5" rx="4.2" ry="2.6" transform="rotate(-35 -4.6 -1.5)" {...paint('snow', 0.9)} />
      <ellipse cx="4.6" cy="-1.5" rx="4.2" ry="2.6" transform="rotate(35 4.6 -1.5)" {...paint('snow', 0.9)} />
      <ellipse cx="0" cy="1.5" rx="3.1" ry="5" {...paint('gold')} />
      <ellipse cx="0" cy="4.6" rx="2.2" ry="2.4" {...flat('snow', 0.85)} />
      <circle cx="0" cy="-4.4" r="2.5" {...paint('ink-soft')} />
      <path d="M-1.4 -6.4 Q-3 -9 -4.4 -8.6 M1.4 -6.4 Q3 -9 4.4 -8.6" {...line('ink-soft', 0.7)} />
    </>
  ),
  'golden-leaf': () => (
    <>
      <path d="M0 -9.4 Q10 -3.5 0 9 Q-10 -3.5 0 -9.4 Z" {...paint('gold')} />
      <path d="M0 -6 L0 9.6" {...line('gold-deep', 0.9)} />
      <path d="M0 -1 L4 -4 M0 2.6 L-4.4 -0.4 M0 5 L3.4 2.4" {...line('gold-deep', 0.7)} />
      <circle cx="-3.4" cy="-3.6" r="1" {...flat('snow', 0.8)} />
    </>
  ),
  crystal: () => (
    <>
      <polygon points="0,-9.6 6.6,-3.2 4.6,8.8 -4.6,8.8 -6.6,-3.2" {...paint('mist')} />
      <polygon points="0,-9.6 6.6,-3.2 0,-0.6" {...flat('snow')} />
      <polygon points="0,-0.6 6.6,-3.2 4.6,8.8 0,8.8" {...flat('dusk-2', 0.55)} />
      <polygon points="0,-0.6 -6.6,-3.2 -4.6,8.8 0,8.8" {...flat('dusk-3', 0.6)} />
      <path d="M0 -9.6 L0 8.8 M-6.6 -3.2 L0 -0.6 L6.6 -3.2" {...line('ink-soft', 0.6)} />
      <polygon points="0,-9.6 6.6,-3.2 4.6,8.8 -4.6,8.8 -6.6,-3.2" fill="none" style={stroke('ink-soft')} strokeWidth="0.9" strokeLinejoin="round" />
    </>
  ),
  star: () => (
    <>
      <polygon
        points="0,-9.6 2.8,-3 9.6,-3 4.1,1.3 6.1,8.6 0,4.3 -6.1,8.6 -4.1,1.3 -9.6,-3 -2.8,-3"
        {...paint('star')}
        style={{ ...fill('star'), ...stroke('gold-deep') }}
      />
      <Eyes y={-0.6} gap={1.9} r={0.7} />
    </>
  ),
  lantern: () => (
    <>
      <path d="M-3 -6.6 Q0 -11 3 -6.6" {...line('ink-soft', 0.9)} />
      <rect x="-5.4" y="-7" width="10.8" height="2.6" rx="1.2" {...paint('ink-soft')} />
      <rect x="-5.8" y="-4.6" width="11.6" height="11.4" rx="4.4" {...paint('star')} />
      <circle cx="0" cy="1.2" r="3" {...flat('snow', 0.9)} />
      <path d="M-2.9 -4.4 L-2.9 6.6 M2.9 -4.4 L2.9 6.6" {...line('gold-deep', 0.5)} />
      <rect x="-4.4" y="6.6" width="8.8" height="2.6" rx="1.2" {...paint('ink-soft')} />
    </>
  ),
  shell: () => (
    <>
      <path d="M-9.4 5.2 Q-10.6 -5.6 0 -8.6 Q10.6 -5.6 9.4 5.2 Q0 9.6 -9.4 5.2 Z" {...paint('dusk-3')} />
      <path d="M0 6.6 L-6.6 -3.6 M0 6.6 L-2.6 -6.6 M0 6.6 L2.6 -6.6 M0 6.6 L6.6 -3.6" {...line('ink-soft', 0.7)} />
      <ellipse cx="0" cy="7.6" rx="3.2" ry="1.8" {...paint('mist')} />
    </>
  ),
  pearl: () => (
    <>
      <circle cx="0" cy="0" r="8.8" {...paint('snow')} />
      <path d="M-5.6 2.2 A6 6 0 0 0 4 5.2" {...line('mist', 1.6)} />
      <ellipse cx="-3" cy="-3.4" rx="2.4" ry="1.6" transform="rotate(-35 -3 -3.4)" {...flat('mist')} />
      <circle cx="-2.2" cy="-4.4" r="0.9" {...flat('snow')} />
      <polygon
        points="0,-3.2 0.9,-0.9 3.2,-0.9 1.4,0.5 2,2.8 0,1.5 -2,2.8 -1.4,0.5 -3.2,-0.9 -0.9,-0.9"
        transform="translate(4.6 -4.6) scale(0.55)"
        {...flat('gold')}
      />
    </>
  ),
  moonfish: () => (
    <>
      <path d="M-5.6 0 L-10 -4.6 Q-11 0 -10 4.6 Z" {...paint('gold')} />
      <ellipse cx="1" cy="0" rx="8.2" ry="7.6" {...paint('star')} />
      <path d="M-2 -6.8 Q-5.6 -2 -2 6.8" {...line('gold-deep', 0.7)} />
      <path d="M4 7 Q7 10 8.4 6.8" {...paint('gold')} />
      <circle cx="4.4" cy="-1.8" r="1" {...flat('ink')} />
      <circle cx="4.8" cy="-2.2" r="0.35" {...flat('snow')} />
      <path d="M3.6 2.6 Q6 4 7.6 2.2" {...line('ink', 0.6)} />
      <ellipse cx="1.8" cy="2" rx="1.6" ry="1" {...flat('dusk-3', 0.8)} />
    </>
  ),
};

/** One object of the scene, centered at the origin. */
export function ObjectArt({ kind }: { kind: string }) {
  const Art = ART[kind as ObjectKind];
  if (!Art) throw new Error(`No art for object kind "${kind}"`);
  return <Art />;
}
