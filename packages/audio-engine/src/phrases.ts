import { objectInfo } from '@nubo/exercise-generators';
import type { AttemptResult, Exercise } from '@nubo/shared-types';
import { segment, type Phrase } from './catalog';

/** What is said when an exercise is presented. Says the same as `exercise.prompt` (tested). */
export function promptPhrase(exercise: Exercise): Phrase {
  const info = objectInfo(exercise.theme, exercise.objectKind);
  const objectKey = `obj-${exercise.objectKind}`;
  const how = segment(info.gender === 'f' ? 'q-cuantas-f' : 'q-cuantos-m');
  switch (exercise.params.template) {
    case 'counting':
      // «Mira y cuenta» (RF21): look first, ask afterwards, in the past.
      if (exercise.exposure.mode !== 'visible') {
        return [
          segment(info.gender === 'f' ? 'q-mira-las' : 'q-mira-los'),
          segment(objectKey, '.'),
          segment(info.gender === 'f' ? 'q-cuantas-habia-f' : 'q-cuantos-habia-m'),
        ];
      }
      return [how, segment(objectKey), segment('q-hay')];
    case 'comparison':
      return [segment('q-donde-hay-mas'), segment(objectKey, '?'), segment('q-toca-el-grupo')];
    case 'addition':
      return [
        segment(info.gender === 'f' ? 'q-juntamos-las' : 'q-juntamos-los'),
        segment(objectKey, '.'),
        how,
        segment('q-hay-en-total'),
      ];
  }
}

/** What is said after an answer: «¡Magia!» or «¡Casi! Era el diez. ¡Vamos con otro!» / «…grupo de la izquierda. ¡Vamos con otro!». */
export function feedbackPhrase(exercise: Exercise, result: AttemptResult): Phrase {
  if (result === 'correct') return [segment('fb-magia')];
  const solution = exercise.solutionOptionId;
  const again = segment('fb-vamos-con-otro');
  if (solution === 'left') return [segment('fb-casi-era-el'), segment('fb-grupo-izquierda', '.'), again];
  if (solution === 'right') return [segment('fb-casi-era-el'), segment('fb-grupo-derecha', '.'), again];
  const number = /^n(\d+)$/.exec(solution)?.[1];
  if (!number) throw new Error(`Unexpected solution option ${solution}`);
  return [segment('fb-casi-era-el'), segment(`num-${Number(number)}`, '.'), again];
}

/** Initial assessment (RF04). After every answer, right or wrong: «¡Gracias! ¡Vamos con otro!». No solution is said. */
export function acknowledgePhrase(): Phrase {
  return [segment('fb-gracias'), segment('fb-vamos-con-otro')];
}

/** Welcome of the initial assessment. */
export function assessmentIntroPhrase(): Phrase {
  return [segment('dx-vamos-a-conocernos'), segment('dx-te-ensenare'), segment('dx-me-dices')];
}

/** End of the initial assessment. */
export function assessmentDonePhrase(): Phrase {
  return [segment('dx-ya-nos-conocemos'), segment('dx-a-jugar')];
}

/**
 * What is said when the child chooses something: the number (or the group) and, the first time in an
 * exercise, «Toca ¡Listo!». `null` when the selection says nothing (nothing typed).
 */
export function selectedPhrase(selection: string, first: boolean): Phrase | null {
  const hint = first ? [segment('q-toca-listo')] : [];
  if (selection === 'left' || selection === 'right') {
    return [segment(selection === 'left' ? 'fb-grupo-izquierda' : 'fb-grupo-derecha', first ? '.' : undefined), ...hint];
  }
  const number = /^n(\d{1,2})$/.exec(selection)?.[1];
  if (number === undefined) return null;
  return [segment(`num-${Number(number)}`, first ? '.' : undefined), ...hint];
}

/** A diploma was earned at the end of the activity (RF16). */
export function diplomaPhrase(): Phrase {
  return [segment('dp-diploma-nuevo')];
}
