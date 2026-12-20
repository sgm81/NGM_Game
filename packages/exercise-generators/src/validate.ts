import type { Exercise, ExerciseLevel } from '@nubo/shared-types';
import { groupsOf, insideMargins, overlappingPairs, radiusFor } from './layout';

/** Largest number an option or total may reach at a level. */
export function maxValue(level: ExerciseLevel): number {
  return level === 1 ? 5 : 10;
}

/** Value of the correct answer computed from the parameters alone. */
export function expectedAnswerId(exercise: Exercise): string {
  const p = exercise.params;
  switch (p.template) {
    case 'counting':
      return `n${p.count}`;
    case 'comparison':
      return p.left > p.right ? 'left' : 'right';
    case 'addition':
      return `n${p.a + p.b}`;
  }
}

/** Returns the list of problems of an exercise; empty means it is valid (D5). */
export function validateExercise(exercise: Exercise): string[] {
  const errors: string[] = [];
  const max = maxValue(exercise.level);
  const p = exercise.params;

  // Answer mode: the keypad only exists for counting and addition at level 2.
  if (exercise.answerMode === 'keypad') {
    if (p.template === 'comparison' || exercise.level !== 2) errors.push('keypad answer not allowed here');
    else if (expectedAnswerId(exercise).length - 1 > 2) errors.push('solution does not fit the keypad');
  } else if (exercise.answerMode !== 'options') {
    errors.push('missing answer mode');
  }

  // Exposure: only counting up to 5 objects can be brief; its length is bounded.
  const exposure = exercise.exposure;
  if (exposure.mode === 'visible') {
    if (exposure.durationMs !== undefined) errors.push('a visible stimulus has no duration');
  } else {
    if (exposure.durationMs === undefined || exposure.durationMs < 1000 || exposure.durationMs > 10_000) {
      errors.push('exposure duration out of range 1000..10000');
    }
    if (p.template !== 'counting' || p.count > 5) errors.push('brief exposure only for counting up to 5');
  }

  // Options: distinct, in range, a single correct one.
  const ids = exercise.options.map((o) => o.id);
  if (new Set(ids).size !== ids.length) errors.push('options are not distinct');
  const labels = exercise.options.map((o) => o.label);
  if (new Set(labels).size !== labels.length) errors.push('option labels are not distinct');
  const expected = expectedAnswerId(exercise);
  if (exercise.solutionOptionId !== expected) errors.push('solution does not match the parameters');
  if (ids.filter((id) => id === exercise.solutionOptionId).length !== 1) {
    errors.push('there is not exactly one correct option');
  }
  if (p.template === 'comparison') {
    if (ids.length !== 2 || !ids.includes('left') || !ids.includes('right')) {
      errors.push('comparison options must be left and right');
    }
    if (exercise.options.some((o) => o.kind !== 'group')) errors.push('comparison options must be groups');
  } else {
    for (const option of exercise.options) {
      const value = Number(option.label);
      if (option.kind !== 'number') errors.push(`option ${option.id} is not a number`);
      if (!Number.isInteger(value) || value < 1 || value > max) {
        errors.push(`option ${option.id} is out of range 1..${max}`);
      }
      if (option.id !== `n${value}`) errors.push(`option ${option.id} id does not match its label`);
    }
    if (exercise.options.length !== 4) errors.push('expected 4 options');
  }

  // Template rules by level.
  const inRange = (n: number): boolean => Number.isInteger(n) && n >= 1 && n <= max;
  switch (p.template) {
    case 'counting':
      if (!inRange(p.count)) errors.push('count out of range');
      if (p.objects.length !== p.count) errors.push('object count does not match count');
      break;
    case 'comparison': {
      if (!inRange(p.left) || !inRange(p.right)) errors.push('quantities out of range');
      if (p.left === p.right) errors.push('tie in comparison');
      const minDiff = exercise.level === 1 ? 2 : 1;
      if (Math.abs(p.left - p.right) < minDiff) errors.push('difference below the level minimum');
      if (p.leftObjects.length !== p.left || p.rightObjects.length !== p.right) {
        errors.push('object counts do not match quantities');
      }
      break;
    }
    case 'addition':
      if (p.a < 1 || p.b < 1) errors.push('addends must be at least 1');
      if (p.a + p.b > max) errors.push('total above the level maximum');
      if (p.aObjects.length !== p.a || p.bObjects.length !== p.b) {
        errors.push('object counts do not match addends');
      }
      break;
  }

  // Layout: no overlap, inside margins of their area.
  const groups = groupsOf(exercise);
  const radius = radiusFor(p.template);
  const all = groups.flatMap((g) => g.points);
  if (overlappingPairs(all, radius).length > 0) errors.push('objects overlap');
  for (const group of groups) {
    if (group.points.some((pt) => !insideMargins(pt, group.area, radius))) {
      errors.push('an object is outside its area or margins');
    }
  }
  return errors;
}
