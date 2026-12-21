import type { ExerciseLevel, ObjectiveId, Skill } from '@nubo/shared-types';

/** Every skill, in the order its turns come in an activity (the rotation is by position). */
export const SKILLS: readonly Skill[] = ['counting', 'comparison', 'addition', 'shapes', 'series', 'letters', 'sounds'];
/** The skills of the initial assessment (RF04): shapes start at level 1 and are left to the practice. */
export const ASSESSMENT_SKILLS: readonly Skill[] = ['counting', 'comparison', 'addition'];
export const MAX_LEVEL: ExerciseLevel = 2;

/** Every objective, in display order: contar 1, contar 2, comparar 1, … (RF06). */
export const objectives: readonly ObjectiveId[] = [
  'counting-1',
  'counting-2',
  'comparison-1',
  'comparison-2',
  'addition-1',
  'addition-2',
  'shapes-1',
  'shapes-2',
  'series-1',
  'series-2',
  'letters-1',
  'letters-2',
  'sounds-1',
  'sounds-2',
];

const PREREQUISITES: Record<ObjectiveId, ObjectiveId | null> = {
  'counting-1': null,
  'counting-2': 'counting-1',
  'comparison-1': 'counting-1',
  'comparison-2': 'comparison-1',
  'addition-1': 'counting-1',
  'addition-2': 'addition-1',
  // Recognising shapes does not need counting.
  'shapes-1': null,
  'shapes-2': 'shapes-1',
  // Continuing a pattern does not need counting either.
  'series-1': null,
  'series-2': 'series-1',
  // Reading does not need counting: letters and sounds are their own ladder.
  'letters-1': null,
  'letters-2': 'letters-1',
  'sounds-1': null,
  'sounds-2': 'sounds-1',
};

export function objectiveId(skill: Skill, level: ExerciseLevel): ObjectiveId {
  return `${skill}-${level}`;
}

export function parseObjective(id: ObjectiveId): { skill: Skill; level: ExerciseLevel } {
  const [skill, level] = id.split('-') as [Skill, string];
  return { skill, level: Number(level) as ExerciseLevel };
}

export function prerequisiteOf(objective: ObjectiveId): ObjectiveId | null {
  return PREREQUISITES[objective];
}

/** The next level of the same skill, or null when it is the last. */
export function nextLevelOf(objective: ObjectiveId): ObjectiveId | null {
  const { skill, level } = parseObjective(objective);
  return level < MAX_LEVEL ? objectiveId(skill, (level + 1) as ExerciseLevel) : null;
}

/** Name of a skill in Spanish, for the reasons of the decisions. */
export const SKILL_NAMES: Record<Skill, string> = {
  counting: 'contar',
  comparison: 'comparar',
  addition: 'sumar',
  shapes: 'formas',
  series: 'series',
  letters: 'letras',
  sounds: 'sonidos',
};

/** The subject each skill belongs to. A subject is a milestones-engine entry with the objectives of its skills (RF16). */
export type SubjectId = 'matematicas' | 'lectura';
export const SKILL_SUBJECT: Record<Skill, SubjectId> = {
  counting: 'matematicas',
  comparison: 'matematicas',
  addition: 'matematicas',
  shapes: 'matematicas',
  series: 'matematicas',
  letters: 'lectura',
  sounds: 'lectura',
};

/** Objectives of the skills of a subject, in display order. */
export function objectivesOfSubject(subject: SubjectId): ObjectiveId[] {
  return objectives.filter((o) => SKILL_SUBJECT[parseObjective(o).skill] === subject);
}

export function objectiveName(objective: ObjectiveId): string {
  const { skill, level } = parseObjective(objective);
  return `${SKILL_NAMES[skill]} (nivel ${level})`;
}
