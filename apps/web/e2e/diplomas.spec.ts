import { expect, test, type Page } from '@playwright/test';
import {
  DESKTOP, SECOND, TABLET, answerCorrectly, answerWrongly, installFakeVoice, installPausedClock, settleVoice, spoken, startActivity,
} from './helpers';
import { answerGate, answers, seedMany, session } from './family-helpers';
import { gotoPractice } from './helpers';

const NEW_DIPLOMA = '¡Tienes un diploma nuevo!';

/** Three right and one wrong answer, then the ten minutes run out: the first completed activity earns a diploma. */
async function finishActivity(page: Page) {
  for (let i = 0; i < 3; i++) {
    await answerCorrectly(page);
    await page.clock.runFor(2 * SECOND);
  }
  await answerWrongly(page);
  await page.clock.runFor(2 * SECOND);
  await page.clock.runFor(600 * SECOND);
  await page.getByTestId('finished').waitFor();
}

async function openHash(page: Page, hash: string) {
  await page.evaluate((h) => {
    window.location.hash = h;
  }, hash);
  await page.clock.runFor(500); // the lazily loaded layer is revealed by a timer; the test clock is frozen
}

test.describe('diplomas (RF16)', () => {
  test('finishing the first activity earns a diploma: shown, spoken once, and seen again after a reload without the voice', async ({ page }) => {
    await installFakeVoice(page);
    await startActivity(page);
    await finishActivity(page);
    const box = page.getByTestId('new-diplomas');
    await expect(box).toBeVisible();
    await expect(page.getByTestId('new-diploma')).toHaveCount(1);
    await expect(page.getByTestId('diplomas-link-count')).toHaveText('1');
    await settleVoice(page, 1200);
    expect((await spoken(page)).filter((t) => t === NEW_DIPLOMA)).toHaveLength(1);

    await page.reload();
    await expect(page.getByTestId('new-diploma')).toHaveCount(1);
    await settleVoice(page, 600);
    expect((await spoken(page)).filter((t) => t === NEW_DIPLOMA)).toHaveLength(0);
  });

  test('with the sound off the diploma shows but nothing is said', async ({ page }) => {
    await installFakeVoice(page);
    await installPausedClock(page);
    await page.getByTestId('sound-toggle').click();
    await page.getByTestId('start').click();
    await expect(page.getByTestId('prompt')).toBeVisible();
    await finishActivity(page);
    await expect(page.getByTestId('new-diploma')).toHaveCount(1);
    await settleVoice(page, 1200);
    expect((await spoken(page)).filter((t) => t === NEW_DIPLOMA)).toHaveLength(0);
  });

  test('the child sees her diplomas in the gallery, earned in colour and pending as silhouettes', async ({ page }) => {
    await startActivity(page);
    await finishActivity(page);
    await page.getByTestId('diplomas-link').click();
    await page.clock.runFor(500);
    await expect(page.getByTestId('diplomas')).toBeVisible();
    await expect(page.locator('[data-testid="gallery-item"][data-state="earned"]')).toHaveCount(1);
    await expect(page.locator('[data-testid="gallery-item"][data-state="pending"]')).toHaveCount(18);
    await expect(page.getByTestId('gallery-count').first()).toHaveText('1 de 15');
    await expect(page.getByTestId('gallery-lectura').getByTestId('gallery-count')).toHaveText('0 de 4');
    await page.getByTestId('diplomas-back').click();
    await expect(page.getByTestId('finished')).toBeVisible();
  });

  test('there is no way to the gallery during an exercise, and typing the address pauses it', async ({ page }) => {
    await startActivity(page);
    await expect(page.locator('a[href="#/diplomas"]')).toHaveCount(0);
    await page.clock.runFor(100 * SECOND);
    await openHash(page, '#/diplomas');
    await expect(page.getByTestId('diplomas')).toBeVisible();
    await page.clock.runFor(120 * SECOND);
    await page.getByTestId('diplomas-back').click();
    await expect(page.getByTestId('resume')).toBeVisible();
    await expect(page.getByTestId('remaining')).toContainText('08:20');
    await expect(page.locator('a[href="#/diplomas"]')).toHaveCount(0);
  });

  test('the family panel groups diplomas and resources by subject', async ({ page }) => {
    await startActivity(page);
    await finishActivity(page);
    await openHash(page, '#/familia/diplomas');
    await page.getByTestId('gate').waitFor();
    await answerGate(page, true);
    await expect(page.getByTestId('diplomas-summary')).toHaveText('Matemáticas: 1 de 15 diplomas');
    await expect(page.getByTestId('subject-matematicas')).toHaveAttribute('aria-current', 'page');
    const first = page.locator('[data-testid="diploma-row"][data-milestone="actividades:1"]');
    await expect(first).toContainText('Conseguido el');
    await expect(first).toContainText('2026');
    await expect(page.locator('[data-testid="diploma-row"][data-milestone="actividades:5"]')).toContainText('Avance: 1 de 5');

    await page.getByTestId('tab-recursos').click();
    await expect(page.getByTestId('resources-view')).toBeVisible();
    await expect(page.getByTestId('subject-matematicas')).toHaveAttribute('href', '#/familia/recursos/matematicas');
    const guide = page.locator('[data-testid="guide"][data-objective="counting-1"]');
    await guide.locator('summary').click();
    await expect(guide).toContainText('Cómo ayudar en casa');
    await expect(guide).toContainText('Contad juntos cosas del día a día');
    await expect(page.getByTestId('resources-view').locator('a[href^="http"], iframe, video, img')).toHaveCount(0);
    await page.getByTestId('tab-diplomas').click();
    await expect(page.getByTestId('diplomas-summary')).toBeVisible();
  });
});

