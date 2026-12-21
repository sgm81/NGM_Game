import { expect, test, type Page } from '@playwright/test';
import { generateExercise } from '@nubo/exercise-generators';
import type { Exercise } from '@nubo/shared-types';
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

type SubParams = Extract<Exercise['params'], { template: 'subtraction' }>;

/** A subtraction exercise of a level, answer mode and shape (found by scanning positions). */
function pick(level: 1 | 2, mode: 'options' | 'keypad', wanted: (p: SubParams) => boolean = () => true, theme?: string): Exercise {
  for (let i = 0; i < 6000; i++) {
    const e = generateExercise('subtraction', level, 'subtraction-e2e', i);
    if (e.params.template === 'subtraction' && e.answerMode === mode && wanted(e.params) && (!theme || e.theme === theme)) return e;
  }
  throw new Error('no subtraction exercise');
}

test.describe('subtraction by touch alone (RF07, RF19)', () => {
  test.use({ viewport: TABLET, hasTouch: true, isMobile: true });

  test('level 1: the removed objects are crossed out, tap an option, change it, send it with «¡Listo!»', async ({ page }) => {
    await installFakeVoice(page);
    const exercise = pick(1, 'options', (p) => p.a === 5 && p.b === 2);
    await resumeWithExercise(page, exercise);
    await expect(page.getByTestId('prompt')).toHaveText(exercise.prompt);
    await expect(page.getByTestId('prompt')).toHaveAttribute('data-template', 'subtraction');
    await expect(page.locator('[data-object]')).toHaveCount(5);
    await expect(page.locator('[data-removed="crossed"]')).toHaveCount(2);
    await expect(page.locator('[data-cross]')).toHaveCount(2);
    await expect(page.getByTestId('confirm')).toBeDisabled();

    const wrong = await wrongAnswerId(page);
    await chooseAnswer(page, wrong, true);
    await expect(page.getByTestId(`option-${wrong}`)).toHaveAttribute('data-state', 'selected');
    await chooseAnswer(page, exercise.solutionOptionId, true);
    await expect(page.getByTestId(`option-${exercise.solutionOptionId}`)).toHaveAttribute('data-state', 'selected');
    expect((await readStore(page)).attempts).toHaveLength(0); // choosing is not sending
    await confirmAnswer(page, true);
    await expect(page.getByTestId('feedback')).toContainText('¡Magia!');
    await expect.poll(async () => (await readStore(page)).attempts.at(-1)).toMatchObject({ result: 'correct', answerOptionId: 'n3' });
    expect(((await readStore(page)).attempts[0] as unknown as { skill: string }).skill).toBe('subtraction');
  });

  test('level 2 on the keypad: the removed objects are only faded and the typed number is sent', async ({ page }) => {
    await installFakeVoice(page);
    const exercise = pick(2, 'keypad', (p) => p.a === 9 && p.b === 4);
    await resumeWithExercise(page, exercise);
    await expect(page.locator('[data-removed="faded"]')).toHaveCount(4);
    await expect(page.locator('[data-cross]')).toHaveCount(0);
    await expect(page.locator('[data-testid^="option-"]')).toHaveCount(0);
    await page.getByTestId('key-5').tap();
    await expect(page.getByTestId('keypad-display')).toHaveText('5');
    await confirmAnswer(page, true);
    await expect(page.getByTestId('feedback')).toContainText('¡Magia!');
    expect((await readStore(page)).attempts[0]).toMatchObject({ answerOptionId: 'n5', result: 'correct' });
  });

  test('the question is spoken, tapping an option says its number and a wrong answer says the result', async ({ page }) => {
    await installFakeVoice(page);
    const exercise = pick(1, 'options', (p) => p.a === 4 && p.b === 1, 'ballet-stage');
    await resumeWithExercise(page, exercise);
    await settleVoice(page, 1500);
    expect((await spoken(page))[0]).toBe(exercise.prompt);
    expect(exercise.prompt).toMatch(/^Se van algun(as|os) .+\. ¿Cuánt(as|os) quedan\?$/);
    const wrong = await wrongAnswerId(page);
    await chooseAnswer(page, wrong, true);
    await settleVoice(page, 800);
    const words = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco'];
    expect(await spoken(page)).toContain(`${words[Number(wrong.slice(1))]}. Toca ¡Listo!`);
    await confirmAnswer(page, true);
    await expect(page.getByTestId('feedback-text')).toContainText('¡Casi! Era el 3.');
    await settleVoice(page, 1500);
    expect(await spoken(page)).toContain('¡Casi! Era el tres. ¡Vamos con otro!');
  });

  test('a normal activity brings subtraction in the sixth turn and the panel shows it', async ({ page }) => {
    await startActivity(page);
    const skills: string[] = [];
    for (let i = 0; i < 12; i++) {
      skills.push((await page.getByTestId('prompt').getAttribute('data-template'))!);
      await answerCorrectly(page, true);
      await expect(page.getByTestId('feedback')).toBeVisible();
      await page.clock.runFor(2 * SECOND);
    }
    expect(skills.slice(0, 6)).toEqual(['counting', 'comparison', 'addition', 'shapes', 'series', 'subtraction']);
    expect(skills.slice(6)).toEqual(skills.slice(0, 6));
    await expect.poll(async () => (await readStore(page)).attempts.filter((a) => (a as unknown as { skill: string }).skill === 'subtraction').length).toBe(2);

    await page.evaluate(() => {
      window.location.hash = '#/familia/progreso';
    });
    await page.clock.runFor(500);
    await page.getByTestId('gate').waitFor();
    await answerGate(page, true);
    await expect(page.getByTestId('summary')).toContainText('de 12 objetivos consolidados');
    await expect(page.getByTestId('objective-subtraction-1').getByTestId('answered')).toHaveText('2');
    await expect(page.getByTestId('objective-subtraction-1').getByTestId('hits')).toHaveText('2');
    await expect(page.getByTestId('objective-subtraction-2').getByTestId('status')).toHaveAttribute('data-status', 'unassessed');
    await expect(page.locator('table caption', { hasText: 'Restar: objetivos por nivel' })).toBeVisible();
  });
});

