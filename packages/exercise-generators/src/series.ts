import type { SeriesAttribute, SeriesItem, SeriesKind, ShapeColor } from '@nubo/shared-types';
import { SHAPE_COLORS } from './shapes';

/** The five figures of a series, in the order the voice and the drawings name them. */
export const SERIES_KINDS: readonly SeriesKind[] = ['circle', 'square', 'triangle', 'star', 'heart'];

/** Name of each figure. One source for text and voice (the star is feminine, see `SERIES_KIND_GENDER`). */
export const SERIES_KIND_NAMES: Record<SeriesKind, string> = {
  circle: 'círculo',
  square: 'cuadrado',
  triangle: 'triángulo',
  star: 'estrella',
  heart: 'corazón',
};

export const SERIES_KIND_GENDER: Record<SeriesKind, 'm' | 'f'> = {
  circle: 'm',
  square: 'm',
  triangle: 'm',
  star: 'f',
  heart: 'm',
};

/** Colour names (all masculine: «el celeste»). Same words the shapes drawings use for screen readers. */
export const SERIES_COLOR_NAMES: Record<ShapeColor, string> = {
  berry: 'granate',
  gold: 'dorado',
  sky: 'celeste',
  mint: 'menta',
  violet: 'violeta',
  orange: 'teja',
};


/** A series shows between 5 and 7 figures, hidden one included (D2). */
export const MIN_SEQUENCE = 5;
export const MAX_SEQUENCE = 7;
/** Periods that a child could read in a series (D3). */
export const READING_PERIODS: readonly number[] = [2, 3, 4];

/** The value that changes along the series: the figure or the colour. */
export const valueOf = (item: SeriesItem, attribute: SeriesAttribute): string => (attribute === 'shape' ? item.kind : item.color);

/** Accessible name of a figure: its shape, and its colour when the colour is what changes. */
export function seriesItemLabel(item: SeriesItem, attribute: SeriesAttribute): string {
  return attribute === 'shape' ? SERIES_KIND_NAMES[item.kind] : `${SERIES_KIND_NAMES[item.kind]} ${SERIES_COLOR_NAMES[item.color]}`;
}

/**
 * The word that names a figure of a series when it is said or written after an answer: the figure
 * («estrella», feminine) when the shape changes, or the colour («celeste», masculine) when the colour does.
 */
export function seriesWord(item: SeriesItem, attribute: SeriesAttribute): { value: string; text: string; feminine: boolean } {
  return attribute === 'shape'
    ? { value: item.kind, text: SERIES_KIND_NAMES[item.kind], feminine: SERIES_KIND_GENDER[item.kind] === 'f' }
    : { value: item.color, text: SERIES_COLOR_NAMES[item.color], feminine: false };
}

export const ALL_COLORS = SHAPE_COLORS;

/** Pattern of letters of a series: `[A, B, A, B, A]` → `ABABA`, by order of first appearance. */
export function letters(values: readonly string[]): string {
  const seen: string[] = [];
  return values
    .map((v) => {
      if (!seen.includes(v)) seen.push(v);
      return String.fromCharCode(65 + seen.indexOf(v));
    })
    .join('');
}

/** What a period says the hidden figure is: a value, or `null` when it says nothing (no figure of its place is visible). */
export interface Reading {
  period: number;
  fill: string | null;
}

/**
 * Every way of reading the series that a child could take (D3): a period `p` is a reading if at least two
 * repetitions of it are visible (`2p` figures, gap excluded) and the visible figures that fall on the same place
 * of the unit are equal. It says what goes in the gap: the visible figure of its place, if any.
 */
export function readingsOf(values: readonly string[], gap: number): Reading[] {
  const visible = values.map((v, i) => (i === gap ? null : v));
  const shown = visible.filter((v) => v !== null).length;
  const result: Reading[] = [];
  for (const period of READING_PERIODS) {
    if (2 * period > shown) continue;
    const place = new Map<number, string>();
    let consistent = true;
    visible.forEach((v, i) => {
      if (v === null) return;
      const known = place.get(i % period);
      if (known === undefined) place.set(i % period, v);
      else if (known !== v) consistent = false;
    });
    if (consistent) result.push({ period, fill: place.get(gap % period) ?? null });
  }
  return result;
}

/** The series has one single reading that fills the gap: at least one period fits and all of them agree on `solution`. */
export function isUnambiguous(values: readonly string[], gap: number, solution: string): boolean {
  const readings = readingsOf(values, gap);
  return readings.length > 0 && readings.every((r) => r.fill === solution);
}
