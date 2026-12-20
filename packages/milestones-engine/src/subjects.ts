import { RULE, objectiveName, objectives } from '@nubo/adaptive-engine';
import { MILESTONES_RULE } from './rules';
import { MATHS_GENERAL, MATHS_GUIDES } from './resources';
import type { MilestoneDef, Subject } from './types';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const mathsMilestones: MilestoneDef[] = [
  ...objectives.map(
    (objective): MilestoneDef => ({
      id: `objetivo:${objective}`,
      kind: 'objective',
      objective,
      name: `Objetivo consolidado: ${objectiveName(objective)}`,
      rule: `${RULE.consolidateMin} o ${RULE.windowSize} aciertos al primer intento en una ronda de ${RULE.windowSize} respuestas de este objetivo.`,
    }),
  ),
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

/** Only maths exists today. Another subject is another entry here, with its own objectives, milestones and guides. */
export const SUBJECTS: readonly Subject[] = [
  {
    id: 'matematicas',
    name: 'Matemáticas',
    objectives,
    countsSessions: true,
    milestones: mathsMilestones,
    guides: MATHS_GUIDES,
    general: MATHS_GENERAL,
  },
];

export const diplomaId = (subjectId: string, milestoneId: string) => `${subjectId}/${milestoneId}`;
