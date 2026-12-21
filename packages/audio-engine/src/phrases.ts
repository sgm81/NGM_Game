import { objectInfo, seriesWord } from '@nubo/exercise-generators';
import type { AttemptResult, Exercise } from '@nubo/shared-types';
import { segment, type Phrase, type Segment } from './catalog';

/** What is said when an exercise is presented. Says the same as `exercise.prompt` (tested). */
export function promptPhrase(exercise: Exercise): Phrase {
  const shapes = exercise.params;
  if (shapes.template === 'shapes') {
    const ask = segment('q-toca-la-figura');
    if (shapes.task === 'name') return [segment('q-donde-esta-el'), segment(`sh-${shapes.target}`, '?'), ask];
    return [segment(shapes.task === 'match' ? 'q-misma-forma' : 'q-forma-distinta'), ask];
  }
  if (shapes.template === 'letters') {
    return [segment('q-busca-la-letra'), segment(`lt-${shapes.target.toLowerCase()}`, '.'), segment('q-toca-la-letra')];
  }
  if (shapes.template === 'sounds') {
    return shapes.task === 'initial'
      ? [segment('q-cual-empieza-como'), segment(`wr-${shapes.target}`, '?'), segment('q-toca-el-dibujo')]
      : [segment('q-que-silaba-falta'), segment(`wr-${shapes.word}`, '?'), segment('q-toca-la-silaba')];
  }
  if (shapes.template === 'series') {
    return [segment(shapes.task === 'next' ? 'q-que-va-despues' : 'q-que-falta'), segment('q-toca-la-figura')];
  }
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
    case 'shapes':
    case 'series':
    case 'letters':
    case 'sounds':
      return []; // handled above
  }
}

/** Kind of the shape behind an option id (`f2`), when the exercise is about shapes. */
function shapeOf(exercise: Exercise, optionId: string): string | null {
  const p = exercise.params;
  const index = /^f(\d)$/.exec(optionId)?.[1];
  if (p.template !== 'shapes' || index === undefined) return null;
  return p.shapes[Number(index)]?.kind ?? null;
}

/** What the child chooses in a series, as a word: the figure or the colour that changes. «Era la estrella», «Era el celeste». */
function seriesWordOf(exercise: Exercise, optionId: string): { key: string; feminine: boolean } | null {
  const p = exercise.params;
  const index = /^s(\d)$/.exec(optionId)?.[1];
  const choice = p.template === 'series' && index !== undefined ? p.choices[Number(index)] : undefined;
  if (p.template !== 'series' || !choice) return null;
  const word = seriesWord(choice, p.attribute);
  return { key: `sr-${word.value}`, feminine: word.feminine };
}

/**
 * What the child chooses in the reading skills, as the catalog key of its name: a letter («eme»), a word or a
 * syllable. `feminine` is for «la» («¡Casi! Era la eme»); a word or a syllable is said bare.
 */
function readingWordOf(exercise: Exercise, optionId: string): { key: string; article: 'la' | null } | null {
  const p = exercise.params;
  const match = /^([lwy])(\d)$/.exec(optionId);
  if (!match) return null;
  const index = Number(match[2]);
  if (p.template === 'letters' && match[1] === 'l') {
    const letter = p.letters[index];
    return letter ? { key: `lt-${letter.toLowerCase()}`, article: 'la' } : null;
  }
  if (p.template === 'sounds' && match[1] === 'w') {
    const word = p.words?.[index];
    return word ? { key: `wr-${word}`, article: null } : null;
  }
  if (p.template === 'sounds' && match[1] === 'y') {
    const syllable = p.syllables?.[index];
    return syllable ? { key: `sy-${syllable}`, article: null } : null;
  }
  return null;
}

