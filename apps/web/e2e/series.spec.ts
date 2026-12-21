import { expect, test, type Page } from '@playwright/test';
import { SERIES_COLOR_NAMES, SERIES_KIND_NAMES, generateExercise } from '@nubo/exercise-generators';
import type { Exercise, SeriesAttribute, SeriesItem, SeriesPattern, SeriesTask } from '@nubo/shared-types';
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

type SeriesParams = Extract<Exercise['params'], { template: 'series' }>;

/** A series exercise generated for a level and task (found by scanning positions). */
function pick(level: 1 | 2, task: SeriesTask, wanted: (p: SeriesParams) => boolean = () => true): Exercise {
  for (let i = 0; i < 4000; i++) {
    const e = generateExercise('series', level, 'series-e2e', i);
    if (e.params.template === 'series' && e.params.task === task && wanted(e.params)) return e;
  }
  throw new Error(`no ${task} exercise`);
}

/** An exercise written by hand, so the screenshots show the cases that matter. */
function crafted(level: 1 | 2, task: SeriesTask, pattern: SeriesPattern, attribute: SeriesAttribute, sequence: SeriesItem[], gap: number, choices: SeriesItem[], solution: number): Exercise {
  const base = pick(level, task);
  const name = (c: SeriesItem) => (attribute === 'shape' ? SERIES_KIND_NAMES[c.kind] : `${SERIES_KIND_NAMES[c.kind]} ${SERIES_COLOR_NAMES[c.color]}`);
  return {
    ...base,
    id: `crafted-series-${task}-${pattern}`,
    params: { template: 'series', task, pattern, attribute, sequence, gap, choices },
    options: choices.map((c, i) => ({ id: `s${i}`, label: name(c), kind: 'item' as const })),
    solutionOptionId: `s${solution}`,
  };
}
const it_ = (kind: SeriesItem['kind'], color: SeriesItem['color']): SeriesItem => ({ kind, color });
const row = (pattern: string, map: Record<string, SeriesItem>, length: number): SeriesItem[] => Array.from({ length }, (_, i) => map[pattern[i % pattern.length]!]!);

test.describe('series by touch alone (RF07, RF19)', () => {
  test.use({ viewport: TABLET, hasTouch: true, isMobile: true });

  for (const [level, task] of [[1, 'next'], [2, 'next'], [2, 'missing']] as const) {
    test(`level ${level} ${task}: tap an option, change it, send it with «¡Listo!»`, async ({ page }) => {
      await installFakeVoice(page);
      const exercise = pick(level, task);
      await resumeWithExercise(page, exercise);
      await expect(page.getByTestId('prompt')).toHaveText(exercise.prompt);
      await expect(page.getByTestId('prompt')).toHaveAttribute('data-template', 'series');
      await expect(page.getByTestId('series-gap')).toHaveCount(1);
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
      expect(((await readStore(page)).attempts[0] as unknown as { skill: string }).skill).toBe('series');
    });
  }

  test('the question is spoken and a wrong answer says which figure it was, with the right gender', async ({ page }) => {
    await installFakeVoice(page);
    const exercise = pick(1, 'next', (p) => p.attribute === 'shape' && p.sequence[p.sequence.length - 1]!.kind === 'star');
    await resumeWithExercise(page, exercise);
    await settleVoice(page, 1500);
    expect((await spoken(page))[0]).toBe('¿Qué va después? Toca la figura.');
    await chooseAnswer(page, await wrongAnswerId(page), true);
    await settleVoice(page, 800);
    await confirmAnswer(page, true);
    await expect(page.getByTestId('feedback-text')).toContainText('¡Casi! Era la estrella.');
    await expect(page.getByTestId(`option-${exercise.solutionOptionId}`)).toHaveAttribute('data-state', 'solution');
    await settleVoice(page, 1500);
    expect(await spoken(page)).toContain('¡Casi! Era la estrella. ¡Vamos con otro!');
  });

  test('a normal activity brings series in the fifth turn and the panel shows them', async ({ page }) => {
    await startActivity(page);
    const skills: string[] = [];
    for (let i = 0; i < 14; i++) {
      skills.push((await page.getByTestId('prompt').getAttribute('data-template'))!);
      await answerCorrectly(page, true);
      await expect(page.getByTestId('feedback')).toBeVisible();
      await page.clock.runFor(2 * SECOND);
    }
    expect(skills.slice(0, 5)).toEqual(['counting', 'comparison', 'addition', 'shapes', 'series']);
    expect(skills.slice(5, 7)).toEqual(['letters', 'sounds']);
    expect(skills.slice(7)).toEqual(skills.slice(0, 7));
    await expect.poll(async () => (await readStore(page)).attempts.filter((a) => (a as unknown as { skill: string }).skill === 'series').length).toBe(2);

    await page.evaluate(() => {
      window.location.hash = '#/familia/progreso';
    });
    await page.clock.runFor(500);
    await page.getByTestId('gate').waitFor();
    await answerGate(page, true);
    await expect(page.getByTestId('summary')).toContainText('de 14 objetivos consolidados');
    await expect(page.getByTestId('objective-series-1').getByTestId('answered')).toHaveText('2');
    await expect(page.getByTestId('objective-series-1').getByTestId('hits')).toHaveText('2');
    await expect(page.getByTestId('objective-series-2').getByTestId('status')).toHaveAttribute('data-status', 'unassessed');
    await expect(page.locator('table caption', { hasText: 'Series: objetivos por nivel' })).toBeVisible();
  });
});

