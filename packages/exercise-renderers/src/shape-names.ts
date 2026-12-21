import type { ShapeKind } from '@nubo/shared-types';

/** Name of each shape for the model's accessible name (the options carry theirs in `option.label`). */
export const SHAPE_KIND_NAMES: Record<ShapeKind, string> = {
  circle: 'círculo',
  square: 'cuadrado',
  triangle: 'triángulo',
  rectangle: 'rectángulo',
};
