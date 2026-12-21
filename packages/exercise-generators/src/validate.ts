import type { Exercise, ExerciseLevel } from '@nubo/shared-types';
import { MAX_RECT_ASPECT, MIN_RECT_ASPECT, MIN_TURN_DIFFERENCE, SHAPE_COLORS, SHAPE_KINDS, SHAPE_NAMES, SHAPE_SIZES, sameDrawing, turnDifference } from './shapes';
import { isSquareRectanglePair, sizeBetraysOdd } from './templates/shapes';
import { MAX_SEQUENCE, MIN_SEQUENCE, SERIES_COLOR_NAMES, SERIES_KINDS, isUnambiguous, letters, seriesItemLabel, valueOf } from './series';
import { SERIES_PROMPTS } from './templates/series';
import { LETTERS, LETTER_NAMES, VOWELS, WORDS, areConfusable, initialLetter, partnersOf, TWO_SYLLABLE_WORDS, wordOfSyllables } from './reading';
import { lettersPrompt } from './templates/letters';
import { initialPrompt, syllablePrompt } from './templates/sounds';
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
    case 'letters':
      return `l${p.letters.indexOf(p.target)}`;
    case 'sounds':
      return p.task === 'initial'
        ? `w${(p.words ?? []).findIndex((w) => w !== p.target && WORDS[w].start === WORDS[p.target!].start)}`
        : `y${(p.syllables ?? []).indexOf(WORDS[p.word!].syllables[1]!)}`;
    case 'series':
      return `s${p.choices.findIndex((c) => valueOf(c, p.attribute) === valueOf(p.sequence[p.gap]!, p.attribute))}`;
    case 'shapes': {
      const kinds = p.shapes.map((s) => s.kind);
      const wanted =
        p.task === 'name'
          ? p.target
          : p.task === 'match'
            ? p.model?.kind
            : kinds.find((k) => kinds.filter((x) => x === k).length === 1);
      const index = kinds.indexOf(wanted!);
      return index < 0 ? '' : `f${index}`;
    }
  }
}

