import { expect, test, type Page } from '@playwright/test';
import { LETTER_NAMES, WORDS, WORD_IDS, generateExercise } from '@nubo/exercise-generators';
import type { Exercise, LetterId, WordId } from '@nubo/shared-types';
import { answerGate, answers, seedMany, session } from './family-helpers';
import {
  DESKTOP,
  SECOND,
  TABLET,
  answerCorrectly,
  chooseAnswer,
  confirmAnswer,
  gotoPractice,
  installFakeVoice,
  readStore,
  resumeWithExercise,
  settleVoice,
  spoken,
  startActivity,
  wrongAnswerId,
} from './helpers';

/** A reading exercise generated for a skill and level (found by scanning positions). */
function pick(skill: 'letters' | 'sounds', level: 1 | 2, wanted: (e: Exercise) => boolean = () => true): Exercise {
  for (let i = 0; i < 4000; i++) {
    const e = generateExercise(skill, level, `reading-e2e-${skill}`, i);
    if (wanted(e)) return e;
  }
  throw new Error(`no ${skill} ${level} exercise`);
}

/** An exercise written by hand, so the screenshots show the cases that matter. */
function craftedSounds(task: 'initial' | 'syllable', word: WordId, options: string[], solution: string): Exercise {
  const base = pick('sounds', task === 'initial' ? 1 : 2);
  const prompt = task === 'initial' ? `¿Cuál empieza como ${WORDS[word].text}? Toca el dibujo.` : `¿Qué sílaba falta en ${WORDS[word].text}? Toca la sílaba.`;
  const prefix = task === 'initial' ? 'w' : 'y';
  return {
    ...base,
    id: `crafted-sounds-${task}-${word}`,
    prompt,
    params:
      task === 'initial'
        ? { template: 'sounds', task, target: word, words: options as WordId[] }
        : { template: 'sounds', task, word, first: WORDS[word].syllables[0], syllables: options },
    options: options.map((o, i) => ({ id: `${prefix}${i}`, label: task === 'initial' ? WORDS[o as WordId].text : o, kind: task === 'initial' ? ('word' as const) : ('syllable' as const) })),
    solutionOptionId: `${prefix}${options.indexOf(solution)}`,
  };
}
function craftedLetters(target: LetterId, letters: LetterId[]): Exercise {
  const base = pick('letters', letters.length === 3 ? 1 : 2);
  return {
    ...base,
    id: `crafted-letters-${target}`,
    prompt: `Busca la letra ${LETTER_NAMES[target]}. Toca la letra.`,
    params: { template: 'letters', target, letters },
    options: letters.map((l, i) => ({ id: `l${i}`, label: LETTER_NAMES[l], kind: 'letter' as const })),
    solutionOptionId: `l${letters.indexOf(target)}`,
  };
}