for (const [name, size] of [['1280×800', DESKTOP], ['820×1180', TABLET]] as const) {
  test(`the finish screen with a new diploma does not scroll or touch the ballerina at ${name}`, async ({ page }) => {
    await page.setViewportSize(size);
    await startActivity(page);
    await finishActivity(page);
    await expect(page.getByTestId('new-diploma')).toHaveCount(1);
    await page.clock.runFor(2 * SECOND);
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= document.documentElement.clientHeight)).toBe(true);
    const ballerina = (await page.locator('[data-ballerina]').boundingBox())!;
    for (const id of ['finished', 'new-diplomas', 'diplomas-link', 'wardrobe-link', 'start-another']) {
      const b = (await page.getByTestId(id).first().boundingBox())!;
      const overlaps =
        ballerina.x < b.x + b.width && ballerina.x + ballerina.width > b.x &&
        ballerina.y < b.y + b.height && ballerina.y + ballerina.height > b.y;
      expect(overlaps, `${id} overlaps the ballerina`).toBe(false);
    }
    await page.screenshot({ path: `test-results/visual/diplomas-${size.width}-final.png`, animations: 'disabled' });

    await page.getByTestId('diplomas-link').click();
    await page.clock.runFor(500);
    await page.getByTestId('diplomas').waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `test-results/visual/diplomas-${size.width}-galeria.png`, animations: 'disabled' });
    await page.getByTestId('diplomas-back').click();

    await openHash(page, '#/familia/diplomas');
    await page.getByTestId('gate').waitFor();
    await answerGate(page, true);
    await page.getByTestId('diplomas-view').waitFor();
    await page.screenshot({ path: `test-results/visual/diplomas-${size.width}-panel.png`, animations: 'disabled' });
    await page.getByTestId('tab-recursos').click();
    await page.locator('[data-testid="guide"]').first().locator('summary').click();
    await page.screenshot({ path: `test-results/visual/diplomas-${size.width}-recursos.png`, animations: 'disabled' });
  });
}

for (const [name, size] of [['1280', DESKTOP], ['820', TABLET]] as const) {
  test(`visual review: every diploma earned (${name})`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.clock.install({ time: new Date('2026-03-12T11:00:00Z') });
    await gotoPractice(page);
    const days = Array.from({ length: 10 }, (_, i) => `2026-03-${String(i + 1).padStart(2, '0')}T10:10:00.000Z`);
    await seedMany(page, 'sessions', days.map((d, i) => session(`s${i}`, d, 600_000, 5)));
    const skills = ['counting', 'comparison', 'addition'] as const;
    await seedMany(
      page,
      'attempts',
      skills.flatMap((skill, i) => ([1, 2] as const).flatMap((level, j) => answers(skill, level, [true, true, true, true, true], `s${i * 2 + j}`, days[i * 2 + j]!.replace('10:10', '10:00')))),
    );
    await page.reload();
    await page.getByTestId('screen').waitFor();
    await page.evaluate(() => {
      window.location.hash = '#/diplomas';
    });
    await page.clock.runFor(500);
    await expect(page.locator('[data-testid="gallery-item"][data-state="earned"]')).toHaveCount(11);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `test-results/visual/diplomas-${name}-todos.png`, animations: 'disabled' });
  });
}
