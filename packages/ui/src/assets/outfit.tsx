import { createContext, useContext, type ReactNode } from 'react';
import { fill } from '../cn';
import { ArtDetail, ArtLine, ArtPart, Glint, circlePath, ellipsePath } from './art';

/** What the companion ballerina and Nubo wear: an item id per slot. Missing = the base look. */
export interface Outfit {
  tutu?: string;
  hair?: string;
  slippers?: string;
  bow?: string;
  crown?: string;
}

const OutfitContext = createContext<Outfit>({});

/** Everything below sees the same costume: the ballerina in the ring and Nubo, on every screen. */
export function OutfitProvider({ outfit, children }: { outfit: Outfit; children: ReactNode }) {
  return <OutfitContext.Provider value={outfit}>{children}</OutfitContext.Provider>;
}

export const useOutfit = (): Outfit => useContext(OutfitContext);

/** Colors of the ballerina's tutu: front layer, back layer and the edge (design tokens). */
export const TUTU_BASE = { front: 'snow', back: 'mist', trim: 'dusk-3' } as const;
export const TUTU_COLORS: Record<string, { front: string; back: string; trim: string }> = {
  'tutu-violet': { front: 'dusk-2', back: 'magic', trim: 'dusk-3' },
  'tutu-mint': { front: 'mint', back: 'mint', trim: 'snow' },
  'tutu-sky': { front: 'sky', back: 'sky', trim: 'snow' },
  'tutu-gold': { front: 'star', back: 'gold', trim: 'gold-deep' },
  'tutu-berry': { front: 'circus-berry', back: 'circus-berry', trim: 'dusk-3' },
};

export const SLIPPER_BASE = 'dusk-3';
export const SLIPPER_COLORS: Record<string, string> = {
  'slippers-violet': 'dusk-2',
  'slippers-mint': 'mint',
  'slippers-sky': 'sky',
  'slippers-gold': 'gold',
  'slippers-berry': 'circus-berry',
};

export const NUBO_BOW_BASE = 'dusk-3';
export const NUBO_BOW_COLORS: Record<string, string> = {
  'bow-violet': 'dusk-2',
  'bow-gold': 'gold',
  'bow-mint': 'mint',
  'bow-sky': 'sky',
};

/** Ids that have art. A test checks that the shop catalog and this list are the same. */
export const OUTFIT_ART_IDS: readonly string[] = [
  ...Object.keys(TUTU_COLORS),
  ...Object.keys(SLIPPER_COLORS),
  ...Object.keys(NUBO_BOW_COLORS),
  'hair-bow',
  'hair-star',
  'hair-flowers',
  'crown-star',
  'crown-tiara',
];

const O = 1.8; // outline of the companion's drawing (100×150)

/** A five-petal flower, with a golden heart. */
function Flower({ x, y, petal }: { x: number; y: number; petal: string }) {
  const spots = [0, 1, 2, 3, 4].map((i) => {
    const a = (-90 + i * 72) * (Math.PI / 180);
    return [x + Math.cos(a) * 3.1, y + Math.sin(a) * 3.1] as const;
  });
  return (
    <g data-part="flower">
      {spots.map(([cx, cy], i) => (
        <ArtPart key={i} d={circlePath(cx, cy, 2.5)} color={petal} outline={0.7} />
      ))}
      <ArtPart d={circlePath(x, y, 1.9)} color="star" outline={0.7} />
    </g>
  );
}