test.describe('reading by touch alone (RF07, RF19)', () => {
  test.use({ viewport: TABLET, hasTouch: true, isMobile: true });

  for (const [skill, level] of [['letters', 1], ['letters', 2], ['sounds', 1], ['sounds', 2]] as const) {
    test(`${skill} level ${level}: tap an option, change it, send it with «¡Listo!»`, async ({ page }) => {
      await installFakeVoice(page);
      const exercise = pick(skill, level);
      await resumeWithExercise(page, exercise);
      await expect(page.getByTestId('prompt')).toHaveText(exercise.prompt);
      await expect(page.getByTestId('prompt')).toHaveAttribute('data-template', skill);
      await expect(page.getByTestId('confirm')).toBeDisabled();

      const wrong = await wrongAnswerId(page);
      await chooseAnswer(page, wrong, true);
      await expect(page.getByTestId(`option-${wrong}`)).toHaveAttribute('data-state', 'selected');
      await chooseAnswer(page, exercise.solutionOptionId, true);
      await expect(page.getByTestId(`option-${wrong}`)).toHaveAttribute('data-state', 'idle');
      await expect(page.getByTestId(`option-${exercise.solutionOptionId}`)).toHaveAttribute('data-state', 'selected');
      expect((await readStore(page)).attempts).toHaveLength(0); // choosing is not sending
      await confirmAnswer(page, true);
      await expect(page.getByTestId('feedback')).toContainText('¡Magia!');
      await expect.poll(async () => (await readStore(page)).attempts.at(-1)).toMatchObject({ result: 'correct', answerOptionId: exercise.solutionOptionId });
      expect(((await readStore(page)).attempts[0] as unknown as { skill: string }).skill).toBe(skill);
    });
  }

  test('letters: the letter is asked by its name and tapping a letter says its name; a mistake says which letter it was', async ({ page }) => {
    await installFakeVoice(page);
    const exercise = pick('letters', 2, (e) => e.params.template === 'letters' && e.params.target === 'M');
    await resumeWithExercise(page, exercise);
    await settleVoice(page, 1500);
    expect((await spoken(page))[0]).toBe('Busca la letra eme. Toca la letra.');
    const wrong = await wrongAnswerId(page);
    await chooseAnswer(page, wrong, true);
    await settleVoice(page, 800);
    const all = await spoken(page);
    const wrongLetter = exercise.params.template === 'letters' ? exercise.params.letters[Number(wrong.slice(1))]! : 'A';
    expect(all.at(-1)).toBe(`${LETTER_NAMES[wrongLetter]}. Toca ¡Listo!`);
    await confirmAnswer(page, true);
    await expect(page.getByTestId('feedback-text')).toContainText('¡Casi! Era la eme.');
    await settleVoice(page, 1500);
    expect(await spoken(page)).toContain('¡Casi! Era la eme. ¡Vamos con otro!');
    // Nothing the voice said is an isolated sound: letter names, words and fixed sentences only.
    expect((await spoken(page)).join(' ')).not.toMatch(/\/|mmm|sss/i);
  });

  test('sounds: the model word is said whole, tapping a picture says its word and a mistake names the right one', async ({ page }) => {
    await installFakeVoice(page);
    const exercise = craftedSounds('initial', 'sol', ['luna', 'sopa', 'casa'], 'sopa');
    await resumeWithExercise(page, exercise);
    await settleVoice(page, 1500);
    expect((await spoken(page))[0]).toBe('¿Cuál empieza como sol? Toca el dibujo.');
    await chooseAnswer(page, 'w0', true);
    await settleVoice(page, 800);
    expect((await spoken(page)).at(-1)).toBe('luna. Toca ¡Listo!');
    await confirmAnswer(page, true);
    await expect(page.getByTestId('feedback-text')).toContainText('¡Casi! Era sopa.');
    await settleVoice(page, 1500);
    expect(await spoken(page)).toContain('¡Casi! Era sopa. ¡Vamos con otro!');
  });

  test('sounds: the syllable that is missing in a word, said as a syllable', async ({ page }) => {
    await installFakeVoice(page);
    const exercise = craftedSounds('syllable', 'pato', ['to', 'na', 'sa'], 'to');
    await resumeWithExercise(page, exercise);
    await settleVoice(page, 1500);
    expect((await spoken(page))[0]).toBe('¿Qué sílaba falta en pato? Toca la sílaba.');
    await expect(page.getByTestId('syllable-strip')).toHaveText('PA?');
    await chooseAnswer(page, 'y1', true);
    await settleVoice(page, 800);
    expect((await spoken(page)).at(-1)).toBe('na. Toca ¡Listo!');
    await confirmAnswer(page, true);
    await expect(page.getByTestId('feedback-text')).toContainText('¡Casi! Era to.');
  });

  test('a normal activity brings letters and sounds in the sixth and seventh turns and the panel shows them', async ({ page }) => {
    await startActivity(page);
    const skills: string[] = [];
    for (let i = 0; i < 14; i++) {
      skills.push((await page.getByTestId('prompt').getAttribute('data-template'))!);
      await answerCorrectly(page, true);
      await expect(page.getByTestId('feedback')).toBeVisible();
      await page.clock.runFor(2 * SECOND);
    }
    expect(skills.slice(5, 7)).toEqual(['letters', 'sounds']);
    expect(skills.slice(7)).toEqual(skills.slice(0, 7));
    await expect.poll(async () => (await readStore(page)).attempts.filter((a) => (a as unknown as { skill: string }).skill === 'letters').length).toBe(2);

    await page.evaluate(() => {
      window.location.hash = '#/familia/progreso';
    });
    await page.clock.runFor(500);
    await page.getByTestId('gate').waitFor();
    await answerGate(page, true);
    await expect(page.getByTestId('summary')).toContainText('de 14 objetivos consolidados');
    await expect(page.getByTestId('objective-letters-1').getByTestId('answered')).toHaveText('2');
    await expect(page.getByTestId('objective-sounds-1').getByTestId('hits')).toHaveText('2');
    await expect(page.getByTestId('objective-letters-2').getByTestId('status')).toHaveAttribute('data-status', 'unassessed');
    await expect(page.locator('table caption', { hasText: 'Letras: objetivos por nivel' })).toBeVisible();
    await expect(page.locator('table caption', { hasText: 'Sonidos: objetivos por nivel' })).toBeVisible();
  });
});

