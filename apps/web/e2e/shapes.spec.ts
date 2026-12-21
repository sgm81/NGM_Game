import { expect, test, type Page } from '@playwright/test';
import { SHAPE_NAMES, generateExercise } from '@nubo/exercise-generators';
import type { Exercise, ShapeSpec, ShapesTask } from '@nubo/shared-types';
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

/** A shapes exercise generated for a level and task (found by scanning positions). */
function pick(level: 1 | 2, task: ShapesTask, wanted: (e: Exercise) => boolean = () => true): Exercise {
  for (let i = 0; i < 4000; i++) {
    const e = generateExercise('shapes', level, 'shapes-e2e', i);
    if (e.params.template === 'shapes' && e.params.task === task && wanted(e)) return e;
  }
  throw new Error(`no ${task} exercise`);
}

/** An exercise written by hand, so the screenshots show the cases that matter. */
function crafted(task: ShapesTask, shapes: ShapeSpec[], solution: number, extra: { model?: ShapeSpec; target?: ShapeSpec['kind'] } = {}): Exercise {
  const base = pick(task === 'name' ? 1 : 2, task);
  return {
    ...base,
    id: `crafted-${task}`,
    prompt: base.prompt,
    params: { template: 'shapes', task, shapes, ...extra },
    options: shapes.map((s, i) => ({ id: `f${i}`, label: SHAPE_NAMES[s.kind], kind: 'shape' as const })),
    solutionOptionId: `f${solution}`,
  };
}

const flag = (kind: ShapeSpec['kind'], color: ShapeSpec['color'], size: ShapeSpec['size'], rotation = 0, aspect?: number): ShapeSpec => ({
  kind, color, size, rotation, ...(aspect ? { aspect } : {}),
});

test.describe('shapes by touch alone (RF07, RF19)', () => {
  test.use({ viewport: TABLET, hasTouch: true, isMobile: true });

  for (const [level, task] of [[1, 'name'], [2, 'match'], [2, 'odd']] as const) {
    test(`level ${level} ${task}: tap a shape, change it, send it with «¡Listo!»`, async ({ page }) => {
      await installFakeVoice(page);
      const exercise = pick(level, task);
      await resumeWithExercise(page, exercise);
      await expect(page.getByTestId('prompt')).toHaveText(exercise.prompt);
      await expect(page.getByTestId('prompt')).toHaveAttribute('data-template', 'shapes');
      await expect(page.getByTestId('shape-model')).toHaveCount(task === 'match' ? 1 : 0);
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
      expect(((await readStore(page)).attempts[0] as unknown as { skill: string }).skill).toBe('shapes');
    });
  }

  test('a wrong answer says which shape it was, with the right gender, and the voice says it too', async ({ page }) => {
    await installFakeVoice(page);
    const exercise = pick(1, 'name', (e) => e.params.template === 'shapes' && e.params.target === 'circle');
    await resumeWithExercise(page, exercise);
    await settleVoice(page, 1500);
    expect((await spoken(page))[0]).toBe('¿Dónde está el círculo? Toca la figura.');
    await chooseAnswer(page, await wrongAnswerId(page), true);
    await settleVoice(page, 800);
    await confirmAnswer(page, true);
    await expect(page.getByTestId('feedback-text')).toContainText('¡Casi! Era el círculo.');
    await expect(page.getByTestId(`option-${exercise.solutionOptionId}`)).toHaveAttribute('data-state', 'solution');
    await settleVoice(page, 1500);
    expect(await spoken(page)).toContain('¡Casi! Era el círculo. ¡Vamos con otro!');
  });

  test('a normal activity brings shapes in the fourth turn and the panel shows them', async ({ page }) => {
    await startActivity(page);
    const skills: string[] = [];
    for (let i = 0; i < 14; i++) {
      skills.push((await page.getByTestId('prompt').getAttribute('data-template'))!);
      await answerCorrectly(page, true);
      await expect(page.getByTestId('feedback')).toBeVisible();
      await page.clock.runFor(2 * SECOND);
    }
    expect(skills).toEqual([
      'counting', 'comparison', 'addition', 'shapes', 'series', 'letters', 'sounds',
      'counting', 'comparison', 'addition', 'shapes', 'series', 'letters', 'sounds',
    ]);
    await expect.poll(async () => (await readStore(page)).attempts.filter((a) => (a as unknown as { skill: string }).skill === 'shapes').length).toBe(2);

    await page.evaluate(() => {
      window.location.hash = '#/familia/progreso';
    });
    await page.clock.runFor(500);
    await page.getByTestId('gate').waitFor();
    await answerGate(page, true);
    await expect(page.getByTestId('summary')).toContainText('de 14 objetivos consolidados');
    await expect(page.getByTestId('objective-shapes-1').getByTestId('answered')).toHaveText('2');
    await expect(page.getByTestId('objective-shapes-1').getByTestId('hits')).toHaveText('2');
    await expect(page.getByTestId('objective-shapes-2').getByTestId('status')).toHaveAttribute('data-status', 'unassessed');
    await expect(page.locator('table caption', { hasText: 'Formas: objetivos por nivel' })).toBeVisible();
  });
});

