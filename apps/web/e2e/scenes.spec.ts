import { expect, test, type Page } from '@playwright/test';
import {
  DESKTOP,
  SECOND,
  TABLET,
  answerCorrectly,
  answerWrongly,
  confirmAnswer,
  installFakeVoice,
  readStore,
  solutionOptionId,
  startActivity,
} from './helpers';

const template = (page: Page) => page.getByTestId('prompt').getAttribute('data-template');

/** Positions of every object on screen, in order. */
const objectPositions = (page: Page) =>
  page.locator('[data-object]').evaluateAll((els) => els.map((el) => el.getAttribute('transform')));

/** Plays through the exercises until one of the template appears (answering the rest correctly). */
async function advanceTo(page: Page, wanted: string) {
  for (let i = 0; i < 6 && (await template(page)) !== wanted; i++) {
    await answerCorrectly(page);
    await expect(page.getByTestId('feedback')).toBeVisible();
    await page.clock.runFor(2 * SECOND);
    await expect(page.getByTestId('feedback')).toHaveCount(0);
  }
  expect(await template(page)).toBe(wanted);
}

test('an activity answered correctly goes through the templates in turn', async ({ page }) => {
  await startActivity(page);
  const seen: string[] = [];
  for (let i = 0; i < 14; i++) {
    seen.push((await template(page))!);
    await answerCorrectly(page);
    await expect(page.getByTestId('feedback')).toContainText('¡Magia!');
    await page.clock.runFor(2 * SECOND);
    await expect(page.getByTestId('feedback')).toHaveCount(0);
  }
  expect(seen).toEqual([
    'counting', 'comparison', 'addition', 'shapes', 'series', 'letters', 'sounds',
    'counting', 'comparison', 'addition', 'shapes', 'series', 'letters', 'sounds',
  ]);
  await expect.poll(async () => (await readStore(page)).attempts.length).toBe(14);
  expect((await readStore(page)).attempts.every((a) => a.result === 'correct')).toBe(true);
});

test('comparing is answered by tapping a group', async ({ page }) => {
  await startActivity(page);
  await advanceTo(page, 'comparison');
  await expect(page.getByTestId('option-left')).toBeVisible();
  await expect(page.getByTestId('option-right')).toBeVisible();
  const solution = await solutionOptionId(page);
  expect(['left', 'right']).toContain(solution);
  await page.getByTestId(`option-${solution}`).click();
  await confirmAnswer(page);
  await expect(page.getByTestId('feedback')).toContainText('¡Magia!');
  await expect(page.locator('[data-state="chosen-correct"] [data-icon="check"]')).toBeVisible();
  await expect.poll(async () => (await readStore(page)).attempts.at(-1)?.result).toBe('correct');
});

test('a wrong group says which one it was, kindly', async ({ page }) => {
  await startActivity(page);
  await advanceTo(page, 'comparison');
  await answerWrongly(page);
  await expect(page.getByTestId('feedback')).toContainText(/¡Casi! Era el grupo de la (izquierda|derecha)/);
});

test('reloading does not change the scene', async ({ page }) => {
  await startActivity(page);
  await advanceTo(page, 'comparison');
  const before = {
    id: await page.getByTestId('prompt').getAttribute('data-exercise-id'),
    theme: await page.locator('[data-scene]').first().getAttribute('data-scene'),
    objects: await objectPositions(page),
    options: await page.locator('[data-testid^="option-"]').evaluateAll((els) => els.map((e) => e.getAttribute('data-testid'))),
  };
  expect(before.objects.length).toBeGreaterThan(1);
  await solutionOptionId(page); // waits until the exercise is saved
  await page.reload();
  await page.getByTestId('resume').click();
  await expect(page.getByTestId('prompt')).toBeVisible();
  expect(await page.getByTestId('prompt').getAttribute('data-exercise-id')).toBe(before.id);
  expect(await page.locator('[data-scene]').first().getAttribute('data-scene')).toBe(before.theme);
  expect(await objectPositions(page)).toEqual(before.objects);
  expect(
    await page.locator('[data-testid^="option-"]').evaluateAll((els) => els.map((e) => e.getAttribute('data-testid'))),
  ).toEqual(before.options);
});

