import { ArtDetail, ArtLine, ArtPart, Glint, circlePath, ellipsePath, fill, stroke } from '@nubo/ui';

/**
 * Original objects of the four Nubo themes (D1, D4), drawn as SVG code.
 * Each one fills a circle of -10..10 around its center (the generators lay objects out in circles
 * of that size), uses only design tokens and follows the shared rules of the art: uniform ink
 * outline, base color plus one shadow and one highlight, rounded shapes.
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
  'dancer',
  'ballet-shoe',
  'tutu',
] as const;
export type ObjectKind = (typeof OBJECT_KINDS)[number];

/** Tutu colors of the little dancers and the tutus; the object's position in the scene picks one. */
export const TUTU_COLORS = ['dusk-3', 'mist', 'star'] as const;

const flat = (color: string, opacity?: number) => ({ style: fill(color), opacity });

const Eyes = ({ y = 0, gap = 2.2, r = 0.75 }: { y?: number; gap?: number; r?: number }) => (
  <>
    <circle cx={-gap} cy={y} r={r} {...flat('ink')} />
    <circle cx={gap} cy={y} r={r} {...flat('ink')} />
    <circle cx={-gap + r * 0.35} cy={y - r * 0.35} r={r * 0.32} {...flat('snow')} />
    <circle cx={gap + r * 0.35} cy={y - r * 0.35} r={r * 0.32} {...flat('snow')} />
    <ArtDetail d={`M${-gap * 0.55} ${y + r * 2.2} Q0 ${y + r * 3.7} ${gap * 0.55} ${y + r * 2.2}`} width={0.55} />
  </>
);

type ArtProps = { variant: number };

