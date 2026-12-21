import { SKILLS, objectiveName, parseObjective, progressOf, type Progress } from '@nubo/adaptive-engine';
import type { AdaptiveState, Decision, ObjectiveStatus, Skill } from '@nubo/shared-types';
import type { ObjectiveProgress } from '@nubo/adaptive-engine';

export interface StatusLabel {
  text: string;
  /** Visible symbol; each status has its own shape, so it never depends on colour. */
  icon: string;
  /** One line that says what the status means. */
  hint: string;
}

export const STATUS_LABELS: Record<ObjectiveStatus, StatusLabel> = {
  unassessed: { text: 'Sin evaluar', icon: '◌', hint: 'Todavía no hay una ronda de 5 respuestas completa.' },
  practicing: { text: 'En práctica', icon: '◐', hint: 'La última ronda salió con 2 o 3 aciertos.' },
  low: { text: 'Rendimiento bajo', icon: '▼', hint: 'La última ronda salió con 0 o 1 aciertos.' },
  consolidated: { text: 'Consolidado', icon: '★', hint: 'Alguna ronda salió con 4 o 5 aciertos.' },
};

export const SKILL_TITLES: Record<Skill, string> = {
  counting: 'Contar',
  comparison: 'Comparar',
  addition: 'Sumar',
  shapes: 'Formas',
  series: 'Series',
  letters: 'Letras',
  sounds: 'Sonidos',
};

export interface SkillGroup {
  skill: Skill;
  title: string;
  objectives: Array<ObjectiveProgress & { name: string }>;
}

export interface ProgressView {
  consolidated: number;
  total: number;
  percent: number;
  groups: SkillGroup[];
  /** Diagnostic placements, one per skill that has answers. */
  placements: Decision[];
}

/** The panel's view of the adaptive state: objectives grouped by skill, in level order, and the placements. */
export function progressView(state: AdaptiveState): ProgressView {
  const progress: Progress = progressOf(state);
  return {
    consolidated: progress.consolidated,
    total: progress.total,
    percent: progress.percent,
    groups: SKILLS.map((skill) => ({
      skill,
      title: SKILL_TITLES[skill],
      objectives: progress.objectives
        .filter((o) => parseObjective(o.objective).skill === skill)
        .map((o) => ({ ...o, name: objectiveName(o.objective) })),
    })),
    placements: state.decisions.filter((d) => d.outcome === 'place'),
  };
}