/** Problems of the shapes template (D2, D3). Always checked together with the generic option rules. */
function validateShapes(exercise: Exercise): string[] {
  const p = exercise.params;
  if (p.template !== 'shapes') return [];
  const errors: string[] = [];
  const level = exercise.level;
  const expectedTask = level === 1 ? ['name'] : ['match', 'odd'];
  if (!expectedTask.includes(p.task)) errors.push(`task ${p.task} not allowed at level ${level}`);
  if (p.task === 'name' ? p.shapes.length < 3 || p.shapes.length > 4 : p.shapes.length !== 4) {
    errors.push('wrong number of shapes');
  }
  for (const s of p.shapes.concat(p.model ? [p.model] : [])) {
    if (!SHAPE_KINDS.includes(s.kind)) errors.push('unknown shape');
    if (!SHAPE_COLORS.includes(s.color)) errors.push('unknown colour');
    if (!SHAPE_SIZES.includes(s.size)) errors.push('unknown size');
    if (!Number.isInteger(s.rotation) || s.rotation < 0 || s.rotation > 359) errors.push('turn out of range');
    if (level === 1 && s.rotation !== 0) errors.push('level 1 shapes are upright');
    if (s.kind === 'circle' && s.rotation !== 0) errors.push('a circle has no turn');
    if (s.kind === 'rectangle') {
      if (s.aspect === undefined || s.aspect < MIN_RECT_ASPECT - 1e-9 || s.aspect > MAX_RECT_ASPECT + 1e-9) {
        errors.push(`rectangle proportion out of ${MIN_RECT_ASPECT}..${MAX_RECT_ASPECT}`);
      }
    } else if (s.aspect !== undefined) errors.push('only rectangles have a proportion');
  }
  // Options are the shapes themselves, in order, named by their kind.
  exercise.options.forEach((o, i) => {
    const s = p.shapes[i];
    if (!s || o.id !== `f${i}` || o.kind !== 'shape' || o.label !== SHAPE_NAMES[s.kind]) errors.push(`option ${i} does not match its shape`);
  });
  if (exercise.options.length !== p.shapes.length) errors.push('options do not match the shapes');
  // No two options are drawn alike, and colour alone never tells them apart from the others by chance.
  for (let i = 0; i < p.shapes.length; i++) {
    for (let j = i + 1; j < p.shapes.length; j++) {
      if (sameDrawing(p.shapes[i]!, p.shapes[j]!)) errors.push('two shapes are drawn the same');
      if (p.shapes[i]!.color === p.shapes[j]!.color) errors.push('two shapes share a colour');
    }
  }
  const kinds = p.shapes.map((s) => s.kind);
  const solutionIndex = Number(exercise.solutionOptionId.slice(1));
  const solution = p.shapes[solutionIndex];
  if (p.task === 'name') {
    if (!p.target || kinds.filter((k) => k === p.target).length !== 1) errors.push('the target must appear once');
    if (new Set(kinds).size !== kinds.length) errors.push('shapes of one kind repeat');
    if (exercise.prompt !== `¿Dónde está el ${p.target ? SHAPE_NAMES[p.target] : ''}? Toca la figura.`) errors.push('prompt does not match the target');
  } else if (p.task === 'match') {
    if (!p.model || !solution) errors.push('missing model');
    else {
      if (new Set(kinds).size !== 4) errors.push('match options must be one of each shape');
      if (solution.color === p.model.color) errors.push('the right shape wears the model colour');
      if (solution.size === p.model.size) errors.push('the right shape has the model size');
      if (solution.kind !== 'circle' && turnDifference(solution.kind, solution.rotation, p.model.rotation) < MIN_TURN_DIFFERENCE) {
        errors.push('the right shape is turned like the model');
      }
      if (!p.shapes.some((s, i) => i !== solutionIndex && s.color === p.model!.color)) errors.push('no distractor wears the model colour');
      if (!p.shapes.some((s, i) => i !== solutionIndex && s.size === p.model!.size)) errors.push('no distractor has the model size');
    }
  } else {
    const counts = SHAPE_KINDS.map((k) => kinds.filter((x) => x === k).length).filter(Boolean).sort();
    if (counts.length !== 2 || counts[0] !== 1 || counts[1] !== 3) errors.push('odd needs three alike and one different');
    else if (solution) {
      const common = kinds.find((k) => k !== solution.kind)!;
      if (isSquareRectanglePair(common, solution.kind)) errors.push('square with rectangle is ambiguous');
      if (sizeBetraysOdd(p.shapes.map((s) => s.size), solutionIndex)) errors.push('size points at the different shape');
    }
  }
  return errors;
}