/** A little ballet ribbon bow: two loops and a knot, in the companion's drawing scale. */
function SmallBow({ x, y, color, rotate = 0, size = 1 }: { x: number; y: number; color: string; rotate?: number; size?: number }) {
  const loop = 'M0 0 C-3 -6.5 -11 -6 -10.4 0 C-9.8 5.4 -3.4 5 0 0 Z';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${size})`} data-part="hair-bow">
      <ArtPart d={loop} color={color} light={[ellipsePath(-6, -2.5, 3, 1.2)]} outline={1.1} />
      <g transform="scale(-1 1)">
        <ArtPart d={loop} color={color} light={[ellipsePath(-6, -2.5, 3, 1.2)]} outline={1.1} />
      </g>
      <ArtPart d={circlePath(0, 0, 2.2)} color="star" outline={0.9} />
    </g>
  );
}

const STAR_PATH = 'M0 -5.2 L1.5 -1.6 L5.2 -1.6 L2.2 0.7 L3.3 4.4 L0 2.3 L-3.3 4.4 L-2.2 0.7 L-5.2 -1.6 L-1.5 -1.6 Z';

/** Hair accessories, drawn in the head's coordinates of the ballerina (100×150). */
export function HairAccessory({ id }: { id: string | undefined }) {
  switch (id) {
    case 'hair-star':
      return (
        <g data-part="hair-star" transform="translate(61 16.5) rotate(14) scale(1.3)">
          <ArtPart d={STAR_PATH} color="star" light={[ellipsePath(-1.6, -2.4, 1.8, 0.9)]} outline={1.1} />
        </g>
      );
    case 'hair-flowers':
      return (
        <g data-part="hair-flowers">
          <ArtLine d="M34.6 38 Q36 26.4 50 26.2 Q64 26.4 65.4 38" color="success" width={1.6} outline={0.7} />
          <Flower x={36.2} y={35} petal="dusk-3" />
          <Flower x={41} y={29.2} petal="snow" />
          <Flower x={50} y={26.4} petal="dusk-3" />
          <Flower x={59} y={29.2} petal="snow" />
          <Flower x={63.8} y={35} petal="dusk-3" />
        </g>
      );
    case 'hair-bow':
      return <SmallBow x={59.5} y={21.5} color="circus-berry" rotate={18} size={1} />;
    default:
      return null;
  }
}

/** What Nubo wears on top of the cloud (200×200). */
export function NuboCrown({ id }: { id: string | undefined }) {
  if (id === 'crown-tiara') {
    return (
      <g data-part="tiara" transform="translate(100 56) scale(1.45) translate(-100 -56)">
        <ArtPart
          d="M80 52 L84 36 L92 44 L100 30 L108 44 L116 36 L120 52 Q100 58 80 52 Z"
          color="gold"
          shade={['M104 28 H124 V60 H104 Z']}
          shadeColor="gold-deep"
          shadeOpacity={0.35}
          light={[ellipsePath(88, 44, 5, 2)]}
          lightOpacity={0.6}
          outline={3}
          outlineColor="ink-soft"
        />
        <ArtPart d={circlePath(100, 46, 4.6)} color="circus-berry" light={[circlePath(98.6, 44.6, 1.5)]} outline={2} outlineColor="ink-soft" />
        <ArtPart d={circlePath(100, 30, 3)} color="star" outline={2} outlineColor="ink-soft" />
        <ArtPart d={circlePath(84, 36, 2.6)} color="star" outline={2} outlineColor="ink-soft" />
        <ArtPart d={circlePath(116, 36, 2.6)} color="star" outline={2} outlineColor="ink-soft" />
      </g>
    );
  }
  if (id === 'crown-star') {
    return (
      <g data-part="crown-star" transform="translate(100 36) scale(3.1) rotate(-8)">
        <ArtPart d={STAR_PATH} color="star" light={[ellipsePath(-1.6, -2.4, 1.8, 0.9)]} shade={['M0 0 H8 V8 H0 Z']} shadeColor="gold-deep" shadeOpacity={0.3} outline={1.4} outlineColor="ink-soft" />
        <Glint x={9} y={-5} size={0.7} color="star" />
      </g>
    );
  }
  return null;
}

/** A bow shape of Nubo (used by the swatches), at the origin, in the cloud's drawing scale. */
export function SwatchBow({ color }: { color: string }) {
  const loop = 'M0 0 C-8 -17 -30 -15 -28 1 C-26 14 -9 12 0 0 Z';
  return (
    <g data-part="swatch-bow">
      <g strokeWidth="3" strokeLinejoin="round" style={{ ...fill(color), stroke: 'var(--color-ink-soft)' }}>
        <path d={loop} />
        <path d={loop} transform="scale(-1 1)" />
      </g>
      <circle r="6" strokeWidth="3" style={{ ...fill('gold'), stroke: 'var(--color-ink-soft)' }} />
    </g>
  );
}

/**
 * A small picture of one catalog item for the dressing room: the tutu, the slipper, the bow or the
 * accessory on its own, original and drawn with the same rules as the characters.
 */
export function ItemArt({ id, className }: { id: string; className?: string }) {
  const common = { 'aria-hidden': true as const, focusable: false as const, role: 'presentation' as const, className, 'data-item-art': id };
  if (id in TUTU_COLORS) {
    const c = TUTU_COLORS[id]!;
    return (
      <svg viewBox="0 0 100 70" {...common}>
        <ArtPart d="M40 8 Q50 5 60 8 L61 22 Q50 25 39 22 Z" color="magic" outline={O} />
        <ArtPart d="M43 20 C26 26 8 36 5 49 Q12 55 20 51 Q29 57 38 52 Q50 58 62 52 Q71 57 80 51 Q88 55 95 49 C92 36 74 26 57 20 Z" color={c.back} shade={[ellipsePath(50, 58, 60, 8)]} shadeColor="dusk-2" shadeOpacity={0.3} outline={O} />
        <ArtPart d="M43 22 C30 28 14 36 10 46 Q17 51 24 47 Q32 53 41 48 Q50 53 59 48 Q68 53 76 47 Q83 51 90 46 C86 36 70 28 57 22 Z" color={c.front} shade={[ellipsePath(50, 55, 60, 9)]} shadeColor="dusk-2" shadeOpacity={0.22} light={[ellipsePath(34, 38, 7, 3)]} lightOpacity={0.4} outline={O} />
        <ArtDetail d="M20 42 Q50 52 80 42" color={c.trim} width={2.2} opacity={0.95} />
        <Glint x={30} y={42} size={1.3} color="star" />
        <Glint x={68} y={36} size={1} color="star" />
      </svg>
    );
  }
  if (id in SLIPPER_COLORS) {
    const color = SLIPPER_COLORS[id]!;
    return (
      <svg viewBox="0 0 100 70" {...common}>
        <ArtPart d="M14 40 Q30 28 52 34 Q70 34 86 46 Q92 56 82 60 H18 Q8 56 14 40 Z" color={color} shade={['M6 54 H96 V66 H6 Z']} shadeOpacity={0.22} light={[ellipsePath(34, 38, 10, 3)]} outline={O} />
        <ArtPart d="M52 36 Q68 34 84 46 Q76 50 60 48 Z" color="snow" outline={O * 0.7} />
        <ArtDetail d="M40 44 L56 56 M56 44 L40 56" color="gold-deep" width={1.6} />
      </svg>
    );
  }
  if (id in NUBO_BOW_COLORS) {
    return (
      <svg viewBox="0 0 100 70" {...common}>
        <g transform="translate(50 36) scale(1.3)">
          <SwatchBow color={NUBO_BOW_COLORS[id]!} />
        </g>
      </svg>
    );
  }
  if (id.startsWith('hair-')) {
    return (
      <svg viewBox="26 10 48 40" {...common}>
        <ArtPart d={circlePath(50, 41, 16)} color="parchment" outline={O} />
        <ArtPart d="M31 40 Q33 25 50 24 Q67 25 69 40 Q58 31 50 32 Q42 31 31 40 Z" color="gold-deep" outline={O} />
        <HairAccessory id={id} />
      </svg>
    );
  }
  if (id.startsWith('crown-')) {
    return (
      <svg viewBox="60 12 80 56" {...common}>
        <NuboCrown id={id} />
      </svg>
    );
  }
  return null;
}
