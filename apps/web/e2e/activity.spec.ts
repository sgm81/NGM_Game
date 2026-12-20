import { expect, test } from '@playwright/test';
import {
  SECOND,
  answerCorrectly,
  chooseAnswer,
  expectSavedActiveMs,
  readStore,
  solutionOptionId,
  startActivity,
  state,
} from './helpers';

test.describe('pause and reload (RF05, RF08, RF22)', () => {
  test('pausing at 04:00 leaves 06:00 after the pause', async ({ page }) => {
    await startActivity(page);
    await page.clock.runFor(240 * SECOND);
    await page.getByTestId('pause').click();
    await expect(state(page)).toHaveAttribute('data-state', 'paused');
    await page.clock.runFor(300 * SECOND); // five minutes away from the screen
    await page.getByTestId('resume').click();
    await page.clock.runFor(100);
    await expect(page.getByTestId('remaining')).toContainText('06:00');
  });

  test('reloading at 04:00 restores the same exercise with 06:00 left', async ({ page }) => {
    await startActivity(page);
    const prompt = await page.getByTestId('prompt').innerText();
    const options = await page.locator('[data-testid^="option-"]').allInnerTexts();
    await page.clock.runFor(240 * SECOND);
    await expectSavedActiveMs(page, 240 * SECOND);

    await page.reload();
    await expect(state(page)).toHaveAttribute('data-state', 'paused');
    await page.getByTestId('resume').click();
    await expect(page.getByTestId('prompt')).toHaveText(prompt);
    expect(await page.locator('[data-testid^="option-"]').allInnerTexts()).toEqual(options);
    await page.clock.runFor(100);
    await expect(page.getByTestId('remaining')).toContainText('06:00');
  });
});

test.describe('answers around submit and close (RF05, RF08, RF20)', () => {
  test('a double tap records one attempt', async ({ page }) => {
    await startActivity(page);
    const target = await solutionOptionId(page);
    await chooseAnswer(page, target);
    // Two clicks in the same task, before the page can remove the button.
    await page.getByTestId('confirm').evaluate((button) => {
      (button as HTMLButtonElement).click();
      (button as HTMLButtonElement).click();
    });
    await expect(page.getByTestId('feedback')).toBeVisible();
    await expect.poll(async () => (await readStore(page)).attempts.length).toBe(1);
    await page.clock.runFor(5 * SECOND);
    expect((await readStore(page)).attempts).toHaveLength(1);
  });

  test('an answer sent just before the limit counts', async ({ page }) => {
    await startActivity(page);
    await page.clock.runFor(599_500);
    await answerCorrectly(page);
    await page.clock.runFor(SECOND);
    await expect(page.getByTestId('finished')).toBeVisible();
    await expect(page.getByTestId('answered-count')).toHaveText('1');
    await expect.poll(async () => (await readStore(page)).attempts.length).toBe(1);
    const [attempt] = (await readStore(page)).attempts;
    expect(attempt!.activeMsAtSubmit).toBe(599_500);
  });

  test('closing with a pending question leaves it unevaluated, and a reload keeps it closed', async ({
    page,
  }) => {
    await startActivity(page);
    await page.clock.runFor(600 * SECOND);
    await expect(page.getByTestId('finished')).toBeVisible();
    await expect(page.getByTestId('answered-count')).toHaveText('0');

    await expect
      .poll(async () => (await readStore(page)).sessions[0]?.status)
      .toBe('completed');
    const store = await readStore(page);
    expect(store.attempts).toHaveLength(0);
    expect(store.sessions[0]!.unansweredExerciseIds).toHaveLength(1);
    expect(store.sessions[0]!.activeMs).toBe(600 * SECOND);

    await page.reload();
    await expect(page.getByTestId('finished')).toBeVisible();
    await expect(page.getByTestId('prompt')).toHaveCount(0);
  });

  test('a finished activity can be followed by a new one', async ({ page }) => {
    await startActivity(page);
    await page.clock.runFor(600 * SECOND);
    await page.getByTestId('start-another').click();
    await page.getByTestId('start').click();
    await expect(page.getByTestId('prompt')).toBeVisible();
    await expect(page.getByTestId('remaining')).toContainText('10:00');
  });
});