test.describe('series in the family panel, diplomas and resources (RF10, RF16)', () => {
  test.use({ timezoneId: 'Europe/Madrid' });

  test('consolidating series 1 gives its diploma and the guides exist', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-03-06T11:00:00Z') });
    await gotoPractice(page);
    await seedMany(page, 'sessions', [session('s1', '2026-03-02T10:10:00.000Z', 600_000, 5)]);
    await seedMany(page, 'attempts', answers('series', 1, [true, true, true, true, false], 's1', '2026-03-02T10:00:00.000Z'));
    await page.reload();
    await page.getByTestId('screen').waitFor();
    await page.evaluate(() => {
      window.location.hash = '#/familia/progreso';
    });
    await page.getByTestId('gate').waitFor();
    await answerGate(page, true);
    await expect(page.getByTestId('summary')).toHaveText('1 de 14 objetivos consolidados · 7 %');
    await expect(page.getByTestId('objective-series-1').getByTestId('status')).toContainText('Consolidado');
    await expect(page.getByTestId('objective-series-1')).toContainText('series');

    await page.getByTestId('tab-diplomas').click();
    const rowEl = page.locator('[data-testid="diploma-row"][data-milestone="objetivo:series-1"]');
    await expect(rowEl).toContainText('Objetivo consolidado: series (nivel 1)');
    await expect(rowEl).toContainText('Conseguido el');
    await expect(page.getByTestId('diplomas-summary')).toHaveText('Matemáticas: 2 de 15 diplomas');

    await page.getByTestId('tab-recursos').click();
    for (const objective of ['series-1', 'series-2']) {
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
    page.getByTestId('series'),
    ...(feedback ? [page.getByTestId('feedback')] : [page.getByTestId('confirm')]),
    page.getByTestId('pause'),
    ...(await page.locator('[data-testid^="series-item-"], [data-testid="series-gap"]').all()),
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
  // The series is one row: every tile has the same top, and no tile touches another.
  const tiles = await Promise.all((await page.locator('[data-testid^="series-item-"], [data-testid="series-gap"]').all()).map((t) => t.boundingBox()));
  expect(tiles.length, where).toBeGreaterThanOrEqual(5);
  for (const [a, t] of tiles.entries()) {
    expect(Math.abs(t!.y - tiles[0]!.y), `${where} tile ${a} is not on the same row`).toBeLessThanOrEqual(1);
    expect(Math.min(t!.width, t!.height), `${where} tile ${a} too small`).toBeGreaterThanOrEqual(40);
    if (a > 0) expect(tiles[a - 1]!.x + tiles[a - 1]!.width, `${where}: tiles ${a - 1} and ${a} touch`).toBeLessThanOrEqual(t!.x + 0.5);
  }
  // Every option is a big touch target and none touches another.
  const options = await Promise.all((await page.locator('[data-testid^="option-"]').all()).map((f) => f.boundingBox()));
  expect(options).toHaveLength(3);
  for (const [a, f] of options.entries()) {
    expect(Math.min(f!.width, f!.height), `${where} option ${a}`).toBeGreaterThanOrEqual(90);
    for (const [b, g] of options.entries()) {
      if (b <= a) continue;
      const apart = f!.x + f!.width <= g!.x + 0.5 || g!.x + g!.width <= f!.x + 0.5 || f!.y + f!.height <= g!.y + 0.5 || g!.y + g!.height <= f!.y + 0.5;
      expect(apart, `${where}: options ${a} and ${b} touch`).toBe(true);
    }
  }
}

for (const [sizeName, size] of [['1280×800', DESKTOP], ['820×1180', TABLET]] as const) {
  for (const [label, make] of [
    ['AB, 5 figures', () => pick(1, 'next', (p) => p.sequence.length === 5)],
    ['AB, 7 figures', () => pick(1, 'next', (p) => p.sequence.length === 7)],
    ['ABC next, colour', () => pick(2, 'next', (p) => p.pattern === 'ABC' && p.attribute === 'color')],
    ['ABB missing, shape', () => pick(2, 'missing', (p) => p.pattern === 'ABB' && p.attribute === 'shape')],
    ['AAB missing, colour', () => pick(2, 'missing', (p) => p.pattern === 'AAB' && p.attribute === 'color')],
  ] as const) {
    test(`series ${label}: fits, no scrolling, clear of the ballerina at ${sizeName}`, async ({ page }) => {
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

/** Screenshots to review by eye: both dimensions, the four patterns and the gap in the middle. */
const star = (c: SeriesItem['color']) => it_('star', c);
const CRAFTED: Array<[string, () => Exercise]> = [
  ['ab-formas', () => crafted(1, 'next', 'AB', 'shape', row('AB', { A: star('berry'), B: it_('heart', 'berry') }, 6), 5, [it_('heart', 'berry'), star('berry'), it_('circle', 'berry')], 0)],
  ['ab-colores', () => crafted(1, 'next', 'AB', 'color', row('AB', { A: it_('circle', 'sky'), B: it_('circle', 'gold') }, 7), 6, [it_('circle', 'gold'), it_('circle', 'sky'), it_('circle', 'mint')], 1)],
  ['abc-formas', () => crafted(2, 'next', 'ABC', 'shape', row('ABC', { A: it_('circle', 'orange'), B: it_('square', 'orange'), C: it_('triangle', 'orange') }, 7), 6, [it_('square', 'orange'), it_('triangle', 'orange'), it_('circle', 'orange')], 2)],
  ['abb-falta', () => crafted(2, 'missing', 'ABB', 'color', row('ABB', { A: it_('heart', 'violet'), B: it_('heart', 'mint') }, 7), 4, [it_('heart', 'violet'), it_('heart', 'mint'), it_('heart', 'berry')], 1)],
  ['aab-falta', () => crafted(2, 'missing', 'AAB', 'shape', row('AAB', { A: it_('triangle', 'sky'), B: star('sky') }, 7), 3, [star('sky'), it_('triangle', 'sky'), it_('square', 'sky')], 0)],
];
for (const [sizeName, size] of [['tablet-vertical', TABLET], ['escritorio', DESKTOP]] as const) {
  for (const [name, make] of CRAFTED) {
    test(`visual review: series ${name} (${sizeName})`, async ({ page }) => {
      await page.setViewportSize(size);
      await installFakeVoice(page);
      await resumeWithExercise(page, make());
      await page.evaluate(() => document.fonts.ready);
      await page.locator('[data-testid^="option-"]').nth(1).click();
      await page.screenshot({ path: `test-results/visual/${sizeName}-series-${name}.png`, animations: 'disabled' });
      await page.getByTestId('exercise-scene').screenshot({ path: `test-results/visual/${sizeName}-series-${name}-escena.png`, animations: 'disabled' });
      if (name === 'abb-falta') {
        await page.locator('[data-testid^="option-"]').first().click();
        await page.getByTestId('confirm').click();
        await expect(page.getByTestId('feedback')).toBeVisible();
        await page.screenshot({ path: `test-results/visual/${sizeName}-series-${name}-error.png`, animations: 'disabled' });
      }
    });
  }
}

test('visual review: the series diplomas in the gallery', async ({ page }) => {
  await page.setViewportSize(TABLET);
  await page.clock.install({ time: new Date('2026-03-06T11:00:00Z') });
  await gotoPractice(page);
  await seedMany(page, 'sessions', [session('s1', '2026-03-02T10:10:00.000Z', 600_000, 10)]);
  await seedMany(page, 'attempts', [
    ...answers('series', 1, [true, true, true, true, true], 's1', '2026-03-02T10:00:00.000Z'),
    ...answers('series', 2, [true, true, true, true, false], 's1', '2026-03-02T10:01:00.000Z', 6),
  ]);
  await page.reload();
  await page.getByTestId('screen').waitFor();
  await page.getByTestId('diplomas-link').click();
  await page.clock.runFor(500);
  await expect(page.locator('[data-testid="gallery-item"][data-state="earned"]')).toHaveCount(3);
  await page.screenshot({ path: 'test-results/visual/tablet-vertical-series-diplomas.png', animations: 'disabled' });
});