/** Problems of the series template (D2, D3). Always checked together with the generic option rules. */
function validateSeries(exercise: Exercise): string[] {
  const p = exercise.params;
  if (p.template !== 'series') return [];
  const errors: string[] = [];
  const level = exercise.level;
  const allowed = level === 1 ? ['AB'] : ['ABB', 'ABC', 'AAB'];
  if (!allowed.includes(p.pattern)) errors.push(`pattern ${p.pattern} not allowed at level ${level}`);
  if (!(level === 1 ? ['next'] : ['next', 'missing']).includes(p.task)) errors.push(`task ${p.task} not allowed at level ${level}`);
  const length = p.sequence.length;
  if (length < MIN_SEQUENCE || length > MAX_SEQUENCE) errors.push(`series of ${length} figures, expected ${MIN_SEQUENCE}..${MAX_SEQUENCE}`);
  if (level === 2 && length !== MAX_SEQUENCE) errors.push('level 2 series need room for two units and a gap');
  if (!Number.isInteger(p.gap) || p.gap < 0 || p.gap >= length) {
    errors.push('gap out of the series');
    return errors;
  }
  if (p.task === 'next' ? p.gap !== length - 1 : p.gap < p.pattern.length || p.gap > length - 2) errors.push('gap in the wrong place for the task');
  if (exercise.prompt !== SERIES_PROMPTS[p.task]) errors.push('prompt does not match the task');

  // One property changes; the other is the same in every figure (and in every option).
  const figures = p.sequence.concat(p.choices);
  for (const f of figures) {
    if (!SERIES_KINDS.includes(f.kind)) errors.push('unknown figure');
    if (!(f.color in SERIES_COLOR_NAMES)) errors.push('unknown colour');
  }
  const fixed = (f: (typeof figures)[number]) => (p.attribute === 'shape' ? f.color : f.kind);
  if (new Set(figures.map(fixed)).size !== 1) errors.push('the series changes more than one property');

  // The series is the pattern, with distinct values for distinct letters.
  const values = p.sequence.map((f) => valueOf(f, p.attribute));
  const unit = p.pattern.length;
  const expectedLetters = Array.from({ length }, (_, i) => p.pattern[i % unit]).join('');
  if (letters(values) !== expectedLetters) errors.push('the series does not follow its pattern');
  if (new Set(values).size !== new Set(p.pattern).size) errors.push('two letters of the pattern share a value');

  // Options: 3 distinct values of the property, one of them right.
  if (p.choices.length !== 3) errors.push('expected 3 options');
  const choiceValues = p.choices.map((c) => valueOf(c, p.attribute));
  if (new Set(choiceValues).size !== choiceValues.length) errors.push('options are not distinct figures');
  exercise.options.forEach((o, i) => {
    const c = p.choices[i];
    if (!c || o.id !== `s${i}` || o.kind !== 'item' || o.label !== seriesItemLabel(c, p.attribute)) errors.push(`option ${i} does not match its figure`);
  });
  if (exercise.options.length !== p.choices.length) errors.push('options do not match the figures');
  const right = valueOf(p.sequence[p.gap]!, p.attribute);
  if (choiceValues.filter((v) => v === right).length !== 1) errors.push('exactly one option must fill the gap');

  // No other reading of the series gives another figure for the gap.
  if (!isUnambiguous(values, p.gap, right)) errors.push('the pattern can be read in another way');
  return errors;
}

/** Problems of the letters template (D5). Always checked together with the generic option rules. */
function validateLetters(exercise: Exercise): string[] {
  const p = exercise.params;
  if (p.template !== 'letters') return [];
  const errors: string[] = [];
  const count = exercise.level === 1 ? 3 : 4;
  if (p.letters.length !== count) errors.push(`expected ${count} letters at level ${exercise.level}`);
  if (new Set(p.letters).size !== p.letters.length) errors.push('letters are not distinct');
  if (p.letters.some((l) => !LETTERS.includes(l))) errors.push('unknown letter');
  if (exercise.level === 1 && p.letters.some((l) => !VOWELS.includes(l))) errors.push('level 1 uses vowels only');
  if (exercise.level === 2 && !p.letters.some((l) => !VOWELS.includes(l))) errors.push('level 2 needs a consonant among the options');
  if (!p.letters.includes(p.target)) errors.push('the target is not among the letters');
  for (let i = 0; i < p.letters.length; i++)
    for (let j = i + 1; j < p.letters.length; j++) if (areConfusable(p.letters[i]!, p.letters[j]!)) errors.push(`letters ${p.letters[i]} and ${p.letters[j]} look alike`);
  if (exercise.prompt !== lettersPrompt(p.target)) errors.push('prompt does not match the letter');
  if (exercise.options.length !== p.letters.length) errors.push('options do not match the letters');
  exercise.options.forEach((o, i) => {
    const l = p.letters[i];
    if (!l || o.id !== `l${i}` || o.kind !== 'letter' || o.label !== LETTER_NAMES[l]) errors.push(`option ${i} does not match its letter`);
  });
  return errors;
}

