import type { ShapeColor, ShapeKind, ShapeSize, ShapeSpec } from '@nubo/shared-types';
import { ArtDetail, ArtLine, ArtPart, circlePath, ellipsePath, fill } from '@nubo/ui';

/**
 * The flat shapes of the shapes skill, hung on a little circus flag (D4). Original art in SVG code
 * with design tokens only. The shape is always the biggest thing in the drawing, in the middle of
 * a plain cream cloth, with the uniform ink outline of every Nubo drawing, so it cannot be mistaken.
 */

/** Token behind each colour of a shape. */
export const SHAPE_COLOR_TOKEN: Record<ShapeColor, string> = {
  berry: 'circus-berry',
  gold: 'gold',
  sky: 'sky',
  mint: 'mint',
  violet: 'dusk-2',
  orange: 'encourage',
};

/** Colour names for screen readers. */
export const SHAPE_COLOR_NAMES: Record<ShapeColor, string> = {
  berry: 'granate',
  gold: 'dorado',
  sky: 'celeste',
  mint: 'menta',
  violet: 'violeta',
  orange: 'teja',
};

/** Scale of each size: the largest shape (a turned triangle, 44 from its center) stays inside the cloth. */
const SIZE_SCALE: Record<ShapeSize, number> = { small: 0.62, medium: 0.78, large: 0.92 };

/** The four shapes around the origin, each with about the same area (2 500 units²). */
function outline(shape: ShapeSpec): string {
  switch (shape.kind) {
    case 'circle':
      return circlePath(0, 0, 28);
    case 'square':
      return 'M-25 -25 H25 V25 H-25 Z';
    case 'triangle':
      return 'M0 -43.9 L38 21.95 L-38 21.95 Z';
    case 'rectangle': {
      const aspect = shape.aspect ?? 2;
      const h = Math.sqrt(2500 / aspect);
      const w = aspect * h;
      return `M${-w / 2} ${-h / 2} H${w / 2} V${h / 2} H${-w / 2} Z`;
    }
  }
}

const KIND_SHADE: Record<ShapeKind, string> = {
  circle: 'M-60 8 Q0 -4 60 14 V60 H-60 Z',
  square: 'M-40 12 H40 V40 H-40 Z',
  triangle: 'M-50 8 H50 V40 H-50 Z',
  rectangle: 'M-50 6 H50 V40 H-50 Z',
};

/** The cloth of the flag: rounded top, a fringe of little points at the bottom. */
const CLOTH =
  'M4 11 Q4 8 7 8 H93 Q96 8 96 11 V86 L88 95 L80 86 L72 95 L64 86 L56 95 L48 86 L40 95 L32 86 L24 95 L16 86 L8 95 L4 91 Z';

export interface ShapeFlagProps {
  shape: ShapeSpec;
  className?: string;
}

/** One shape on its flag, 100×100. Decorative: the button or figure that holds it carries the name. */
export function ShapeFlag({ shape, className }: ShapeFlagProps) {
  const scale = SIZE_SCALE[shape.size];
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
      className={className}
      data-shape={shape.kind}
      data-shape-color={shape.color}
      data-shape-size={shape.size}
      data-shape-turn={shape.rotation}
    >
      <ArtLine d="M2 5 Q50 -2 98 5" color="gold-deep" width={1.8} outline={0.6} />
      <circle cx="9" cy="6.4" r="2.1" style={fill('gold')} />
      <circle cx="91" cy="6.4" r="2.1" style={fill('gold')} />
      <ArtPart d={CLOTH} color="circus-cream" shade={['M4 78 H96 V96 H4 Z']} shadeColor="gold-deep" shadeOpacity={0.16} light={[ellipsePath(30, 15, 18, 3)]} lightOpacity={0.5} outline={0.9} />
      <ArtDetail d="M4.6 12.5 V85 M95.4 12.5 V85" color="gold" width={1.2} opacity={0.9} />
      <g transform={`translate(50 46) rotate(${shape.rotation}) scale(${scale})`}>
        <ArtPart
          d={outline(shape)}
          color={SHAPE_COLOR_TOKEN[shape.color]}
          shade={[KIND_SHADE[shape.kind]]}
          shadeOpacity={0.2}
          light={[ellipsePath(-9, -13, 11, 3.2)]}
          lightOpacity={0.45}
          outline={2.2 / scale}
        />
      </g>
    </svg>
  );
}

/** Spoken/accessible name of a shape: its kind and its colour, e.g. «cuadrado celeste». */
export const shapeAccessibleName = (kindName: string, color: ShapeColor): string => `${kindName} ${SHAPE_COLOR_NAMES[color]}`;