const ART: Record<ObjectKind, (props: ArtProps) => React.JSX.Element> = {
  mushroom: () => (
    <>
      <ArtPart
        d="M-3.7 0.4 C-4.4 6 -4.3 9.4 -2.4 9.6 L2.4 9.6 C4.3 9.4 4.4 6 3.7 0.4 Z"
        color="parchment"
        shade={[ellipsePath(5.2, 5, 3.4, 4.8)]}
      />
      <ArtPart
        d="M-9.7 2.6 C-10.4 -5.6 -5.6 -9.8 0 -9.8 C5.6 -9.8 10.4 -5.6 9.7 2.6 C6 4.6 -6 4.6 -9.7 2.6 Z"
        color="dusk-3"
        shade={['M-10.4 1.2 Q0 5 10.4 1.2 V5.6 H-10.4 Z']}
        light={['M-7.4 -2.4 C-6.6 -6.4 -3.8 -8.4 -0.6 -8.8 C-3.6 -6.4 -4.9 -4.2 -5.2 -1.2 Z']}
      />
      <circle cx="-4.4" cy="-3.2" r="1.7" {...flat('snow')} />
      <circle cx="3.4" cy="-5.4" r="1.45" {...flat('snow')} />
      <circle cx="5.7" cy="-0.9" r="1.1" {...flat('snow')} />
      <circle cx="0.2" cy="-1.2" r="0.9" {...flat('snow')} />
      <Eyes y={6.1} gap={1.35} r={0.6} />
    </>
  ),
  firefly: () => (
    <>
      <circle cx="0" cy="0.6" r="9.6" {...flat('star', 0.28)} />
      <ArtPart
        d="M-1.2 -1.2 C-3 -7.4 -9 -8.2 -9.4 -3.6 C-9.6 0.2 -5 1.4 -1.2 -0.4 Z"
        color="mist"
        light={['M-3.2 -3 C-5 -6.6 -7.8 -6.6 -8 -4.6 C-6.6 -4.8 -4.6 -4 -3.2 -3 Z']}
        shade={[ellipsePath(-3, 1.6, 7, 2.4)]}
        shadeOpacity={0.16}
      />
      <ArtPart
        d="M1.2 -1.2 C3 -7.4 9 -8.2 9.4 -3.6 C9.6 0.2 5 1.4 1.2 -0.4 Z"
        color="mist"
        light={['M3.2 -3 C5 -6.6 7.8 -6.6 8 -4.6 C6.6 -4.8 4.6 -4 3.2 -3 Z']}
        shade={[ellipsePath(3, 1.6, 7, 2.4)]}
        shadeOpacity={0.16}
      />
      <ArtPart
        d={ellipsePath(0, 2, 3.4, 5.4)}
        color="gold"
        shade={[ellipsePath(3.4, 3, 2.2, 6)]}
        light={[ellipsePath(-1.6, -0.6, 0.9, 2)]}
      />
      <ArtDetail d="M-3.2 1.2 Q0 2.4 3.2 1.2 M-3.1 3.2 Q0 4.4 3.1 3.2" color="gold-deep" width={0.6} />
      <ArtPart d={ellipsePath(0, 7.2, 2.3, 2.6)} color="star" light={[ellipsePath(-0.8, 6.4, 0.9, 1)]} />
      <ArtPart d={circlePath(0, -4.6, 2.7)} color="ink-soft" light={[ellipsePath(-1, -5.8, 1.1, 0.8)]} shadeOpacity={0.2} />
      <ArtDetail d="M-1.4 -6.8 Q-2.8 -9.4 -4.6 -9.2 M1.4 -6.8 Q2.8 -9.4 4.6 -9.2" width={0.7} />
    </>
  ),
  'golden-leaf': () => (
    <>
      <ArtLine d="M0 9.4 L0 10" color="gold-deep" width={0.8} outline={0.4} />
      <ArtPart
        d="M0 -9.8 C7.8 -6.2 9.2 2 0 9.8 C-9.2 2 -7.8 -6.2 0 -9.8 Z"
        color="gold"
        shade={['M0 -10 L10 -10 L10 10 L0 10 Z']}
        shadeColor="gold-deep"
        shadeOpacity={0.4}
        light={['M-2 -7.6 C-5.6 -4.4 -6.4 0 -4.4 3.4 C-4.6 -0.6 -3.6 -4.2 -2 -7.6 Z']}
      />
      <ArtDetail d="M0 -6.8 L0 9" color="gold-deep" width={0.8} />
      <ArtDetail d="M0 -1.8 L4 -4.6 M0 2 L4.6 -0.8 M0 5.4 L3.2 3.4 M0 -1 L-4 -3.8 M0 2.8 L-4.6 0 M0 6 L-3.2 4" color="gold-deep" width={0.65} />
    </>
  ),
  crystal: () => (
    <>
      <ArtPart
        d="M0 -9.8 L6.6 -4.4 L5.2 9.6 L-5.2 9.6 L-6.6 -4.4 Z"
        color="mist"
        shade={['M0 -0.6 L6.6 -4.4 L5.2 9.6 L0 9.6 Z']}
        shadeColor="dusk-2"
        shadeOpacity={0.55}
        light={['M0 -9.8 L-6.6 -4.4 L0 -0.6 Z', 'M-6.6 -4.4 L-4.2 -4.4 L-3.2 9.6 L-5.2 9.6 Z']}
      />
      <ArtDetail d="M0 -9.8 L0 9.6 M-6.6 -4.4 L0 -0.6 L6.6 -4.4" color="ink" width={0.6} />
      <Glint x={-3.4} y={-2} size={1} />
      <Glint x={3.8} y={5} size={0.6} color="star" />
    </>
  ),
  star: () => (
    <>
      <ArtPart
        d="M0 -9.8 L2.9 -3.2 L9.8 -3 L4.4 1.4 L6.2 8.8 L0 4.8 L-6.2 8.8 L-4.4 1.4 L-9.8 -3 L-2.9 -3.2 Z"
        color="star"
        shade={['M0 -9.8 L10 -3 L10 10 L0 10 Z', 'M-10 6 L10 6 L10 10 L-10 10 Z']}
        shadeColor="gold-deep"
        shadeOpacity={0.3}
        light={['M0 -9.8 L-2.9 -3.2 L-9.8 -3 L-6 -2 L-1.6 -3.8 Z']}
      />
      <Eyes y={-0.6} gap={2} r={0.8} />
      <circle cx="-3.9" cy="1.5" r="1.1" {...flat('dusk-3', 0.8)} />
      <circle cx="3.9" cy="1.5" r="1.1" {...flat('dusk-3', 0.8)} />
    </>
  ),
  lantern: () => (
    <>
      <circle cx="0" cy="0" r="9.5" {...flat('star', 0.24)} />
      <ArtLine d="M-3.4 -6.4 Q0 -11.4 3.4 -6.4" color="ink-soft" width={0.6} outline={0.45} />
      <ArtPart d="M-5.6 -7 H5.6 Q6.2 -7 6.2 -6.2 V-4.6 Q6.2 -4 5.6 -4 H-5.6 Q-6.2 -4 -6.2 -4.6 V-6.2 Q-6.2 -7 -5.6 -7 Z" color="ink-soft" light={['M-6 -7 H0 V-5.8 H-6 Z']} lightOpacity={0.35} />
      <ArtPart
        d="M-5.8 -4.2 H5.8 Q6.4 4 4.6 6.6 H-4.6 Q-6.4 4 -5.8 -4.2 Z"
        color="star"
        shade={[ellipsePath(5.4, 1, 2.8, 8)]}
        shadeColor="gold-deep"
        shadeOpacity={0.35}
      >
        <ellipse cx="0" cy="1" rx="3.4" ry="4" {...flat('snow', 0.92)} />
      </ArtPart>
      <ArtDetail d="M-3.2 -4.2 Q-3.8 1 -3.2 6.6 M3.2 -4.2 Q3.8 1 3.2 6.6" color="gold-deep" width={0.55} />
      <ArtPart d="M-4.8 6.4 H4.8 Q5.4 6.4 5.4 7 V8.6 Q5.4 9.4 4.6 9.4 H-4.6 Q-5.4 9.4 -5.4 8.6 V7 Q-5.4 6.4 -4.8 6.4 Z" color="ink-soft" light={['M-6 6.4 H0 V7.6 H-6 Z']} lightOpacity={0.3} />
    </>
  ),
  shell: () => (
    <>
      <ArtPart
        d="M0 7.6 L-9.4 1.2 Q-10.4 -3 -8.4 -6 Q-6.6 -9.4 -3.4 -9.4 Q-1.6 -10.2 0 -9.8 Q1.6 -10.2 3.4 -9.4 Q6.6 -9.4 8.4 -6 Q10.4 -3 9.4 1.2 Z"
        color="dusk-3"
        shade={['M0 7.6 L10 1.2 L10 10 L-10 10 L-10 1.2 Z', 'M3 -10 L10 -10 L10 0 L3 -2 Z']}
        shadeOpacity={0.18}
        light={['M-8.6 -4 Q-7.6 -8 -3.6 -8.6 Q-6.6 -6.4 -7.4 -1.6 Z']}
      />
      <ArtDetail d="M0 7.6 L-7.6 -2.4 M0 7.6 L-4.4 -6.8 M0 7.6 L0 -8.6 M0 7.6 L4.4 -6.8 M0 7.6 L7.6 -2.4" color="ink" width={0.6} opacity={0.8} />
      <ArtPart d="M-3.2 6.4 Q0 4.8 3.2 6.4 Q4 8.6 2.4 9.6 Q0 10.2 -2.4 9.6 Q-4 8.6 -3.2 6.4 Z" color="parchment" shade={[ellipsePath(2.4, 8.4, 2.2, 1.3)]} />
    </>
  ),
  pearl: () => (
    <>
      <ArtPart
        d={circlePath(0, 0, 9.4)}
        color="mist"
        shade={['M-10 -10 H10 V10 H-10 Z ' + circlePath(-2.4, -2.6, 8.2)]}
        shadeColor="dusk-2"
        shadeOpacity={0.4}
        light={[ellipsePath(-3.4, -4.2, 3.6, 2.4)]}
      >
        <path d="M-9 2.4 Q0 8.4 9 2.4 L9 6 Q0 12 -9 6 Z" {...flat('dusk-3', 0.5)} />
      </ArtPart>
      <Glint x={6} y={-5.8} size={1.3} color="star" />
      <circle cx="-3.8" cy="-4.6" r="0.9" {...flat('snow')} />
    </>
  ),
  moonfish: () => (
    <>
      <ArtPart
        d="M-5.8 0 L-10 -5.4 Q-10.8 0 -10 5.4 Z"
        color="gold"
        shade={['M-10 0 H0 V10 H-10 Z']}
        shadeColor="gold-deep"
        shadeOpacity={0.35}
      />
      <ArtPart d="M2 -6.4 Q4.4 -10 7.4 -8.2 Q6.6 -5.2 5 -4.6 Z" color="gold" shadeColor="gold-deep" />
      <ArtPart
        d={ellipsePath(1.2, 0.2, 8.4, 7.8)}
        color="star"
        shade={['M-7.4 4.6 Q1.2 7.6 9.6 4.6 V9.6 H-7.4 Z']}
        shadeColor="gold-deep"
        shadeOpacity={0.35}
        light={[ellipsePath(-1, -4.4, 4.2, 2)]}
      />
      <ArtDetail d="M-2.6 -6.6 Q-5.6 0 -2.6 6.8" color="gold-deep" width={0.7} />
      <ArtDetail d="M0.8 4.4 q1.2 -1 2.4 0 M3.6 6 q1.2 -1 2.4 0 M-0.4 7 q1.2 -1 2.4 0" color="gold-deep" width={0.5} />
      <ArtPart d="M3.6 7 Q7.6 10 8.8 6.4 Q6.6 5.4 3.6 7 Z" color="gold" />
      <circle cx="4.8" cy="-1.8" r="1.35" {...flat('ink')} />
      <circle cx="5.3" cy="-2.3" r="0.45" {...flat('snow')} />
      <ArtDetail d="M4.2 2.6 Q6 3.8 7.8 2.4" width={0.6} />
      <ellipse cx="2.4" cy="1.6" rx="1.5" ry="0.95" {...flat('dusk-3', 0.85)} />
    </>
  ),
  dancer: ({ variant }) => {
    const tutu = TUTU_COLORS[variant % TUTU_COLORS.length]!;
    return (
      <>
        {/* legs and slippers */}
        <ArtLine d="M-1.5 5 L-1.9 8.8 M1.5 5 L1.9 8.8" color="parchment" width={1.1} />
        <ArtPart d="M-4.1 8.6 H-0.9 Q-0.4 10 -1.2 10.3 H-3.8 Q-4.6 10 -4.1 8.6 Z" color="dusk-3" />
        <ArtPart d="M0.9 8.6 H4.1 Q4.6 10 3.8 10.3 H1.2 Q0.4 10 0.9 8.6 Z" color="dusk-3" />
        {/* arms: raised and open in a wide V, hands far apart, so they never close into a hoop */}
        <ArtLine d="M-1.6 -2 C-5.2 -3 -7.4 -5.6 -8.2 -9" color="parchment" width={1} />
        <ArtLine d="M1.6 -2 C5.2 -3 7.4 -5.6 8.2 -9" color="parchment" width={1} />
        <ArtPart d={circlePath(-8.3, -9.6, 1.05)} color="parchment" outline={0.6} />
        <ArtPart d={circlePath(8.3, -9.6, 1.05)} color="parchment" outline={0.6} />
        {/* leotard */}
        <ArtPart
          d="M-2.7 -2.4 Q0 -3.2 2.7 -2.4 L2.3 4 Q0 4.8 -2.3 4 Z"
          color="dusk-2"
          shade={[ellipsePath(2.9, 1.4, 1.6, 4)]}
          light={[ellipsePath(-1.5, -0.2, 0.7, 2)]}
        />
        {/* bell tutu */}
        <ArtPart
          d="M-2.3 2.2 C-5.2 3 -8.8 4.4 -9.2 6.8 Q-7.6 7.8 -6 7 Q-4.3 8.2 -2.9 7.2 Q-1.4 8.2 0 7.3 Q1.4 8.2 2.9 7.2 Q4.3 8.2 6 7 Q7.6 7.8 9.2 6.8 C8.8 4.4 5.2 3 2.3 2.2 Z"
          color={tutu}
          shade={[ellipsePath(0, 8.8, 9.8, 1.6), 'M3 1 H10 V9 H4 Z']}
          shadeOpacity={0.16}
          light={[ellipsePath(-3.8, 4.2, 3.4, 1.1)]}
        />
        <ArtDetail d="M-6.2 5 Q0 6.6 6.2 5" color="ink" width={0.45} opacity={0.5} />
        {/* head, hair and bun */}
        <ArtPart d={circlePath(0, -7.6, 1.45)} color="gold-deep" light={[circlePath(-0.5, -8, 0.5)]} />
        <ArtPart
          d={circlePath(0, -4.6, 2.9)}
          color="parchment"
          shade={[ellipsePath(2.7, -3.4, 1.8, 3.2)]}
          shadeOpacity={0.14}
        />
        <path d="M-2.8 -5.2 Q-2.5 -8.2 0 -8.2 Q2.5 -8.2 2.8 -5.2 Q0.9 -6.9 -2.8 -5.2 Z" {...flat('gold-deep')} />
        <circle cx="-1.1" cy="-4.2" r="0.55" {...flat('ink')} />
        <circle cx="1.1" cy="-4.2" r="0.55" {...flat('ink')} />
        <circle cx="-2.1" cy="-3.1" r="0.55" {...flat('dusk-3', 0.95)} />
        <circle cx="2.1" cy="-3.1" r="0.55" {...flat('dusk-3', 0.95)} />
      </>
    );
  },
  'ballet-shoe': () => (
    <g transform="translate(0 0.9)">
      <Slipper x={4.2} y={-3.4} />
      <Slipper x={-3.4} y={2.4} />
    </g>
  ),
  tutu: ({ variant }) => {
    const color = TUTU_COLORS[(variant + 1) % TUTU_COLORS.length]!;
    return (
      <>
        {/* back layer, a bit darker, peeks out above the hem */}
        <ArtPart
          d="M-4 -4 C-7.4 -1.4 -9.8 1.4 -9.9 4.2 Q-8.4 6 -6.6 5.2 Q-5 6.6 -3.2 5.6 Q-1.6 6.8 0 5.8 Q1.6 6.8 3.2 5.6 Q5 6.6 6.6 5.2 Q8.4 6 9.9 4.2 C9.8 1.4 7.4 -1.4 4 -4 Z"
          color={color}
          shade={['M-10 -5 H10 V10 H-10 Z']}
          shadeOpacity={0.2}
        />
        {/* front skirt: layered scalloped tulle */}
        <ArtPart
          d="M-4.4 -4.6 C-6.8 -1 -9.6 2.4 -9.7 6 Q-8.2 8.4 -6.4 7.4 Q-4.8 9.2 -3.2 8 Q-1.6 9.6 0 8.2 Q1.6 9.6 3.2 8 Q4.8 9.2 6.4 7.4 Q8.2 8.4 9.7 6 C9.6 2.4 6.8 -1 4.4 -4.6 Z"
          color={color}
          shade={['M3 -6 H10 V10 H5 Z', 'M-10 6.6 Q0 9.4 10 6.6 V10 H-10 Z']}
          shadeOpacity={0.17}
          light={['M-5.2 -3.4 C-7.4 -0.4 -8.6 2.2 -8.8 4.4 C-7.6 1.8 -6.2 -0.6 -4 -3.2 Z', ellipsePath(-3.6, 5.4, 2.6, 0.9)]}
        />
        <ArtDetail d="M-7.2 2 Q-4 3.8 0 3.2 Q4 3.8 7.2 2" color="ink" width={0.5} opacity={0.55} />
        <ArtDetail d="M-4 -1 Q0 0.4 4 -1" color="ink" width={0.5} opacity={0.45} />
        {/* waistband with a little bow */}
        <ArtPart
          d="M-4.9 -7.6 Q0 -8.4 4.9 -7.6 L4.5 -4.2 Q0 -3.5 -4.5 -4.2 Z"
          color="dusk-2"
          shade={['M2.5 -9 H6 V-3 H2.5 Z']}
          light={['M-4.6 -7.5 Q0 -8.2 4.6 -7.5 L4.6 -6.6 Q0 -7.3 -4.6 -6.6 Z']}
        />
        <Glint x={-6.4} y={4.2} size={0.8} color="star" />
        <Glint x={6.2} y={3} size={0.6} color="star" />
      </>
    );
  },
};

