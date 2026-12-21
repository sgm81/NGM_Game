import type { SeriesItem, SeriesKind } from '@nubo/shared-types';
import { ArtLine, ArtPart, circlePath, ellipsePath, fill } from '@nubo/ui';
import { SHAPE_COLOR_TOKEN } from './ShapeArt';

/**
 * The figures of a series (D4): circle, square, triangle, star and heart on a cream tile, and the empty tile with a
 * question mark where a figure is missing. Original art in SVG code with design tokens only, with the uniform ink
 * outline of every Nubo drawing. The figure is always the biggest thing in the tile, in the middle.
 */

/** Five-pointed star around (50, 53): outer radius 35, inner 15. */
const STAR_PATH = (() => {
  const points = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? 35 : 15;
    const a = (-90 + i * 36) * (Math.PI / 180);
    return `${(50 + r * Math.cos(a)).toFixed(2)} ${(53 + r * Math.sin(a)).toFixed(2)}`;
  });
  return `M${points.join(' L')} Z`;
})();

const FIGURE: Record<SeriesKind, { d: string; shade: string; light: string }> = {
  circle: { d: circlePath(50, 50, 30), shade: 'M10 56 Q50 44 90 60 V90 H10 Z', light: ellipsePath(41, 36, 11, 3.2) },
  square: { d: 'M22 22 H78 V78 H22 Z', shade: 'M22 58 H78 V78 H22 Z', light: ellipsePath(38, 30, 12, 3.2) },
  triangle: { d: 'M50 17 L82 74 H18 Z', shade: 'M18 60 H82 V76 H18 Z', light: ellipsePath(46, 44, 7, 3) },
  star: { d: STAR_PATH, shade: 'M10 62 H90 V90 H10 Z', light: ellipsePath(42, 40, 8, 2.8) },
  heart: {
    d: 'M50 80 C18 58 16 30 33 25 C42 23 49 29 50 35 C51 29 58 23 67 25 C84 30 82 58 50 80 Z',
    shade: 'M10 56 H90 V90 H10 Z',
    light: ellipsePath(36, 36, 9, 3),
  },
};

const TILE = 'M12 4 H88 Q96 4 96 12 V88 Q96 96 88 96 H12 Q4 96 4 88 V12 Q4 4 12 4 Z';

export interface SeriesTileProps {
  /** The figure to draw; `null` draws the empty tile with a question mark. */
  item: SeriesItem | null;
  className?: string;
}

/** One tile, 100×100. Decorative: the list or button that holds it carries the name. */
export function SeriesTile({ item, className }: SeriesTileProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
      className={className}
      data-series-kind={item?.kind ?? 'gap'}
      data-series-color={item?.color ?? 'none'}
    >
      {item ? (
        <>
          <ArtPart d={TILE} color="circus-cream" shade={['M4 76 H96 V96 H4 Z']} shadeColor="gold-deep" shadeOpacity={0.16} light={[ellipsePath(30, 12, 18, 3)]} lightOpacity={0.5} outline={0.9} />
          <ArtPart
            d={FIGURE[item.kind].d}
            color={SHAPE_COLOR_TOKEN[item.color]}
            shade={[FIGURE[item.kind].shade]}
            shadeOpacity={0.2}
            light={[FIGURE[item.kind].light]}
            lightOpacity={0.45}
            outline={2.2}
          />
        </>
      ) : (
        <>
          <path d={TILE} style={fill('mist')} />
          <path d={TILE} fill="none" strokeWidth={3} strokeDasharray="7 6" strokeLinecap="round" style={{ stroke: 'var(--color-ink)' }} opacity={0.55} />
          <ArtLine d="M37 38 Q37 22 50 22 Q63 22 63 36 Q63 45 50 52 V60" color="encourage" width={6} outline={1.4} />
          <ArtPart d={circlePath(50, 75, 4.6)} color="encourage" outline={1.4} />
        </>
      )}
    </svg>
  );
}