test.describe('subtraction in the family panel, diplomas and resources (RF10, RF16)', () => {
  test.use({ timezoneId: 'Europe/Madrid' });

  test('consolidating subtraction 1 gives its diploma and the guides exist', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-03-06T11:00:00Z') });
    await gotoPractice(page);
    await seedMany(page, 'sessions', [session('s1', '2026-03-02T10:10:00.000Z', 600_000, 5)]);
    await seedMany(page, 'attempts', answers('subtraction', 1, [true, true, true, true, false], 's1', '2026-03-02T10:00:00.000Z'));
    await page.reload();
    await page.getByTestId('screen').waitFor();
    await page.evaluate(() => {
      window.location.hash = '#/familia/progreso';
    });
    await page.getByTestId('gate').waitFor();
    await answerGate(page, true);
    await expect(page.getByTestId('summary')).toHaveText('1 de 12 objetivos consolidados · 8 %');
    await expect(page.getByTestId('objective-subtraction-1').getByTestId('status')).toContainText('Consolidado');

    await page.getByTestId('tab-diplomas').click();
    const rowEl = page.locator('[data-testid="diploma-row"][data-milestone="objetivo:subtraction-1"]');
    await expect(rowEl).toContainText('Objetivo consolidado: restar (nivel 1)');
    await expect(rowEl).toContainText('Conseguido el');

    await page.getByTestId('tab-recursos').click();
    for (const objective of ['subtraction-1', 'subtraction-2']) {
      const guide = page.locator(`[data-testid="guide"][data-objective="${objective}"]`);
      await guide.locator('summary').click();
      await expect(guide).toContainText('Cómo ayudar en casa');
    }
  });
});

test.describe('the removal respects reduced motion', () => {
  test('with motion allowed the removed objects animate; with reduced motion they are shown as they end', async ({ page }) => {
    const exercise = pick(1, 'options', (p) => p.a === 5 && p.b === 2);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await resumeWithExercise(page, exercise);
    const animationOf = () => page.locator('[data-removed]').first().evaluate((el) => getComputedStyle(el).animationName);
    expect(await animationOf()).toBe('nubo-leave');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await animationOf()).toBe('none');
    // The end state does not change: still two crossed, faded objects.
    await expect(page.locator('[data-removed="crossed"]')).toHaveCount(2);
    expect(await page.locator('[data-removed]').first().evaluate((el) => getComputedStyle(el).opacity)).toBe('0.4');
  });
});