/** One object of the scene, centered at the origin. `variant` picks colors among the same kind. */
export function ObjectArt({ kind, variant = 0 }: { kind: string; variant?: number }) {
  const Art = ART[kind as ObjectKind];
  if (!Art) throw new Error(`No art for object kind "${kind}"`);
  return <Art variant={variant} />;
}

/** One flat ballet slipper, side view, toe to the right: short round toe, pale sole, elastic band, front bow, ribbons in an X. */
function Slipper({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* pale sole, a thin line under the slipper */}
      <ArtPart d="M-6 2.4 Q0 4.2 6.2 2.6 L6.4 3.8 Q0 5.6 -5.8 3.8 Z" color="parchment" shade={['M-7 3.6 H8 V6 H-7 Z']} shadeOpacity={0.25} />
      {/* satin body */}
      <ArtPart
        d="M-6 -1.6 Q-6.8 1 -5.6 2.8 Q0 4 4.4 3.2 Q7 2.6 7 0.6 Q6.8 -1.2 4.2 -1.5 Q2.2 -1.4 0.8 -0.5 Q-0.8 0.5 -2.4 0 Q-4 -1.2 -6 -1.6 Z"
        color="dusk-3"
        shade={['M-7 2 Q0 3.6 8 1.6 V6 H-7 Z']}
        shadeOpacity={0.18}
        light={[ellipsePath(4.2, 0.4, 1.8, 0.7), ellipsePath(-5.2, 0.6, 0.7, 1.2)]}
      />
      {/* low opening with its dark lining and an elastic band across the instep */}
      <path d="M-6 -1.6 Q-4 -1.2 -2.4 0 Q-0.8 0.5 0.8 -0.5 Q-2 -1.6 -6 -1.6 Z" style={fill('magic')} opacity="0.8" />
      <ArtDetail d="M-6 -1.6 Q-4 -1.2 -2.4 0 Q-0.8 0.5 0.8 -0.5" color="snow" width={0.5} opacity={0.9} />
      <ArtDetail d="M-1.8 -0.1 Q-2.4 1.5 -1.7 2.9" color="snow" width={0.5} opacity={0.9} />
      {/* ribbons crossing in an X above the opening */}
      <ArtLine d="M-4.8 -1.3 C-4 -2.2 -3 -2.9 -2.2 -3.4" color="mist" width={0.6} outline={0.5} />
      <ArtLine d="M-1 -0.9 C-1.8 -1.8 -2.6 -2.6 -3.6 -3.4" color="mist" width={0.6} outline={0.5} />
      {/* small round bow on the front of the toe */}
      <ArtPart d={ellipsePath(3.5, -0.9, 1, 0.65)} color="star" outline={0.45} />
      <ArtPart d={ellipsePath(5.3, -0.9, 1, 0.65)} color="star" outline={0.45} />
      <ArtPart d={circlePath(4.4, -0.9, 0.55)} color="gold" outline={0.4} />
    </g>
  );
}
