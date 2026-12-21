import type { SeriesKind, ShapeKind } from '@nubo/shared-types';

/** Name of each shape for the model's accessible name (the options carry theirs in `option.label`). */
export const SHAPE_KIND_NAMES: Record<ShapeKind, string> = {
  circle: 'círculo',
  square: 'cuadrado',
  triangle: 'triángulo',
  rectangle: 'rectángulo',
};

/** Name of each figure of a series, for the accessible names (the generators hold the same words; a test keeps them equal). */
export const SERIES_KIND_LABELS: Record<SeriesKind, string> = {
  circle: 'círculo',
  square: 'cuadrado',
  triangle: 'triángulo',
  star: 'estrella',
  heart: 'corazón',
};