/** Problems of the sounds template (D5). Always checked together with the generic option rules. */
function validateSounds(exercise: Exercise): string[] {
  const p = exercise.params;
  if (p.template !== 'sounds') return [];
  const errors: string[] = [];
  if (p.task !== (exercise.level === 1 ? 'initial' : 'syllable')) errors.push(`task ${p.task} not allowed at level ${exercise.level}`);
  if (p.task === 'initial') {
    const { target, words } = p;
    if (!target || !words || words.length !== 3) {
      errors.push('expected a model and 3 pictures');
      return errors;
    }
    if (words.some((w) => !(w in WORDS))) errors.push('unknown word');
    if (new Set(words).size !== 3) errors.push('pictures are not distinct');
    if (words.includes(target)) errors.push('the model is among the pictures');
    if (partnersOf(target).length === 0) errors.push('the model has no partner');
    const same = words.filter((w) => WORDS[w].start === WORDS[target].start);
    if (same.length !== 1) errors.push('exactly one picture must start like the model');
    // The pictures start with different letters, and none but the right one with the model's.
    const initials = words.map(initialLetter);
    if (new Set(initials).size !== initials.length) errors.push('two pictures start with the same letter');
    if (words.some((w) => !same.includes(w) && initialLetter(w) === initialLetter(target))) errors.push('a wrong picture starts with the model letter');
    if (exercise.prompt !== initialPrompt(target)) errors.push('prompt does not match the model');
    if (exercise.options.length !== 3) errors.push('expected 3 options');
    exercise.options.forEach((o, i) => {
      const w = words[i];
      if (!w || o.id !== `w${i}` || o.kind !== 'word' || o.label !== WORDS[w].text) errors.push(`option ${i} does not match its picture`);
    });
  } else {
    const { word, syllables } = p;
    if (!word || !syllables || syllables.length !== 3) {
      errors.push('expected a word and 3 syllables');
      return errors;
    }
    if (!TWO_SYLLABLE_WORDS.includes(word)) errors.push('the word must have two syllables');
    else {
      const [first, second] = WORDS[word].syllables as [string, string];
      if (p.first !== first) errors.push('the first syllable shown is not the one of the word');
      if (new Set(syllables).size !== 3) errors.push('syllables are not distinct');
      if (!syllables.includes(second)) errors.push('the missing syllable is not among the options');
      if (new Set(syllables.map((s) => s[0])).size !== 3) errors.push('two syllables start with the same letter');
      // Only the right syllable makes a word of the vocabulary with the first one.
      const makingWords = syllables.filter((s) => wordOfSyllables(first, s) !== null);
      if (makingWords.length !== 1) errors.push('a wrong syllable makes another word');
      if (exercise.prompt !== syllablePrompt(word)) errors.push('prompt does not match the word');
    }
    if (exercise.options.length !== 3) errors.push('expected 3 options');
    exercise.options.forEach((o, i) => {
      const s = syllables[i];
      if (!s || o.id !== `y${i}` || o.kind !== 'syllable' || o.label !== s) errors.push(`option ${i} does not match its syllable`);
    });
  }
  return errors;
}

/** Returns the list of problems of an exercise; empty means it is valid (D5). */
export function validateExercise(exercise: Exercise): string[] {
  const errors: string[] = [];
  const max = maxValue(exercise.level);
  const p = exercise.params;

  // Answer mode: the keypad only exists for counting and addition at level 2.
  if (exercise.answerMode === 'keypad') {
    if (p.template === 'comparison' || p.template === 'shapes' || p.template === 'series' || p.template === 'letters' || p.template === 'sounds' || exercise.level !== 2) errors.push('keypad answer not allowed here');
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
  // Several shapes may share a kind (three circles): their options are told apart by the shapes themselves.
  if (p.template !== 'shapes' && new Set(labels).size !== labels.length) errors.push('option labels are not distinct');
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
  } else if (p.template === 'shapes') {
    errors.push(...validateShapes(exercise));
  } else if (p.template === 'series') {
    errors.push(...validateSeries(exercise));
  } else if (p.template === 'letters') {
    errors.push(...validateLetters(exercise));
  } else if (p.template === 'sounds') {
    errors.push(...validateSounds(exercise));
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
    case 'shapes':
    case 'series':
    case 'letters':
    case 'sounds':
      break;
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
