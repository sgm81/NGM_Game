import { RULE, objectiveName, objectivesOfSubject } from '@nubo/adaptive-engine';
import type { ObjectiveId } from '@nubo/shared-types';
import { MILESTONES_RULE } from './rules';
import { MATHS_GENERAL, MATHS_GUIDES, READING_GENERAL, READING_GUIDES } from './resources';
import type { MilestoneDef, Subject } from './types';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const mathsObjectives = objectivesOfSubject('matematicas');
const readingObjectives = objectivesOfSubject('lectura');

/** One diploma per objective of a subject: the objective is consolidated. */
const objectiveMilestones = (list: readonly ObjectiveId[]): MilestoneDef[] =>
  list.map(
    (objective): MilestoneDef => ({
      id: `objetivo:${objective}`,
      kind: 'objective',
      objective,
      name: `Objetivo consolidado: ${objectiveName(objective)}`,
      rule: `${RULE.consolidateMin} o ${RULE.windowSize} aciertos al primer intento en una ronda de ${RULE.windowSize} respuestas de este objetivo.`,
    }),
  );

const mathsMilestones: MilestoneDef[] = [
  ...objectiveMilestones(mathsObjectives),
  ...MILESTONES_RULE.activityCounts.map(
    (count): MilestoneDef => ({
      id: `actividades:${count}`,
      kind: 'activities',
      count,
      name: count === 1 ? 'Primera actividad completada' : `${count} actividades completadas`,
      rule: `Completar ${plural(count, 'actividad', 'actividades')} de 10 minutos.`,
    }),
  ),
  ...MILESTONES_RULE.streakDays.map(
    (count): MilestoneDef => ({
      id: `racha:${count}`,
      kind: 'streak',
      count,
      name: `Racha de ${count} días`,
      rule: `Completar al menos una actividad ${count} días seguidos (fecha local).`,
    }),
  ),
];

/** Another subject is another entry here, with its own objectives, milestones and guides. */
export const SUBJECTS: readonly Subject[] = [
  {
    id: 'matematicas',
    name: 'Matemáticas',
    objectives: mathsObjectives,
    countsSessions: true,
    milestones: mathsMilestones,
    guides: MATHS_GUIDES,
    general: MATHS_GENERAL,
  },
  {
    id: 'lectura',
    name: 'Lectura',
    objectives: readingObjectives,
    // Sessions carry no subject yet: activities and streaks stay a maths thing (they are the same practice).
    countsSessions: false,
    milestones: objectiveMilestones(readingObjectives),
    guides: READING_GUIDES,
    general: READING_GENERAL,
  },
];

export const diplomaId = (subjectId: string, milestoneId: string) => `${subjectId}/${milestoneId}`;
