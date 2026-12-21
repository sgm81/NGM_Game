import type { ExerciseOption, ShapeColor, ShapeKind, ShapeSize, ShapeSpec, ShapesTask } from '@nubo/shared-types';
import type { Rng } from '../prng';
import {
  MAX_RECT_ASPECT,
  MIN_RECT_ASPECT,
  MIN_TURN_DIFFERENCE,
  SHAPE_COLORS,
  SHAPE_KINDS,
  SHAPE_NAMES,
  SHAPE_SIZES,
  turnDifference,
} from '../shapes';
import type { Template } from './common';

export const SHAPES_VERSION = 1;

/** Square and rectangle are never put side by side as «the different one» (D2). */
export const isSquareRectanglePair = (a: ShapeKind, b: ShapeKind): boolean =>
  (a === 'square' && b === 'rectangle') || (a === 'rectangle' && b === 'square');

/** The only case where the sizes alone point at one shape: the others all alike and this one different. */
export function sizeBetraysOdd(sizes: readonly ShapeSize[], oddIndex: number): boolean {
  const others = sizes.filter((_, i) => i !== oddIndex);
  return others.every((s) => s === others[0]) && sizes[oddIndex] !== others[0];
}

function turn(rng: Rng, kind: ShapeKind, free: boolean): number {
  return free && kind !== 'circle' ? rng.int(0, 359) : 0;
}

function spec(rng: Rng, kind: ShapeKind, color: ShapeColor, size: ShapeSize, rotation: number): ShapeSpec {
  const shape: ShapeSpec = { kind, color, size, rotation };
  // Tenths of a unit, from 1.7 to 2.2.
  if (kind === 'rectangle') shape.aspect = rng.int(MIN_RECT_ASPECT * 10, MAX_RECT_ASPECT * 10) / 10;
  return shape;
}

const colorsFor = (rng: Rng, n: number): ShapeColor[] => rng.shuffle(SHAPE_COLORS).slice(0, n);

function optionsOf(shapes: readonly ShapeSpec[]): ExerciseOption[] {
  return shapes.map((s, i) => ({ id: `f${i}`, label: SHAPE_NAMES[s.kind], kind: 'shape' as const }));
}

/** Level 1: find the named shape among 3 or 4 different ones, all upright. */
function buildName(rng: Rng) {
  const n = rng.int(3, 4);
  const kinds = rng.shuffle(SHAPE_KINDS).slice(0, n);
  const colors = colorsFor(rng, n);
  const shapes = kinds.map((kind, i) => spec(rng, kind, colors[i]!, rng.pick(SHAPE_SIZES), 0));
  const solution = rng.int(0, n - 1);
  const target = kinds[solution]!;
  return {
    task: 'name' as const,
    shapes,
    target,
    prompt: `¿Dónde está el ${SHAPE_NAMES[target]}? Toca la figura.`,
    solution,
  };
}

/** Level 2, `match`: one option of each shape. The right one differs from the model in colour, size and turn. */
function buildMatch(rng: Rng) {
  const kinds = rng.shuffle(SHAPE_KINDS);
  const modelKind = rng.pick(SHAPE_KINDS);
  const solution = kinds.indexOf(modelKind);
  const [modelColor, solutionColor, ...otherColors] = colorsFor(rng, 5) as [ShapeColor, ShapeColor, ShapeColor, ShapeColor, ShapeColor];
  const modelSize = rng.pick(SHAPE_SIZES);
  const model = spec(rng, modelKind, modelColor, modelSize, turn(rng, modelKind, true));
  // Two traps: one distractor wears the model's colour and another (or the same) its size.
  const others = kinds.map((_, i) => i).filter((i) => i !== solution);
  const colorTrap = rng.pick(others);
  const sizeTrap = rng.pick(others);
  let spare = 0;
  const shapes = kinds.map((kind, i): ShapeSpec => {
    if (i === solution) {
      const size = rng.pick(SHAPE_SIZES.filter((s) => s !== modelSize));
      let rotation = turn(rng, kind, true);
      for (let tries = 0; tries < 50 && turnDifference(kind, rotation, model.rotation) < MIN_TURN_DIFFERENCE && kind !== 'circle'; tries++) {
        rotation = turn(rng, kind, true);
      }
      return spec(rng, kind, solutionColor, size, rotation);
    }
    const color = i === colorTrap ? modelColor : otherColors[spare++]!;
    const size = i === sizeTrap ? modelSize : rng.pick(SHAPE_SIZES);
    return spec(rng, kind, color, size, turn(rng, kind, true));
  });
  return { task: 'match' as const, shapes, model, prompt: '¿Cuál tiene la misma forma que el modelo? Toca la figura.', solution };
}

/** Level 2, `odd`: three shapes of one kind and one of another (never square with rectangle). */
function buildOdd(rng: Rng) {
  const common = rng.pick(SHAPE_KINDS);
  const odd = rng.pick(SHAPE_KINDS.filter((k) => k !== common && !isSquareRectanglePair(k, common)));
  const solution = rng.int(0, 3);
  const colors = colorsFor(rng, 4);
  let sizes: ShapeSize[] = [];
  do {
    sizes = [0, 1, 2, 3].map(() => rng.pick(SHAPE_SIZES));
  } while (sizeBetraysOdd(sizes, solution));
  const shapes = [0, 1, 2, 3].map((i) => {
    const kind = i === solution ? odd : common;
    return spec(rng, kind, colors[i]!, sizes[i]!, turn(rng, kind, true));
  });
  return { task: 'odd' as const, shapes, prompt: '¿Cuál tiene una forma distinta? Toca la figura.', solution };
}

export const shapesTemplate: Template = {
  skill: 'shapes',
  version: SHAPES_VERSION,
  build({ id, seed, level }, rng) {
    const built: ReturnType<typeof buildName> | ReturnType<typeof buildMatch> | ReturnType<typeof buildOdd> =
      level === 1 ? buildName(rng) : rng.next() < 0.5 ? buildMatch(rng) : buildOdd(rng);
    const params: Extract<import('@nubo/shared-types').ExerciseParams, { template: 'shapes' }> = {
      template: 'shapes',
      task: built.task as ShapesTask,
      shapes: built.shapes,
      ...('target' in built ? { target: built.target } : {}),
      ...('model' in built ? { model: built.model } : {}),
    };
    return {
      id,
      template: 'shapes',
      version: SHAPES_VERSION,
      seed,
      prompt: built.prompt,
      skill: 'shapes',
      level,
      // The shapes hang in the circus tent, not in one of the object themes.
      theme: 'ballet-stage',
      objectKind: 'shape',
      params,
      exposure: { mode: 'visible' },
      answerMode: 'options',
      options: optionsOf(built.shapes),
      solutionOptionId: `f${built.solution}`,
    };
  },
};