test.describe('shapes in the family panel, diplomas and resources (RF10, RF16)', () => {
  test.use({ timezoneId: 'Europe/Madrid' });

  test('consolidating shapes 1 gives its diploma and the guides exist', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-03-06T11:00:00Z') });
    await gotoPractice(page);
    await seedMany(page, 'sessions', [session('s1', '2026-03-02T10:10:00.000Z', 600_000, 5)]);
    await seedMany(page, 'attempts', answers('shapes', 1, [true, true, true, true, false], 's1', '2026-03-02T10:00:00.000Z'));
    await page.reload();
    await page.getByTestId('screen').waitFor();
    await page.evaluate(() => {
      window.location.hash = '#/familia/progreso';
    });
    await page.getByTestId('gate').waitFor();
    await answerGate(page, true);
    await expect(page.getByTestId('summary')).toHaveText('1 de 14 objetivos consolidados · 7 %');
    await expect(page.getByTestId('objective-shapes-1').getByTestId('status')).toContainText('Consolidado');
    await expect(page.getByTestId('objective-shapes-1')).toContainText('formas');

    await page.getByTestId('tab-diplomas').click();
    const row = page.locator('[data-testid="diploma-row"][data-milestone="objetivo:shapes-1"]');
    await expect(row).toContainText('Objetivo consolidado: formas (nivel 1)');
    await expect(row).toContainText('Conseguido el');
    await expect(page.getByTestId('diplomas-summary')).toHaveText('Matemáticas: 2 de 15 diplomas');

    await page.getByTestId('tab-recursos').click();
    for (const objective of ['shapes-1', 'shapes-2']) {
      const guide = page.locator(`[data-testid="guide"][data-objective="${objective}"]`);
      await guide.locator('summary').click();
      await expect(guide).toContainText('Cómo ayudar en casa');
    }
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
    ...(await page.getByTestId('shape-model').all()),
    ...(await page.locator('[data-testid^="option-"]').all()),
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
  // Every flag is a big touch target and none touches another.
  const flags = await Promise.all((await page.locator('[data-testid^="option-"]').all()).map((f) => f.boundingBox()));
  for (const [a, f] of flags.entries()) {
    expect(Math.min(f!.width, f!.height), `${where} flag ${a}`).toBeGreaterThanOrEqual(90);
    for (const [b, g] of flags.entries()) {
      if (b <= a) continue;
      const apart = f!.x + f!.width <= g!.x + 0.5 || g!.x + g!.width <= f!.x + 0.5 || f!.y + f!.height <= g!.y + 0.5 || g!.y + g!.height <= f!.y + 0.5;
      expect(apart, `${where}: flags ${a} and ${b} touch`).toBe(true);
    }
  }
}

for (const [sizeName, size] of [['1280×800', DESKTOP], ['820×1180', TABLET]] as const) {
  for (const [label, make] of [
    ['name, 3 shapes', () => pick(1, 'name', (e) => e.params.template === 'shapes' && e.params.shapes.length === 3)],
    ['name, 4 shapes', () => pick(1, 'name', (e) => e.params.template === 'shapes' && e.params.shapes.length === 4)],
    ['match with model', () => pick(2, 'match')],
    ['odd one out', () => pick(2, 'odd')],
  ] as const) {
    test(`shapes ${label}: fits, no scrolling, clear of the ballerina at ${sizeName}`, async ({ page }) => {
      await page.setViewportSize(size);
      await installFakeVoice(page);
      await resumeWithExercise(page, make());
      await page.locator('[data-testid^="option-"]').first().click(); // the tallest state: something chosen
      await expect(page.getByTestId('confirm')).toBeEnabled();
      await expectFits(page, size, `${label} ${sizeName}`);
      // And with the correction showing.
      await page.getByTestId('confirm').click();
      await expect(page.getByTestId('feedback')).toBeVisible();
      await expectFits(page, size, `${label} ${sizeName} (feedback)`, true);
    });
  }
}

/** Screenshots to review by eye: every shape, rotated, in the three tasks (not compared pixel by pixel). */
const CRAFTED: Array<[string, () => Exercise]> = [
  ['reconocer-4', () => crafted('name', [flag('square', 'sky', 'large'), flag('rectangle', 'gold', 'medium', 0, 1.8), flag('circle', 'berry', 'small'), flag('triangle', 'mint', 'medium')], 2, { target: 'circle' })],
  ['reconocer-3', () => crafted('name', [flag('triangle', 'violet', 'large'), flag('square', 'orange', 'small'), flag('rectangle', 'sky', 'medium', 0, 2.2)], 1, { target: 'square' })],
  ['modelo', () => crafted('match', [flag('triangle', 'gold', 'medium', 200), flag('rectangle', 'mint', 'large', 70, 2), flag('square', 'orange', 'small', 37), flag('circle', 'violet', 'medium')], 2, { model: flag('square', 'violet', 'large', 0) })],
  ['distinta', () => crafted('odd', [flag('triangle', 'sky', 'medium', 15), flag('triangle', 'berry', 'large', 140), flag('circle', 'gold', 'small'), flag('triangle', 'mint', 'medium', 260)], 2)],
  ['rectangulos', () => crafted('odd', [flag('rectangle', 'gold', 'large', 90, 1.7), flag('rectangle', 'mint', 'small', 20, 2.2), flag('triangle', 'berry', 'medium'), flag('rectangle', 'sky', 'medium', 150, 2)], 2)],
];
for (const [sizeName, size] of [['tablet-vertical', TABLET], ['escritorio', DESKTOP]] as const) {
  for (const [name, make] of CRAFTED) {
    test(`visual review: shapes ${name} (${sizeName})`, async ({ page }) => {
      await page.setViewportSize(size);
      await installFakeVoice(page);
      await resumeWithExercise(page, make());
      await page.evaluate(() => document.fonts.ready);
      await page.locator('[data-testid^="option-"]').nth(1).click();
      await page.screenshot({ path: `test-results/visual/${sizeName}-formas-${name}.png`, animations: 'disabled' });
      await page.getByTestId('options').screenshot({ path: `test-results/visual/${sizeName}-formas-${name}-opciones.png`, animations: 'disabled' });
      if (name === 'modelo') {
        await page.getByTestId('confirm').click();
        await expect(page.getByTestId('feedback')).toBeVisible();
        await page.screenshot({ path: `test-results/visual/${sizeName}-formas-${name}-error.png`, animations: 'disabled' });
      }
    });
  }
}

test('visual review: the shapes diplomas in the gallery', async ({ page }) => {
  await page.setViewportSize(TABLET);
  await page.clock.install({ time: new Date('2026-03-06T11:00:00Z') });
  await gotoPractice(page);
  await seedMany(page, 'sessions', [session('s1', '2026-03-02T10:10:00.000Z', 600_000, 10)]);
  await seedMany(page, 'attempts', [
    ...answers('shapes', 1, [true, true, true, true, true], 's1', '2026-03-02T10:00:00.000Z'),
    ...answers('shapes', 2, [true, true, true, true, false], 's1', '2026-03-02T10:01:00.000Z', 6),
  ]);
  await page.reload();
  await page.getByTestId('screen').waitFor();
  await page.getByTestId('diplomas-link').click();
  await page.clock.runFor(500);
  await expect(page.locator('[data-testid="gallery-item"][data-state="earned"]')).toHaveCount(3);
  await page.screenshot({ path: 'test-results/visual/tablet-vertical-formas-diplomas.png', animations: 'disabled' });
});