/** What is said after an answer: «¡Magia!» or «¡Casi! Era el diez. ¡Vamos con otro!» / «…grupo de la izquierda. ¡Vamos con otro!». */
export function feedbackPhrase(exercise: Exercise, result: AttemptResult): Phrase {
  if (result === 'correct') return [segment('fb-magia')];
  const solution = exercise.solutionOptionId;
  const again = segment('fb-vamos-con-otro');
  if (solution === 'left') return [segment('fb-casi-era-el'), segment('fb-grupo-izquierda', '.'), again];
  if (solution === 'right') return [segment('fb-casi-era-el'), segment('fb-grupo-derecha', '.'), again];
  const reading = readingWordOf(exercise, solution);
  if (reading) return [segment(reading.article ? 'fb-casi-era-la' : 'fb-casi-era'), segment(reading.key, '.'), again];
  const word = seriesWordOf(exercise, solution);
  if (word) return [segment(word.feminine ? 'fb-casi-era-la' : 'fb-casi-era-el'), segment(word.key, '.'), again];
  const shape = shapeOf(exercise, solution);
  if (shape) return [segment('fb-casi-era-el'), segment(`sh-${shape}`, '.'), again];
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
export function selectedPhrase(selection: string, first: boolean, exercise?: Exercise): Phrase | null {
  const hint = first ? [segment('q-toca-listo')] : [];
  const reading = exercise ? readingWordOf(exercise, selection) : null;
  if (reading) return [segment(reading.key, first ? '.' : undefined), ...hint];
  const word = exercise ? seriesWordOf(exercise, selection) : null;
  if (word) return [segment(word.key, first ? '.' : undefined), ...hint];
  const shape = exercise ? shapeOf(exercise, selection) : null;
  if (shape) return [segment(`sh-${shape}`, first ? '.' : undefined), ...hint];
  if (selection === 'left' || selection === 'right') {
    return [segment(selection === 'left' ? 'fb-grupo-izquierda' : 'fb-grupo-derecha', first ? '.' : undefined), ...hint];
  }
  const number = /^n(\d{1,2})$/.exec(selection)?.[1];
  if (number === undefined) return null;
  return [segment(`num-${Number(number)}`, first ? '.' : undefined), ...hint];
}

/** Key of the segment that holds text the adult wrote (RF14). It is not in the catalog: a recording cannot exist for it. */
export const FREE_TEXT_KEY = 'msg-libre';

/** A motivational message (RF14): the adult's text, read as written. */
export function messagePhrase(text: string): Phrase {
  return [{ key: FREE_TEXT_KEY, text }];
}

/** A challenge was reached (RF13): «¡Lo conseguiste!» and then the challenge's own message. */
export function challengeDonePhrase(message: string): Phrase {
  return [segment('ch-lo-conseguiste'), { key: FREE_TEXT_KEY, text: message }];
}

/** How much is left of a challenge: «Te faltan dos días.», «Te falta una estrella.». */
export function challengeLeftPhrase(kind: 'days' | 'stars', remaining: number): Phrase {
  if (remaining === 1) return [segment(kind === 'days' ? 'ch-te-falta-un-dia' : 'ch-te-falta-una-estrella')];
  const amount: Segment = remaining <= 99 ? segment(`num-${remaining}`) : { key: FREE_TEXT_KEY, text: String(remaining) };
  return [segment('ch-te-faltan'), amount, segment(kind === 'days' ? 'ch-dias' : 'ch-estrellas')];
}

/** What the virtual world says (RF17). Only fragments of the catalog, so a recording can replace the voice. */
export type WorldPhraseName =
  | 'welcome'
  | 'spin'
  | 'arms-up'
  | 'wave'
  | 'curtsy'
  | 'cloud'
  | 'drum'
  | 'bell'
  | 'balloons'
  | 'winding-down'
  | 'goodbye'
  | 'needs-activity'
  | 'day-closed'
  | 'rested';

export const WORLD_PHRASE_NAMES: readonly WorldPhraseName[] = [
  'welcome',
  'spin',
  'arms-up',
  'wave',
  'curtsy',
  'cloud',
  'drum',
  'bell',
  'balloons',
  'winding-down',
  'goodbye',
  'needs-activity',
  'day-closed',
  'rested',
];

export function worldPhrase(name: WorldPhraseName): Phrase {
  switch (name) {
    case 'welcome':
      return [segment('wd-este-es'), segment('wd-toca-lo-que')];
    case 'spin':
      return [segment('wd-vuelta')];
    case 'arms-up':
      return [segment('wd-brazos-arriba')];
    case 'wave':
      return [segment('wd-hola-hola')];
    case 'curtsy':
      return [segment('wd-reverencia')];
    case 'cloud':
      return [segment('wd-nubo-flota')];
    case 'drum':
      return [segment('wd-tambor')];
    case 'bell':
      return [segment('wd-campana')];
    case 'balloons':
      return [segment('wd-globos')];
    case 'winding-down':
      return [segment('wd-nubo-sueno')];
    case 'goodbye':
      return [segment('wd-que-rato'), segment('wd-hasta-pronto')];
    case 'needs-activity':
      return [segment('wd-abre-al-terminar')];
    case 'day-closed':
      return [segment('wd-hoy-descansa')];
    case 'rested':
      return [segment('wd-ya-jugaste')];
  }
}

/** A diploma was earned at the end of the activity (RF16). */
export function diplomaPhrase(): Phrase {
  return [segment('dp-diploma-nuevo')];
}