test.describe('reading in the family panel: diplomas and resources by subject (RF16, RF10)', () => {
  test.use({ timezoneId: 'Europe/Madrid', viewport: TABLET, hasTouch: true, isMobile: true });

  async function openPanel(page: Page, withReading: boolean) {
    await page.clock.install({ time: new Date('2026-03-06T11:00:00Z') });
    await gotoPractice(page);
    await seedMany(page, 'sessions', [session('s1', '2026-03-02T10:10:00.000Z', 600_000, 10)]);
    await seedMany(page, 'attempts', [
      ...answers('counting', 1, [true, true, true, true, true], 's1', '2026-03-02T10:00:00.000Z'),
      ...(withReading ? answers('letters', 1, [true, true, true, true, false], 's1', '2026-03-02T10:01:00.000Z', 6) : []),
    ]);
    await page.reload();
    await page.getByTestId('screen').waitFor();
    await page.evaluate(() => {
      window.location.hash = '#/familia/diplomas';
    });
    await page.getByTestId('gate').waitFor();
    await answerGate(page, true);
  }

  test('diplomas: Matemáticas by default, Lectura after tapping the subject, each with its own milestones', async ({ page }) => {
    await openPanel(page, true);
    await expect(page.getByTestId('diplomas-summary')).toHaveText('Matemáticas: 2 de 15 diplomas');
    await expect(page.locator('[data-testid="diploma-row"][data-milestone="objetivo:letters-1"]')).toHaveCount(0);
    await expect(page.getByTestId('subject-matematicas')).toHaveAttribute('aria-current', 'page');

    await page.getByTestId('subject-lectura').tap();
    await expect(page).toHaveURL(/#\/familia\/diplomas\/lectura$/);
    await expect(page.getByTestId('diplomas-summary')).toHaveText('Lectura: 1 de 4 diplomas');
    await expect(page.getByTestId('subject-lectura')).toHaveAttribute('aria-current', 'page');
    await expect(page.getByTestId('diploma-row')).toHaveCount(4);
    const earned = page.locator('[data-testid="diploma-row"][data-milestone="objetivo:letters-1"]');
    await expect(earned).toContainText('Objetivo consolidado: letras (nivel 1)');
    await expect(earned).toContainText('Conseguido el');
    await expect(page.locator('[data-testid="diploma-row"][data-milestone="objetivo:sounds-2"]')).toContainText('sonidos (nivel 2)');
    // Activities and streaks stay in Matemáticas.
    await expect(page.locator('[data-testid="diploma-row"][data-milestone^="actividades"]')).toHaveCount(0);

    await page.getByTestId('subject-matematicas').tap();
    await expect(page.getByTestId('diplomas-summary')).toHaveText('Matemáticas: 2 de 15 diplomas');
  });

  test('resources: the reading guides appear under Lectura and the maths guides do not', async ({ page }) => {
    await openPanel(page, false);
    await page.getByTestId('tab-recursos').tap();
    await expect(page.getByTestId('guide')).toHaveCount(10);
    await page.getByTestId('subject-lectura').tap();
    await expect(page.getByTestId('guide')).toHaveCount(4);
    for (const objective of ['letters-1', 'letters-2', 'sounds-1', 'sounds-2']) {
      const guide = page.locator(`[data-testid="guide"][data-objective="${objective}"]`);
      await guide.locator('summary').tap();
      await expect(guide).toContainText('Cómo ayudar en casa');
    }
    await expect(page.locator('[data-testid="guide"][data-objective="counting-1"]')).toHaveCount(0);
    await expect(page.getByTestId('general-guide')).toContainText('Cómo acompañar la lectura inicial');
    await page.getByTestId('subject-matematicas').tap();
    await expect(page.getByTestId('guide')).toHaveCount(10);
  });

  test('the child gallery has a section for Lectura with its earned diploma', async ({ page }) => {
    await openPanel(page, true);
    await page.evaluate(() => {
      window.location.hash = '#/diplomas';
    });
    await page.clock.runFor(500);
    await expect(page.getByTestId('gallery-lectura').locator('[data-testid="gallery-item"][data-state="earned"]')).toHaveCount(1);
    await expect(page.getByTestId('gallery-lectura').locator('[data-testid="gallery-item"]')).toHaveCount(4);
  });
});

/** Everything the child sees stays in the window, above the decorated band, without scrolling or touching the ballerina. */
async function expectFits(page: Page, size: { width: number; height: number }, where: string, options: number, feedback = false) {
  const targets = [
    page.locator('header'),
    page.getByTestId('prompt'),
    page.getByTestId('exercise-scene'),
    ...(feedback ? [page.getByTestId('feedback')] : [page.getByTestId('confirm')]),
    page.getByTestId('pause'),
    ...(await page.locator('[data-testid^="option-"], [data-testid="sound-model"]').all()),
  ];
  const ballerina = (await page.locator('[data-ballerina]').boundingBox())!;
  for (const target of targets) {
    const box = (await target.boundingBox())!;
    expect(box.x, where).toBeGreaterThanOrEqual(0);
    expect(box.y, where).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width, where).toBeLessThanOrEqual(size.width);
    expect(box.y + box.height, `${where} reaches the decorated band`).toBeLessThanOrEqual(size.height * 0.8);
    const overlaps =
      ballerina.x < box.x + box.width && ballerina.x + ballerina.width > box.x &&
      ballerina.y < box.y + box.height && ballerina.y + ballerina.height > box.y;
    expect(overlaps, `${where}: the ballerina covers ${JSON.stringify(box)}`).toBe(false);
  }
  const scroll = await page.evaluate(() => ({
    h: document.documentElement.scrollHeight - document.documentElement.clientHeight,
    w: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
  expect(scroll, `${where} scrolls`).toEqual({ h: 0, w: 0 });
  const boxes = await Promise.all((await page.locator('[data-testid^="option-"]').all()).map((f) => f.boundingBox()));
  expect(boxes, where).toHaveLength(options);
  for (const [a, f] of boxes.entries()) {
    expect(Math.min(f!.width, f!.height), `${where} option ${a}`).toBeGreaterThanOrEqual(90);
    for (const [b, g] of boxes.entries()) {
      if (b <= a) continue;
      const apart = f!.x + f!.width <= g!.x + 0.5 || g!.x + g!.width <= f!.x + 0.5 || f!.y + f!.height <= g!.y + 0.5 || g!.y + g!.height <= f!.y + 0.5;
      expect(apart, `${where}: options ${a} and ${b} touch`).toBe(true);
    }
  }
}

for (const [sizeName, size] of [['1280×800', DESKTOP], ['820×1180', TABLET]] as const) {
  for (const [label, make, options] of [
    ['letters 1', () => craftedLetters('E', ['A', 'E', 'O']), 3],
    ['letters 2', () => craftedLetters('M', ['M', 'A', 'S', 'U']), 4],
    ['sounds initial', () => craftedSounds('initial', 'sol', ['luna', 'sopa', 'casa'], 'sopa'), 3],
    ['sounds syllable', () => craftedSounds('syllable', 'pato', ['to', 'na', 'sa'], 'to'), 3],
  ] as const) {
    test(`${label}: fits, no scrolling, clear of the ballerina at ${sizeName}`, async ({ page }) => {
      await page.setViewportSize(size);
      await installFakeVoice(page);
      await resumeWithExercise(page, make());
      await page.locator('[data-testid^="option-"]').first().click(); // the tallest state: something chosen
      await expect(page.getByTestId('confirm')).toBeEnabled();
      await expectFits(page, size, `${label} ${sizeName}`, options);
      await page.getByTestId('confirm').click();
      await expect(page.getByTestId('feedback')).toBeVisible();
      await expectFits(page, size, `${label} ${sizeName} (feedback)`, options, true);
    });
  }
}

/** Screenshots to review by eye: letters, both sounds levels and the thirteen pictures. */
const SHOTS: Array<[string, () => Exercise]> = [
  ['letras-1', () => craftedLetters('E', ['A', 'E', 'O'])],
  ['letras-2', () => craftedLetters('M', ['M', 'A', 'S', 'U'])],
  ['sonido-inicial', () => craftedSounds('initial', 'sol', ['luna', 'sopa', 'casa'], 'sopa')],
  ['silabas', () => craftedSounds('syllable', 'pato', ['to', 'na', 'sa'], 'to')],
];
for (const [sizeName, size] of [['tablet-vertical', TABLET], ['escritorio', DESKTOP]] as const) {
  for (const [name, make] of SHOTS) {
    test(`visual review: reading ${name} (${sizeName})`, async ({ page }) => {
      await page.setViewportSize(size);
      await installFakeVoice(page);
      await resumeWithExercise(page, make());
      await page.evaluate(() => document.fonts.ready);
      await page.locator('[data-testid^="option-"]').nth(1).click();
      await page.screenshot({ path: `test-results/visual/${sizeName}-lectura-${name}.png`, animations: 'disabled' });
      await page.getByTestId('confirm').click();
      await expect(page.getByTestId('feedback')).toBeVisible();
      await page.screenshot({ path: `test-results/visual/${sizeName}-lectura-${name}-error.png`, animations: 'disabled' });
    });
  }
}

/** Each word is an option of a hand-made exercise; three pictures per sheet. */
const SHEETS: WordId[][] = [];
for (let i = 0; i < WORD_IDS.length; i += 3) {
  const words = WORD_IDS.slice(i, i + 3);
  SHEETS.push(words.length === 3 ? words : [...words, ...WORD_IDS.slice(0, 3 - words.length)]);
}
for (const [g, words] of SHEETS.entries()) {
  test(`visual review: the pictures of the vocabulary, sheet ${g + 1} (${words.join(', ')})`, async ({ page }) => {
    await page.setViewportSize(TABLET);
    await installFakeVoice(page);
    await resumeWithExercise(page, craftedSounds('initial', 'luna', words, words[0]!));
    await page.evaluate(() => document.fonts.ready);
    await page.getByTestId('options').screenshot({ path: `test-results/visual/lectura-dibujos-${g + 1}.png`, animations: 'disabled' });
  });
}

test('visual review: the reading diplomas in the gallery', async ({ page }) => {
  await page.setViewportSize(TABLET);
  await page.clock.install({ time: new Date('2026-03-06T11:00:00Z') });
  await gotoPractice(page);
  await seedMany(page, 'sessions', [session('s1', '2026-03-02T10:10:00.000Z', 600_000, 20)]);
  await seedMany(page, 'attempts', [
    ...answers('letters', 1, [true, true, true, true, true], 's1', '2026-03-02T10:00:00.000Z'),
    ...answers('letters', 2, [true, true, true, true, false], 's1', '2026-03-02T10:01:00.000Z', 6),
    ...answers('sounds', 1, [true, true, true, true, true], 's1', '2026-03-02T10:02:00.000Z', 11),
    ...answers('sounds', 2, [true, true, true, true, true], 's1', '2026-03-02T10:03:00.000Z', 16),
  ]);
  await page.reload();
  await page.getByTestId('screen').waitFor();
  await page.getByTestId('diplomas-link').click();
  await page.clock.runFor(500);
  await expect(page.getByTestId('gallery-lectura').locator('[data-state="earned"]')).toHaveCount(4);
  await page.getByTestId('gallery-lectura').screenshot({ path: 'test-results/visual/lectura-diplomas.png', animations: 'disabled' });
});
