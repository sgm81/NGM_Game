import type { Exercise, ScenePoint } from '@nubo/shared-types';
import type { Rng } from './prng';

/** Scene width divided by its height. Normalized x and y both go from 0 to 1. */
export const SCENE_ASPECT = 2;
/** Radius of one object, relative to the scene height. */
export const OBJECT_RADIUS = 0.065;
/** Minimum distance between object centers, in radii. */
export const MIN_DISTANCE_RADII = 2.4;
/** Minimum distance from a center to the edge of its area, in radii. */
export const MARGIN_RADII = 1.2;

/** Rectangle of the scene, in normalized coordinates. */
export interface Area {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export const FULL_AREA: Area = { x0: 0, x1: 1, y0: 0, y1: 1 };
export const LEFT_AREA: Area = { x0: 0, x1: 0.5, y0: 0, y1: 1 };
export const RIGHT_AREA: Area = { x0: 0.5, x1: 1, y0: 0, y1: 1 };

/** Distance between two points in scene-height units (x is stretched by the aspect). */
export function distance(a: ScenePoint, b: ScenePoint): number {
  return Math.hypot((a.x - b.x) * SCENE_ASPECT, a.y - b.y);
}

/** Whether a center keeps the margin to every edge of the area. */
export function insideMargins(point: ScenePoint, area: Area): boolean {
  const margin = MARGIN_RADII * OBJECT_RADIUS;
  const eps = 1e-9;
  return (
    (point.x - area.x0) * SCENE_ASPECT >= margin - eps &&
    (area.x1 - point.x) * SCENE_ASPECT >= margin - eps &&
    point.y - area.y0 >= margin - eps &&
    area.y1 - point.y >= margin - eps
  );
}

/** Index pairs of objects that overlap (centers closer than the minimum distance). */
export function overlappingPairs(points: readonly ScenePoint[]): Array<[number, number]> {
  const minDistance = MIN_DISTANCE_RADII * OBJECT_RADIUS - 1e-9;
  const pairs: Array<[number, number]> = [];
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      if (distance(points[i]!, points[j]!) < minDistance) pairs.push([i, j]);
    }
  }
  return pairs;
}

const round = (n: number): number => Math.round(n * 10_000) / 10_000;

/**
 * Places `count` objects inside `area` by rejection sampling. Returns null when
 * no spot is found, so the caller regenerates the variant.
 */
export function placeObjects(rng: Rng, count: number, area: Area): ScenePoint[] | null {
  const marginX = (MARGIN_RADII * OBJECT_RADIUS) / SCENE_ASPECT;
  const marginY = MARGIN_RADII * OBJECT_RADIUS;
  const minDistance = MIN_DISTANCE_RADII * OBJECT_RADIUS;
  const points: ScenePoint[] = [];
  for (let n = 0; n < count; n++) {
    let placed: ScenePoint | null = null;
    for (let tries = 0; tries < 200 && !placed; tries++) {
      const candidate = {
        x: round(area.x0 + marginX + rng.next() * (area.x1 - area.x0 - 2 * marginX)),
        y: round(area.y0 + marginY + rng.next() * (area.y1 - area.y0 - 2 * marginY)),
      };
      if (points.every((p) => distance(p, candidate) >= minDistance + 1e-6)) placed = candidate;
    }
    if (!placed) return null;
    points.push(placed);
  }
  return points;
}

/** All object groups of an exercise with the area each one must stay in. */
export function groupsOf(exercise: Exercise): Array<{ points: ScenePoint[]; area: Area }> {
  const p = exercise.params;
  switch (p.template) {
    case 'counting':
      return [{ points: p.objects, area: FULL_AREA }];
    case 'comparison':
      return [
        { points: p.leftObjects, area: LEFT_AREA },
        { points: p.rightObjects, area: RIGHT_AREA },
      ];
    case 'addition':
      return [
        { points: p.aObjects, area: LEFT_AREA },
        { points: p.bObjects, area: RIGHT_AREA },
      ];
  }
}
