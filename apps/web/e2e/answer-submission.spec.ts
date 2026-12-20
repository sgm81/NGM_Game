import { expect, test, type Page } from '@playwright/test';
import type { Exercise } from '@nubo/shared-types';
import {
  DESKTOP,
  SECOND,
  TABLET,
  answerCorrectly,
  chooseAnswer,
  confirmAnswer,
  installFakeVoice,
  pickExercise,
  readStore,
  solutionOptionId,
  resumeWithExercise,
  startActivity,
  wrongAnswerId,
} from './helpers';

const counting = (mode: 'options' | 'keypad', count = 7): Exercise => ({
  ...pickExercise('counting', 'enchanted-forest', 0, (e) => e.params.template === 'counting' && e.params.count === count),
  answerMode: mode,
});
const addition = (mode: 'options' | 'keypad'): Exercise => ({
  ...pickExercise('addition', 'magic-sea', 1, (e) => e.params.template === 'addition' && e.params.a + e.params.b === 9),
  answerMode: mode,
});
const comparison = (): Exercise => ({
  ...pickExercise('comparison', 'floating-islands', 0, (e) => e.params.template === 'comparison' && Math.max(e.params.left, e.params.right) === 10),
  answerMode: 'options',
});

const confirm = (page: Page) => page.getByTestId('confirm');

