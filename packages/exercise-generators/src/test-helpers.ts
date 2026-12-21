import type { Exercise, ExerciseLevel, Skill } from '@nubo/shared-types';
import { generateExercise } from './generate';

export const SKILLS: Skill[] = ['counting', 'comparison', 'addition', 'shapes', 'series', 'letters', 'sounds'];
export const LEVELS: ExerciseLevel[] = [1, 2];

/** 100 variants of one template and level, from distinct session positions. */
export function variants(skill: Skill, level: ExerciseLevel, n = 100): Exercise[] {
  return Array.from({ length: n }, (_, i) => generateExercise(skill, level, `prop-${skill}-${level}`, i));
}