test('an old saved session without parameters is discarded and the welcome appears', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('assessment-start').waitFor();
  await page.evaluate(async () => {
    const open = indexedDB.open('nubo');
    const db: IDBDatabase = await new Promise((resolve, reject) => {
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('sessions', 'readwrite');
      tx.objectStore('sessions').put({
        id: 'old',
        status: 'in_progress',
        activeMs: 1000,
        currentExercise: {
          id: 'old-ex-0',
          template: 'stub-tap-number',
          version: 1,
          seed: 0,
          prompt: 'Toca el número 1',
          options: [{ id: 'n1', label: '1' }],
          solutionOptionId: 'n1',
        },
        phase: 'presenting',
        exercisesPresented: 1,
        attemptCount: 0,
        pendingAttempt: null,
        unansweredExerciseIds: [],
        startedAt: '2099-01-01T00:00:00.000Z',
        updatedAt: '2099-01-01T00:00:00.000Z',
        completedAt: null,
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  });
  await page.reload();
  await expect(page.getByTestId('start')).toBeVisible();
  await expect(page.getByTestId('prompt')).toHaveCount(0);
});

test.describe('big digits in counting', () => {
  test.use({ viewport: TABLET });
  test('each option is a digit in a control of at least 44×44 px', async ({ page }) => {
    await startActivity(page);
    expect(await template(page)).toBe('counting');
    const options = page.locator('[data-testid^="option-"]');
    await expect(options).toHaveCount(4);
    for (const option of await options.all()) {
      await expect(option).toHaveText(/^\d{1,2}$/);
      const box = (await option.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(await option.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(40);
    }
  });
});

interface Box { x: number; y: number; width: number; height: number }
/**
 * Two objects overlap when the circles that enclose their drawings do: the generators keep the
 * centers at least 2.4 radii apart (D5) and each drawing fits in a circle of 2.2 radii, so a
 * rectangle-only comparison would flag diagonal neighbours that do not touch.
 */
const intersects = (a: Box, b: Box) => {
  const distance = Math.hypot(a.x + a.width / 2 - (b.x + b.width / 2), a.y + a.height / 2 - (b.y + b.height / 2));
  const reach = (Math.max(a.width, a.height) + Math.max(b.width, b.height)) / 2;
  return distance < reach - 0.5;
};

for (const [name, size] of [['1280×800', DESKTOP], ['820×1180', TABLET]] as const) {
  test(`nothing leaves the screen or overlaps in 20 exercises of each template at ${name}`, async ({ page }) => {
    test.setTimeout(360_000);
    await page.setViewportSize(size);
    await installFakeVoice(page); // the speaker button is part of the layout
    await startActivity(page);
    const seen: Record<string, number> = {};
    for (let i = 0; i < 140; i++) {
      const kind = (await template(page))!;
      seen[kind] = (seen[kind] ?? 0) + 1;
      const where = `${kind} #${i}`;

      // Objects: inside their drawing, never touching each other.
      const objects = await page.locator('[data-object]').evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          const s = el.closest('svg')!.getBoundingClientRect();
          return { box: { x: r.x, y: r.y, width: r.width, height: r.height }, scene: { x: s.x, y: s.y, width: s.width, height: s.height } };
        }),
      );
      if (kind === 'shapes' || kind === 'series' || kind === 'letters' || kind === 'sounds') {
        // Shapes: every flag is a big enough button and the flags never touch each other.
        const flags = await page.locator('[data-testid^="option-"]').evaluateAll((els) =>
          els.map((el) => {
            const r = el.getBoundingClientRect();
            return { x: r.x, y: r.y, width: r.width, height: r.height };
          }),
        );
        expect(flags.length, where).toBeGreaterThanOrEqual(3);
        for (const [a, f] of flags.entries()) {
          expect(Math.min(f.width, f.height), `${where} flag ${a} too small`).toBeGreaterThanOrEqual(90);
          for (const [b, g] of flags.entries()) {
            if (b > a) {
              const apart = f.x + f.width <= g.x + 0.5 || g.x + g.width <= f.x + 0.5 || f.y + f.height <= g.y + 0.5 || g.y + g.height <= f.y + 0.5;
              expect(apart, `${where}: flags ${a} and ${b} overlap`).toBe(true);
            }
          }
        }
      } else {
        expect(objects.length, where).toBeGreaterThan(0);
      }
      for (const [a, o] of objects.entries()) {
        expect(o.box.x, `${where} object ${a} left of its scene`).toBeGreaterThanOrEqual(o.scene.x - 0.5);
        expect(o.box.y, `${where} object ${a} above its scene`).toBeGreaterThanOrEqual(o.scene.y - 0.5);
        expect(o.box.x + o.box.width, `${where} object ${a} right of its scene`).toBeLessThanOrEqual(o.scene.x + o.scene.width + 0.5);
        expect(o.box.y + o.box.height, `${where} object ${a} below its scene`).toBeLessThanOrEqual(o.scene.y + o.scene.height + 0.5);
        for (const [b, other] of objects.entries()) {
          if (b > a) expect(intersects(o.box, other.box), `${where}: objects ${a} and ${b} overlap`).toBe(false);
        }
      }

      // Everything the child sees stays inside the window, above the decorated band, with no scrolling.
      // Each skill gets a wrong answer (the tallest state: feedback and Pause visible), then a right one,
      // and so on. Answering everything wrongly would make the adaptation recover counting in every turn
      // and the seven templates would stop alternating. With this pattern (a whole turn of the seven wrong, then a
      // whole turn right) no window of five answers of a skill has fewer than two hits, so the rotation stays the same.
      if (Math.floor(i / 7) % 2 === 0) await answerWrongly(page);
      else await answerCorrectly(page);
      await expect(page.getByTestId('feedback')).toBeVisible();
      const targets = [
        page.locator('header'),
        page.getByTestId('prompt'),
        page.getByTestId('exercise-scene'),
        page.getByTestId('feedback'),
        page.getByTestId('pause'),
        ...(await page.locator('[data-testid^="option-"]').all()),
      ];
      for (const target of targets) {
        const box = (await target.boundingBox())!;
        expect(box.x, where).toBeGreaterThanOrEqual(0);
        expect(box.y, where).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width, where).toBeLessThanOrEqual(size.width);
        expect(box.y + box.height, `${where} reaches the decorated band`).toBeLessThanOrEqual(size.height * 0.8);
      }
      const scrolls = await page.evaluate(
        () => document.documentElement.scrollHeight > document.documentElement.clientHeight,
      );
      expect(
        scrolls,
        `${where} needs scrolling: ${JSON.stringify(
          await page.evaluate(() => ({
            scroll: document.documentElement.scrollHeight,
            client: document.documentElement.clientHeight,
            screen: document.querySelector('main')!.getBoundingClientRect().height,
          })),
        )}`,
      ).toBe(false);

      await page.clock.runFor(2 * SECOND);
      await expect(page.getByTestId('feedback')).toHaveCount(0);
    }
    expect(seen).toEqual({ counting: 20, comparison: 20, addition: 20, shapes: 20, series: 20, letters: 20, sounds: 20 });
  });
}
