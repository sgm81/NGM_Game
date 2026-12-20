import { expect, test, type Page } from '@playwright/test';
import { generateExercise } from '@nubo/exercise-generators';
import type { AttemptExposure, Exercise } from '@nubo/shared-types';
import { answerGate } from './family-helpers';
import {
  DESKTOP,
  SECOND,
  TABLET,
  answerCorrectly,
  chooseAnswer,
  confirmAnswer,
  readStore,
  resumeWithExercise,
} from './helpers';

/** A «mira y cuenta» exercise: counting up to 5 objects, shown for 4 s (found by scanning generated variants). */
function briefExercise(answerMode: 'options' | 'keypad' = 'options', wantedCount?: number): Exercise {
  for (let i = 0; i < 5000; i++) {
    const e = generateExercise('counting', 2, 'brief-e2e', i, { brief: true });
    if (e.exposure.mode !== 'brief') continue;
    if (wantedCount !== undefined && !(e.params.template === 'counting' && e.params.count === wantedCount)) continue;
    return { ...e, answerMode };
  }
  throw new Error('no brief exercise');
}

/** Opens the family panel on a section by its address (a reload), through the adult question. */
async function openPanel(page: Page, section: 'progreso' | 'estrellas' = 'progreso') {
  await page.goto(`/#/familia/${section}`);
  // React waits a moment before revealing the lazily loaded layer; the test clock is frozen.
  await page.clock.runFor(500);
  await page.getByTestId('gate').waitFor();
  await answerGate(page, true);
  await expect(page.getByTestId('family-content')).toBeVisible();
}

const objects = (page: Page) => page.locator('[data-object]');
const replay = (page: Page) => page.getByTestId('replay-stimulus');
const storedAttempts = async (page: Page) =>
  (await readStore(page)).attempts as unknown as Array<{ result: string; firstTryUnaided: boolean; exposure?: AttemptExposure }>;

