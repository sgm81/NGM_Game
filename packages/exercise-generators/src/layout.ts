import type { Exercise, ScenePoint } from '@nubo/shared-types';
import type { Rng } from './prng';

/** Scene width divided by its height. Normalized x and y both go from 0 to 1. */
export const SCENE_ASPECT = 2;
/**
 * Radius of one object in counting, addition and subtraction, relative to the scene height. The drawing fills
 * this circle (the art is 20 units across in a scene 100 units tall), so on screen an object is
 * `2 × radius × scene height` wide: 56 px or more in both supported window sizes.
 */
export const OBJECT_RADIUS = 0.1;
/**
 * Radius in comparison. Each group is a window showing half of the scene, so it is a bit smaller
 * on screen than the scene of the other templates; its radius keeps objects at 44 px or more.
 */
export const COMPARISON_OBJECT_RADIUS = 0.095;
/** Minimum distance between object centers, in radii (the drawings are 2 radii across). */
export const MIN_DISTANCE_RADII = 2.2;
/** Minimum distance from a center to the edge of its area, in radii. */
export const MARGIN_RADII = 1.25;

/** Radius of the objects of a template. */
export function radiusFor(template: 'counting' | 'comparison' | 'addition' | 'subtraction' | 'shapes' | 'series'): number {
  return template === 'comparison' ? COMPARISON_OBJECT_RADIUS : OBJECT_RADIUS;
}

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
export function insideMargins(point: ScenePoint, area: Area, radius = OBJECT_RADIUS): boolean {
  const margin = MARGIN_RADII * radius;
  const eps = 1e-9;
  return (
    (point.x - area.x0) * SCENE_ASPECT >= margin - eps &&
    (area.x1 - point.x) * SCENE_ASPECT >= margin - eps &&
    point.y - area.y0 >= margin - eps &&
    area.y1 - point.y >= margin - eps
  );
}

/** Index pairs of objects that overlap (centers closer than the minimum distance). */
export function overlappingPairs(points: readonly ScenePoint[], radius = OBJECT_RADIUS): Array<[number, number]> {
  const minDistance = MIN_DISTANCE_RADII * radius - 1e-9;
  const pairs: Array<[number, number]> = [];
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      if (distance(points[i]!, points[j]!) < minDistance) pairs.push([i, j]);
    }
  }
  return pairs;
}

const round = (n: number): number => Math.round(n * 10_000) / 10_000;

/** Tries of plain random sampling per object before the jittered grid takes over. */
const RANDOM_TRIES = 60;
/** Size of the grid cells, relative to the minimum distance, so each object has room to wander. */
const CELL_SPACING = 1.3;

function randomPlacement(rng: Rng, count: number, area: Area, radius: number): ScenePoint[] | null {
  const marginX = (MARGIN_RADII * radius) / SCENE_ASPECT;
  const marginY = MARGIN_RADII * radius;
  const minDistance = MIN_DISTANCE_RADII * radius;
  const points: ScenePoint[] = [];
  for (let n = 0; n < count; n++) {
    let placed: ScenePoint | null = null;
    for (let tries = 0; tries < RANDOM_TRIES && !placed; tries++) {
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

/**
 * Lays a grid of cells over the area, takes `count` of them at random and moves each object
 * inside its cell by the slack the cell leaves. Neighbours stay at least the minimum distance
 * apart by construction, even when random sampling cannot pack the objects.
 */
function gridPlacement(rng: Rng, count: number, area: Area, radius: number): ScenePoint[] | null {
  const minDistance = MIN_DISTANCE_RADII * radius + 1e-6;
  // Work in scene-height units, where x is stretched by the aspect.
  const margin = MARGIN_RADII * radius;
  const width = (area.x1 - area.x0) * SCENE_ASPECT - 2 * margin;
  const height = area.y1 - area.y0 - 2 * margin;
  if (width < 0 || height < 0) return null;
  // Cells tile the area extended by half the minimum distance on every side; each center lives in
  // the part of its cell that keeps half the minimum distance from the cell edges. Two centers in
  // different cells are therefore at least the minimum distance apart on one axis.
  for (const spacing of [CELL_SPACING, 1.15, 1]) {
    const cols = Math.floor((width + minDistance) / (minDistance * spacing));
    const rows = Math.floor((height + minDistance) / (minDistance * spacing));
    if (cols * rows < count) continue;
    const cellW = (width + minDistance) / cols;
    const cellH = (height + minDistance) / rows;
    const rangeX = Math.max(0, cellW - minDistance - 2e-6);
    const rangeY = Math.max(0, cellH - minDistance - 2e-6);
    const cells = rng.shuffle(Array.from({ length: cols * rows }, (_, i) => i)).slice(0, count);
    return cells.map((cell) => {
      const col = cell % cols;
      const row = Math.floor(cell / cols);
      const cx = area.x0 * SCENE_ASPECT + margin - minDistance / 2 + col * cellW + minDistance / 2 + 1e-6 + rng.next() * rangeX;
      const cy = area.y0 + margin - minDistance / 2 + row * cellH + minDistance / 2 + 1e-6 + rng.next() * rangeY;
      return { x: round(cx / SCENE_ASPECT), y: round(cy) };
    });
  }
  return null;
}

/**
 * Places `count` objects inside `area`: random sampling first, so small scenes look scattered, and
 * a jittered grid when the area is too full for that. Returns null when the area simply cannot hold
 * them, so the caller regenerates the variant.
 */
export function placeObjects(rng: Rng, count: number, area: Area, radius = OBJECT_RADIUS): ScenePoint[] | null {
  return randomPlacement(rng, count, area, radius) ?? gridPlacement(rng, count, area, radius);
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
    case 'subtraction':
      // Every object is drawn, the ones that go away included.
      return [{ points: p.objects, area: FULL_AREA }];
    case 'shapes':
    case 'series':
      // Shapes sit on their own cards: there is no scene layout to check.
      return [];
  }
}
