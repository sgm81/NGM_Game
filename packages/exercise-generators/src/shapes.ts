import type { ShapeColor, ShapeKind, ShapeSize, ShapeSpec } from '@nubo/shared-types';

/** The four flat shapes of the shapes skill, in the order the voice and the panel name them. */
export const SHAPE_KINDS: readonly ShapeKind[] = ['circle', 'square', 'triangle', 'rectangle'];

/** Name of each shape, with the article «el» (all four are masculine). One source for text and voice. */
export const SHAPE_NAMES: Record<ShapeKind, string> = {
  circle: 'círculo',
  square: 'cuadrado',
  triangle: 'triángulo',
  rectangle: 'rectángulo',
};

/** Six colours that are easy to tell apart; the renderer maps each to a design token. */
export const SHAPE_COLORS: readonly ShapeColor[] = ['berry', 'gold', 'sky', 'mint', 'violet', 'orange'];
export const SHAPE_SIZES: readonly ShapeSize[] = ['small', 'medium', 'large'];

/** Width over height of a rectangle: never a «nearly square» one (D2). */
export const MIN_RECT_ASPECT = 1.7;
export const MAX_RECT_ASPECT = 2.2;

/** The model and the matching shape must be turned at least this much apart (degrees, modulo the shape's symmetry). */
export const MIN_TURN_DIFFERENCE = 25;

/** Turning a shape by this many degrees gives the same drawing. */
const SYMMETRY: Record<ShapeKind, number> = { circle: 360, square: 90, triangle: 120, rectangle: 180 };

/** How much two turns of the same kind of shape differ, in degrees, taking its symmetry into account. */
export function turnDifference(kind: ShapeKind, a: number, b: number): number {
  if (kind === 'circle') return 0;
  const period = SYMMETRY[kind];
  const d = (((a - b) % period) + period) % period;
  return Math.min(d, period - d);
}

/** Whether two specs would be drawn identically (colour, size, shape and turn). */
export function sameDrawing(a: ShapeSpec, b: ShapeSpec): boolean {
  return (
    a.kind === b.kind &&
    a.color === b.color &&
    a.size === b.size &&
    turnDifference(a.kind, a.rotation, b.rotation) === 0 &&
    (a.aspect ?? 0) === (b.aspect ?? 0)
  );
}
