import { expect, test } from '@playwright/test';
import { DESKTOP, TABLET, gotoPractice } from './helpers';
import { answers, openFamily, seedMany, session } from './family-helpers';

/** Review screenshots of the family panel (CI uploads them with the others; they are not compared). */
const SIZES = [
  ['tablet-vertical', TABLET],
  ['escritorio', DESKTOP],
] as const;

test.use({ timezoneId: 'Europe/Madrid' });

for (const [sizeName, size] of SIZES) {
  test(`visual review: family panel (${sizeName})`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.clock.install({ time: new Date('2026-03-06T11:00:00Z') });
    await gotoPractice(page);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `test-results/visual/${sizeName}-familia-0-enlace.png`, animations: 'disabled' });
    await seedMany(page, 'sessions', [
      session('m', '2026-03-02T10:10:00.000Z', 600_000, 12),
      session('w1', '2026-03-04T09:10:00.000Z', 300_000, 8),
      session('w2', '2026-03-04T17:10:00.000Z', 120_000, 5),
      session('f', '2026-02-27T09:10:00.000Z', 600_000, 15),
    ]);
    await seedMany(page, 'attempts', [
      ...answers('counting', 1, [true, true, true, false, true, true, true, true, true, false, true, true], 'm', '2026-03-02T10:00:00.000Z'),
      ...answers('counting', 1, [true, true, true, true, true, true, true, true], 'w1', '2026-03-04T09:00:00.000Z', 1),
      ...answers('addition', 1, [false, true, true, false, true], 'w2', '2026-03-04T17:00:00.000Z', 1),
      ...answers('comparison', 1, [true, false, false, false, false], 'f', '2026-02-27T09:00:00.000Z', 1),
    ]);
    await seedMany(page, 'assessment-attempts', [
      ...answers('counting', 1, [true, true, true], 'seeded-assessment', '2026-01-01T09:40:00.000Z', 1),
      ...answers('comparison', 1, [true, false, true], 'seeded-assessment', '2026-01-01T09:42:00.000Z', 2),
    ]);
    await page.reload();
    await page.getByTestId('screen').waitFor();
    const shot = (name: string) =>
      page.screenshot({ path: `test-results/visual/${sizeName}-familia-${name}.png`, animations: 'disabled' });

    await page.evaluate(() => {
      window.location.hash = '#/familia/progreso';
    });
    await page.getByTestId('gate').waitFor();
    await page.evaluate(() => document.fonts.ready);
    await shot('1-pregunta');
    await page.getByTestId('gate-input').fill('1');
    await page.getByTestId('gate-submit').click();
    await shot('2-pregunta-error');
    await page.getByTestId('family-back').click();
    await openFamily(page, 'progreso');
    await page.getByTestId('progress-view').waitFor();
    await shot('3-progreso');
    await page.getByTestId('tab-calendario').click();
    await page.getByTestId('calendar-view').waitFor();
    await page.getByTestId('day-2026-03-04').click();
    await shot('4-calendario-mes');
    await page.getByTestId('day-2026-03-05').click();
    await shot('5-calendario-dia-vacio');
    await page.getByTestId('view-week').click();
    await page.getByTestId('day-2026-03-02').click();
    await shot('6-calendario-semana');
    await expect(page.getByTestId('day-detail')).toBeVisible();
  });
}