test.describe('brief exposure (RF21)', () => {
  test('the objects show, then a cloud covers them after 4 s', async ({ page }) => {
    const exercise = briefExercise('options', 4);
    await resumeWithExercise(page, exercise);
    await expect(objects(page)).toHaveCount(4);
    await expect(replay(page)).toHaveCount(0);
    await expect(page.getByTestId('prompt')).toHaveText(/^Mira (los|las) .+\. ¿(Cuántos|Cuántas) había\?$/);
    await page.clock.runFor(3800);
    await expect(objects(page)).toHaveCount(4);
    await page.clock.runFor(400);
    await expect(objects(page)).toHaveCount(0);
    await expect(page.getByTestId('stimulus-covered')).toHaveText('Los objetos están tapados');
    // The options stay available and the button to look again appears.
    await expect(page.locator('[data-testid^="option-"]')).toHaveCount(4);
    await expect(replay(page)).toBeVisible();
    await expect(replay(page)).toHaveAccessibleName('Volver a ver');
    await expect(replay(page).locator('svg')).toBeVisible();
    const box = (await replay(page).boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  });

  test('answering covered is recorded as without visual support, and the correction shows the objects', async ({ page }) => {
    await resumeWithExercise(page, briefExercise('options', 3));
    await page.clock.runFor(5 * SECOND);
    await answerCorrectly(page);
    await expect(page.getByTestId('feedback')).toBeVisible();
    await expect(objects(page)).toHaveCount(3);
    await expect(replay(page)).toHaveCount(0);
    await expect.poll(async () => (await storedAttempts(page)).length).toBe(1);
    expect((await storedAttempts(page))[0]).toMatchObject({
      result: 'correct',
      firstTryUnaided: true,
      exposure: { mode: 'brief', plannedMs: 4000, shownMs: 4000, shown: ['objects'], hidden: ['objects'], replays: 0, visualSupport: false },
    });
    // The family panel tells apart the answers with and without visual support.
    await openPanel(page);
    const row = (name: string) => page.getByTestId(name);
    await expect(row('support-without').getByTestId('support-answered')).toHaveText('1');
    await expect(row('support-without').getByTestId('support-hits')).toHaveText('1');
    await expect(row('support-with').getByTestId('support-answered')).toHaveText('0');
  });
});

test.describe('«Volver a ver» is help (RF22)', () => {
  test('it shows the objects again for 4 s and the answer is recorded as aided, with no bonus star', async ({ page }) => {
    await resumeWithExercise(page, briefExercise('options', 4));
    await page.clock.runFor(4400);
    await expect(objects(page)).toHaveCount(0);
    await replay(page).click();
    await expect(objects(page)).toHaveCount(4);
    await expect(replay(page)).toHaveCount(0);
    await page.clock.runFor(3800);
    await expect(objects(page)).toHaveCount(4);
    await page.clock.runFor(400);
    await expect(objects(page)).toHaveCount(0);
    await replay(page).click(); // a second time: two helps
    await answerCorrectly(page);
    await expect(page.getByTestId('feedback')).toBeVisible();
    await expect.poll(async () => (await storedAttempts(page)).length).toBe(1);
    expect((await storedAttempts(page))[0]).toMatchObject({
      result: 'correct',
      firstTryUnaided: false,
      exposure: { replays: 2, visualSupport: true, hidden: [] },
    });

    // Report: one answer with visual support, no hit without help, two helps.
    await openPanel(page);
    await expect(page.getByTestId('support-with').getByTestId('support-answered')).toHaveText('1');
    await expect(page.getByTestId('support-with').getByTestId('support-hits')).toHaveText('0');
    await expect(page.getByTestId('support-with').getByTestId('support-helps')).toHaveText('2');
    // Stars: 1 for answering, none for «first try and unaided».
    await page.getByTestId('tab-estrellas').click();
    await page.clock.runFor(500);
    await expect(page.getByTestId('stars-view')).toBeVisible();
    await expect(page.getByTestId('panel-balance')).toHaveText(/^1\b/);
  });

  test('«Volver a ver» does nothing while the objects are on screen and with the keypad too', async ({ page }) => {
    await resumeWithExercise(page, briefExercise('keypad', 5));
    await expect(replay(page)).toHaveCount(0);
    await page.clock.runFor(5 * SECOND);
    await expect(replay(page)).toBeVisible();
    await replay(page).click();
    await expect(objects(page)).toHaveCount(5);
    await chooseAnswer(page, 'n5');
    await confirmAnswer(page);
    await expect.poll(async () => (await storedAttempts(page)).length).toBe(1);
    expect((await storedAttempts(page))[0]!.exposure).toMatchObject({ replays: 1 });
  });
});

test.describe('pause and reload resume the exposure (RF22)', () => {
  test('pausing at 1.5 s and resuming leaves 2.5 s of the same exercise', async ({ page }) => {
    const exercise = briefExercise('options', 4);
    await resumeWithExercise(page, exercise);
    const prompt = await page.getByTestId('prompt').innerText();
    await page.clock.runFor(1500);
    await page.getByTestId('pause').click();
    await page.clock.runFor(5 * 60 * SECOND);
    await page.getByTestId('resume').click();
    await expect(page.getByTestId('prompt')).toHaveText(prompt);
    await page.clock.runFor(2300);
    await expect(objects(page)).toHaveCount(4);
    await page.clock.runFor(400);
    await expect(objects(page)).toHaveCount(0);
  });

  test('reloading at 1.5 s keeps the variant and the 2.5 s that were left', async ({ page }) => {
    const exercise = briefExercise('options', 4);
    await resumeWithExercise(page, exercise);
    const prompt = await page.getByTestId('prompt').innerText();
    const options = await page.locator('[data-testid^="option-"]').allInnerTexts();
    await page.clock.runFor(1500);
    await page.getByTestId('pause').click();
    await expect
      .poll(async () => ((await readStore(page)).sessions[0] as unknown as { stimulus?: { showing: boolean } }).stimulus?.showing)
      .toBe(true);
    await page.reload();
    await page.getByTestId('resume').click();
    await expect(page.getByTestId('prompt')).toHaveText(prompt);
    expect(await page.locator('[data-testid^="option-"]').allInnerTexts()).toEqual(options);
    await expect(objects(page)).toHaveCount(4);
    await page.clock.runFor(2300);
    await expect(objects(page)).toHaveCount(4);
    await page.clock.runFor(400);
    await expect(objects(page)).toHaveCount(0);
  });

  test('reloading while covered resumes covered and keeps the help already used', async ({ page }) => {
    await resumeWithExercise(page, briefExercise('options', 4));
    await page.clock.runFor(4400);
    await replay(page).click();
    await page.clock.runFor(4400);
    await expect(objects(page)).toHaveCount(0);
    await page.getByTestId('pause').click();
    await expect
      .poll(async () => ((await readStore(page)).sessions[0] as unknown as { stimulus?: { replays: number; showing: boolean } }).stimulus)
      .toMatchObject({ replays: 1, showing: false });
    await page.reload();
    await page.getByTestId('resume').click();
    await expect(objects(page)).toHaveCount(0);
    await expect(replay(page)).toBeVisible();
    expect(await storedAttempts(page)).toHaveLength(0);
    await answerCorrectly(page);
    await expect.poll(async () => (await storedAttempts(page)).length).toBe(1);
    expect((await storedAttempts(page))[0]).toMatchObject({
      firstTryUnaided: false,
      exposure: { replays: 1, visualSupport: false, hidden: ['objects'] },
    });
  });
});

/** Nothing the child reads or taps is covered by the ballerina or the decorated band. */
async function expectClear(page: Page, where: string, size: { width: number; height: number }) {
  const ballerina = (await page.locator('[data-ballerina]').boundingBox())!;
  const targets = [
    page.getByTestId('exercise-scene'),
    page.getByTestId('confirm'),
    page.getByTestId('pause'),
    page.getByTestId('replay-stimulus'),
    page.getByTestId('keypad'),
    ...(await page.locator('[data-testid^="option-"]').all()),
    ...(await page.locator('[data-testid^="key-"]').all()),
  ];
  for (const t of targets) {
    if ((await t.count()) === 0) continue;
    const b = (await t.boundingBox())!;
    const overlaps =
      ballerina.x < b.x + b.width && ballerina.x + ballerina.width > b.x &&
      ballerina.y < b.y + b.height && ballerina.y + ballerina.height > b.y;
    expect(overlaps, `${where}: the ballerina covers ${JSON.stringify(b)}`).toBe(false);
    expect(b.y + b.height, `${where} reaches the decorated band`).toBeLessThanOrEqual(size.height * 0.8);
    expect(b.x + b.width).toBeLessThanOrEqual(size.width);
  }
  const scroll = await page.evaluate(() => ({
    h: document.documentElement.scrollHeight - document.documentElement.clientHeight,
    w: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
  expect(scroll, `${where} scrolls`).toEqual({ h: 0, w: 0 });
}

for (const [name, size] of [['1280×800', DESKTOP], ['820×1180', TABLET]] as const) {
  for (const mode of ['options', 'keypad'] as const) {
    test(`on screen and covered fit without scrolling or covering (${mode}, ${name})`, async ({ page }) => {
      await page.setViewportSize(size);
      await resumeWithExercise(page, briefExercise(mode, 5));
      await page.evaluate(() => document.fonts.ready);
      await expectClear(page, `${mode} on screen`, size);
      await page.screenshot({ path: `test-results/visual/${name}-mira-${mode}-1-visible.png`, animations: 'disabled' });
      await page.clock.runFor(4400);
      await expect(replay(page)).toBeVisible();
      if (mode === 'keypad') {
        await page.getByTestId('key-1').click();
        await page.getByTestId('key-0').click();
      } else {
        await page.locator('[data-testid^="option-"]').nth(1).click();
      }
      await expect(page.getByTestId('confirm')).toBeEnabled();
      await expectClear(page, `${mode} covered`, size);
      await page.screenshot({ path: `test-results/visual/${name}-mira-${mode}-2-tapado.png`, animations: 'disabled' });
      await replay(page).click();
      await page.screenshot({ path: `test-results/visual/${name}-mira-${mode}-3-volver-a-ver.png`, animations: 'disabled' });
    });
  }

  test(`the report with and without visual support (${name})`, async ({ page }) => {
    await page.setViewportSize(size);
    await resumeWithExercise(page, briefExercise('options', 4));
    await page.clock.runFor(5 * SECOND);
    await answerCorrectly(page);
    await expect.poll(async () => (await storedAttempts(page)).length).toBe(1);
    await openPanel(page);
    await page.evaluate(() => document.fonts.ready);
    const table = page.getByTestId('support-report');
    await expect(table).toBeVisible();
    await table.scrollIntoViewIfNeeded();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);
    await table.screenshot({ path: `test-results/visual/${name}-informe-apoyo-visual.png`, animations: 'disabled' });
  });
}