/** Everything the child sees stays in the window, above the decorated band, without scrolling or touching the ballerina. */
async function expectFits(page: Page, size: { width: number; height: number }, where: string, feedback = false) {
  const targets = [
    page.locator('header'),
    page.getByTestId('prompt'),
    page.getByTestId('exercise-scene'),
    ...(feedback ? [page.getByTestId('feedback')] : [page.getByTestId('confirm')]),
    page.getByTestId('pause'),
    ...(await page.locator('[data-testid^="option-"]').all()),
    ...(await page.locator('[data-testid^="key-"]').all()),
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
  // The objects are big enough to see (the scene is at least 44 px per object) and the options are touch targets.
  const objects = await Promise.all((await page.locator('[data-object]').all()).map((o) => o.boundingBox()));
  for (const o of objects) expect(Math.min(o!.width, o!.height), `${where} object`).toBeGreaterThanOrEqual(44);
  for (const option of await page.locator('[data-testid^="option-"]').all()) {
    const b = (await option.boundingBox())!;
    expect(Math.min(b.width, b.height), `${where} option`).toBeGreaterThanOrEqual(44);
  }
}

for (const [sizeName, size] of [['1280×800', DESKTOP], ['820×1180', TABLET]] as const) {
  for (const [label, make] of [
    ['level 1 options', () => pick(1, 'options', (p) => p.a === 5 && p.b === 3)],
    ['level 2 options, 10 objects', () => pick(2, 'options', (p) => p.a === 10 && p.b >= 4)],
    ['level 2 keypad, 10 objects', () => pick(2, 'keypad', (p) => p.a === 10 && p.b <= 2)],
  ] as const) {
    test(`subtraction ${label}: fits, no scrolling, clear of the ballerina at ${sizeName}`, async ({ page }) => {
      await page.setViewportSize(size);
      await installFakeVoice(page);
      const exercise = make();
      await resumeWithExercise(page, exercise);
      if (exercise.answerMode === 'keypad') {
        await page.getByTestId('key-1').click();
        await page.getByTestId('key-0').click();
      } else {
        await page.locator('[data-testid^="option-"]').first().click();
      }
      await expect(page.getByTestId('confirm')).toBeEnabled();
      await expectFits(page, size, `${label} ${sizeName}`);
      await page.getByTestId('confirm').click();
      await expect(page.getByTestId('feedback')).toBeVisible();
      await expectFits(page, size, `${label} ${sizeName} (feedback)`, true);
    });
  }
}

/** Screenshots to review by eye: both levels, the four themes and the keypad. */
for (const [sizeName, size] of [['tablet-vertical', TABLET], ['escritorio', DESKTOP]] as const) {
  for (const [name, make] of [
    ['n1-globos', () => pick(1, 'options', (p) => p.a === 5 && p.b === 2, 'enchanted-forest')],
    ['n1-ballet', () => pick(1, 'options', (p) => p.a === 4 && p.b === 3, 'ballet-stage')],
    ['n1-mar', () => pick(1, 'options', (p) => p.a === 5 && p.b === 4, 'magic-sea')],
    ['n2-opciones', () => pick(2, 'options', (p) => p.a === 10 && p.b === 4, 'floating-islands')],
    ['n2-teclado', () => pick(2, 'keypad', (p) => p.a === 8 && p.b === 3, 'ballet-stage')],
  ] as const) {
    test(`visual review: subtraction ${name} (${sizeName})`, async ({ page }) => {
      await page.setViewportSize(size);
      await installFakeVoice(page);
      await resumeWithExercise(page, make());
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `test-results/visual/${sizeName}-restar-${name}.png`, animations: 'disabled' });
      await page.getByTestId('exercise-scene').screenshot({ path: `test-results/visual/${sizeName}-restar-${name}-escena.png`, animations: 'disabled' });
    });
  }
}

test('visual review: the subtraction diplomas in the gallery', async ({ page }) => {
  await page.setViewportSize(TABLET);
  await page.clock.install({ time: new Date('2026-03-06T11:00:00Z') });
  await gotoPractice(page);
  await seedMany(page, 'sessions', [session('s1', '2026-03-02T10:10:00.000Z', 600_000, 10)]);
  await seedMany(page, 'attempts', [
    ...answers('subtraction', 1, [true, true, true, true, true], 's1', '2026-03-02T10:00:00.000Z'),
    ...answers('subtraction', 2, [true, true, true, true, false], 's1', '2026-03-02T10:01:00.000Z', 6),
  ]);
  await page.reload();
  await page.getByTestId('screen').waitFor();
  await page.getByTestId('diplomas-link').click();
  await page.clock.runFor(500);
  await expect(page.locator('[data-testid="gallery-item"][data-state="earned"]')).toHaveCount(3);
  await page.screenshot({ path: 'test-results/visual/tablet-vertical-restar-diplomas.png', animations: 'disabled' });
});