test.describe('choose, then confirm (RF20)', () => {
  test('changing the selection before sending records the last choice', async ({ page }) => {
    await resumeWithExercise(page, counting('options'));
    await expect(confirm(page)).toBeDisabled();
    const options = page.locator('[data-testid^="option-"]');
    const ids = (await options.evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')!.replace('option-', ''))));
    await page.getByTestId(`option-${ids[0]}`).click();
    await expect(page.getByTestId(`option-${ids[0]}`)).toHaveAttribute('data-state', 'selected');
    await page.getByTestId(`option-${ids[2]}`).click();
    await expect(page.getByTestId(`option-${ids[0]}`)).toHaveAttribute('data-state', 'idle');
    await expect(page.getByTestId(`option-${ids[2]}`)).toHaveAttribute('data-state', 'selected');
    // Chosen, not sent: no feedback and nothing stored.
    await expect(page.getByTestId('feedback')).toHaveCount(0);
    await page.clock.runFor(2 * SECOND);
    expect((await readStore(page)).attempts).toHaveLength(0);
    await confirm(page).click();
    await expect(page.getByTestId('feedback')).toBeVisible();
    await expect.poll(async () => (await readStore(page)).attempts.length).toBe(1);
    expect((await readStore(page)).attempts[0]).toMatchObject({ answerOptionId: ids[2] });
  });

  test('the selected option is told by a star and a word, not only by color', async ({ page }) => {
    await resumeWithExercise(page, counting('options'));
    const first = page.locator('[data-testid^="option-"]').first();
    await first.click();
    await expect(first.locator('[data-icon="selected"]')).toBeVisible();
    await expect(first).toContainText('Elegida');
    await expect(first).toHaveAttribute('aria-pressed', 'true');
  });

  test('comparing: tap a group, change it, then «¡Listo!»', async ({ page }) => {
    await resumeWithExercise(page, comparison());
    await page.getByTestId('option-left').click();
    await page.getByTestId('option-right').click();
    await expect(page.getByTestId('option-left')).toHaveAttribute('data-state', 'idle');
    await expect(page.getByTestId('option-right')).toHaveAttribute('data-state', 'selected');
    await confirm(page).click();
    await expect.poll(async () => (await readStore(page)).attempts.at(-1)?.answerOptionId).toBe('right');
  });

  test('a double tap on «¡Listo!» records exactly one attempt', async ({ page }) => {
    await startActivity(page);
    await chooseAnswer(page, await solutionOptionId(page));
    await expect(confirm(page)).toBeEnabled();
    await confirm(page).dblclick();
    await expect(page.getByTestId('feedback')).toBeVisible();
    await page.clock.runFor(5 * SECOND);
    expect((await readStore(page)).attempts).toHaveLength(1);
  });

  test('«¡Listo!» without a choice sends nothing', async ({ page }) => {
    await startActivity(page);
    await expect(confirm(page)).toBeDisabled();
    await confirm(page).click({ force: true });
    await page.clock.runFor(SECOND);
    expect((await readStore(page)).attempts).toHaveLength(0);
    await expect(page.getByTestId('feedback')).toHaveCount(0);
  });

  test('«¡Listo!» has an icon, text, a name and a touch target of at least 44×44', async ({ page }) => {
    await startActivity(page);
    const button = confirm(page);
    await expect(button).toHaveAccessibleName('¡Listo!');
    await expect(button.locator('svg')).toBeVisible();
    const box = (await button.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  });
});

test.describe('on-screen keypad (RF07)', () => {
  test('type, delete, retype and send: the attempt carries the last number', async ({ page }) => {
    await resumeWithExercise(page, counting('keypad', 7));
    await expect(page.locator('[data-testid^="option-"]')).toHaveCount(0);
    await expect(confirm(page)).toBeDisabled();
    await page.getByTestId('key-1').click();
    await page.getByTestId('key-2').click();
    await page.getByTestId('key-3').click(); // a third digit is ignored
    await expect(page.getByTestId('keypad-display')).toHaveText('12');
    await page.getByTestId('key-delete').click();
    await page.getByTestId('key-delete').click();
    await expect(confirm(page)).toBeDisabled();
    await page.getByTestId('key-8').click();
    await page.getByTestId('key-delete').click();
    await page.getByTestId('key-7').click();
    await expect(page.getByTestId('keypad-display')).toHaveText('7');
    await confirm(page).click();
    await expect(page.getByTestId('feedback')).toContainText('¡Magia!');
    await expect.poll(async () => (await readStore(page)).attempts.at(-1)?.result).toBe('correct');
    expect((await readStore(page)).attempts[0]).toMatchObject({ answerOptionId: 'n7' });
  });

  test('a wrong number is corrected kindly with the solution', async ({ page }) => {
    await resumeWithExercise(page, counting('keypad', 7));
    await chooseAnswer(page, await wrongAnswerId(page));
    await confirmAnswer(page);
    await expect(page.getByTestId('feedback')).toContainText('Casi');
    await expect.poll(async () => (await readStore(page)).attempts.at(-1)?.result).toBe('incorrect');
  });

  test('every key has a name and is at least 44×44 CSS px', async ({ page }) => {
    await resumeWithExercise(page, addition('keypad'));
    for (let d = 0; d <= 9; d++) {
      const key = page.getByTestId(`key-${d}`);
      await expect(key).toHaveAccessibleName(`Número ${d}`);
      const box = (await key.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    await expect(page.getByTestId('key-delete')).toHaveAccessibleName('Borrar');
    const display = (await page.getByTestId('keypad-display').boundingBox())!;
    expect(display.height).toBeGreaterThanOrEqual(44);
  });

  test('reads the number aloud while typing', async ({ page }) => {
    await installFakeVoice(page);
    await resumeWithExercise(page, counting('keypad', 7));
    await page.getByTestId('key-1').click();
    await page.clock.runFor(1500);
    await page.getByTestId('key-2').click();
    await page.clock.runFor(1500);
    const said = await page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken);
    expect(said.slice(-2)).toEqual(['uno. Toca ¡Listo!', 'doce']);
  });
});

test.describe('only touch, no physical keyboard (RF07)', () => {
  test.use({ viewport: TABLET, hasTouch: true, isMobile: true });

  test('a whole counting round, with options and with keypad, by taps alone', async ({ page }) => {
    await page.addInitScript(() => {
      (window as unknown as { __keys: number }).__keys = 0;
      window.addEventListener('keydown', () => void ((window as unknown as { __keys: number }).__keys += 1), true);
    });
    await resumeWithExercise(page, counting('keypad', 9));
    // Keypad: type 9 and send.
    await page.getByTestId('key-9').tap();
    await confirmAnswer(page, true);
    await expect(page.getByTestId('feedback')).toContainText('¡Magia!');
    await page.clock.runFor(2 * SECOND);
    // The following exercises (options at level 1): choose and send, three times.
    for (let i = 0; i < 3; i++) {
      await expect(page.getByTestId('prompt')).toBeVisible();
      await answerCorrectly(page, true);
      await expect(page.getByTestId('feedback')).toBeVisible();
      await page.clock.runFor(2 * SECOND);
    }
    await expect.poll(async () => (await readStore(page)).attempts.length).toBe(4);
    expect((await readStore(page)).attempts.every((a) => a.result === 'correct')).toBe(true);
    expect(await page.evaluate(() => (window as unknown as { __keys: number }).__keys)).toBe(0);
  });
});

test.describe('reloading in the middle of an exercise (RF08, RF20)', () => {
  test('the choice comes back and nothing is duplicated', async ({ page }) => {
    await resumeWithExercise(page, counting('options'));
    const first = page.locator('[data-testid^="option-"]').nth(1);
    const id = await first.getAttribute('data-testid');
    await first.click();
    await expect.poll(async () => ((await readStore(page)).sessions[0] as unknown as { selection?: string }).selection).toBe(id!.replace('option-', ''));
    await page.reload();
    await page.getByTestId('resume').click();
    await expect(page.getByTestId(id!)).toHaveAttribute('data-state', 'selected');
    expect((await readStore(page)).attempts).toHaveLength(0);
    await confirm(page).click();
    await expect(page.getByTestId('feedback')).toBeVisible();
    await page.reload();
    await page.getByTestId('resume').click();
    await page.clock.runFor(SECOND);
    expect((await readStore(page)).attempts).toHaveLength(1);
  });

  test('a typed number comes back after a reload', async ({ page }) => {
    await resumeWithExercise(page, addition('keypad'));
    await page.getByTestId('key-4').click();
    await page.getByTestId('key-2').click();
    await expect.poll(async () => ((await readStore(page)).sessions[0] as unknown as { selection?: string }).selection).toBe('n42');
    await page.reload();
    await page.getByTestId('resume').click();
    await expect(page.getByTestId('keypad-display')).toHaveText('42');
    expect((await readStore(page)).attempts).toHaveLength(0);
  });

  test('pausing keeps the choice', async ({ page }) => {
    await resumeWithExercise(page, counting('options'));
    const first = page.locator('[data-testid^="option-"]').first();
    const id = await first.getAttribute('data-testid');
    await first.click();
    await page.getByTestId('pause').click();
    await page.getByTestId('resume').click();
    await expect(page.getByTestId(id!)).toHaveAttribute('data-state', 'selected');
  });
});

/** The ballerina and the decorated band touch nothing the child reads or taps. */
async function expectClear(page: Page, where: string) {
  const ballerina = (await page.locator('[data-ballerina]').boundingBox())!;
  const targets = [
    page.getByTestId('keypad'),
    page.getByTestId('confirm'),
    page.getByTestId('pause'),
    page.getByTestId('exercise-scene'),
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
  }
}

const CASES: Array<[string, () => Exercise]> = [
  ['counting options', () => counting('options', 10)],
  ['counting keypad', () => counting('keypad', 10)],
  ['addition keypad', () => addition('keypad')],
  ['comparison', comparison],
];

for (const [name, size] of [['1280×800', DESKTOP], ['820×1180', TABLET]] as const) {
  for (const [where, make] of CASES) {
    test(`${where}: everything fits without scrolling and nothing is covered at ${name}`, async ({ page }) => {
      await page.setViewportSize(size);
      await installFakeVoice(page);
      const exercise = make();
      await resumeWithExercise(page, exercise);
      // The tallest state: something chosen (two digits on the keypad).
      if (exercise.answerMode === 'keypad') {
        await page.getByTestId('key-1').click();
        await page.getByTestId('key-0').click();
      } else {
        await page.locator('[data-testid^="option-"]').first().click();
      }
      await expect(confirm(page)).toBeEnabled();
      const targets = [
        page.locator('header'),
        page.getByTestId('prompt'),
        page.getByTestId('exercise-scene'),
        page.getByTestId('confirm'),
        page.getByTestId('pause'),
        ...(await page.locator('[data-testid^="option-"]').all()),
        ...(await page.locator('[data-testid^="key-"]').all()),
        ...(await page.getByTestId('keypad-display').all()),
      ];
      for (const target of targets) {
        const box = (await target.boundingBox())!;
        expect(box.x, where).toBeGreaterThanOrEqual(0);
        expect(box.y, where).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width, where).toBeLessThanOrEqual(size.width);
        expect(box.y + box.height, `${where} reaches the decorated band`).toBeLessThanOrEqual(size.height * 0.8);
      }
      const scroll = await page.evaluate(() => ({
        h: document.documentElement.scrollHeight - document.documentElement.clientHeight,
        w: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      }));
      expect(scroll, `${where} scrolls`).toEqual({ h: 0, w: 0 });
      await expectClear(page, where);
    });
  }
}
