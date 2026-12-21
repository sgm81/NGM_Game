import { test } from '@playwright/test';
import { DESKTOP, TABLET } from './helpers';
import { answers, session } from './family-helpers';
import { seedStoreMany } from './points-helpers';
import { enterWorld, openDoneDay } from './world-helpers';

/** Review screenshots of the circus corner: the way in, playing with a costume, the warning, the goodbye and the closed screen (not compared). */
const SIZES = [
  ['tablet-vertical', TABLET],
  ['escritorio', DESKTOP],
] as const;

test.use({ timezoneId: 'Europe/Madrid' });
const MIN = 60_000;

for (const [sizeName, size] of SIZES) {
  test(`visual review: circus corner (${sizeName})`, async ({ page }) => {
    await page.setViewportSize(size);
    await openDoneDay(page);
    await page.evaluate(() => document.fonts.ready);
    const shot = (name: string) => page.screenshot({ path: `test-results/visual/${sizeName}-mundo-${name}.png`, animations: 'disabled' });

    // an earlier practice day, so that the costume below is paid for
    await seedStoreMany(page, 'sessions', [session('earlier', '2026-03-03T09:10:00.000Z', 600_000, 20)]);
    await seedStoreMany(page, 'attempts', answers('addition', 1, Array<boolean>(20).fill(true), 'earlier', '2026-03-03T09:00:00.000Z'));
    await seedStoreMany(page, 'purchases', [
      { id: 'p1', learnerId: 'local', itemId: 'tutu-violet', price: 10, at: '2026-03-04T09:20:00.000Z' },
      { id: 'p2', learnerId: 'local', itemId: 'slippers-gold', price: 12, at: '2026-03-04T09:21:00.000Z' },
      { id: 'p3', learnerId: 'local', itemId: 'hair-flowers', price: 25, at: '2026-03-04T09:22:00.000Z' },
      { id: 'p4', learnerId: 'local', itemId: 'bow-mint', price: 8, at: '2026-03-04T09:23:00.000Z' },
    ]);
    await seedStoreMany(page, 'wardrobe', [
      { learnerId: 'local', equipped: { tutu: 'tutu-violet', slippers: 'slippers-gold', hair: 'hair-flowers', bow: 'bow-mint' } },
    ]);
    await page.reload();
    await page.getByTestId('finished').waitFor();
    await shot('0-final-con-acceso');
    await page.getByTestId('start-another').click();
    await page.getByTestId('start').waitFor();
    await shot('1-bienvenida-con-acceso');

    await enterWorld(page);
    await page.evaluate(() => document.fonts.ready);
    await shot('2-jugando');
    await page.getByTestId('world-ballerina').click();
    await page.clock.runFor(1000); // the spin is over
    await page.getByTestId('world-ballerina').click(); // arms up
    await page.getByTestId('world-nubo').click();
    await page.getByTestId('world-prop-bell').click();
    await page.clock.runFor(300);
    await page.screenshot({ path: `test-results/visual/${sizeName}-mundo-3-tocando.png` });
    await page.clock.runFor(2 * MIN + 30_000);
    await page.clock.runFor(2 * MIN + 10_000);
    await page.getByTestId('world-winding').waitFor();
    await shot('4-aviso');
    await page.clock.runFor(MIN);
    await page.getByTestId('world-goodbye').waitFor();
    await shot('5-despedida');
    await page.getByTestId('world-back').click();
    await page.getByTestId('start').waitFor();

    // second visit uses the rest of the day; then the circus rests
    await enterWorld(page);
    await page.clock.runFor(5 * MIN + 10_000);
    await page.getByTestId('world-goodbye').waitFor();
    await page.getByTestId('world-back').click();
    await page.getByTestId('world-link').click();
    await page.getByTestId('world-link-hint').waitFor();
    await shot('6-bienvenida-circo-cerrado-por-hoy');
  });

  test(`visual review: circus corner locked (${sizeName})`, async ({ page }) => {
    await page.setViewportSize(size);
    await openDoneDay(page, { done: false });
    await page.getByTestId('world-link').click();
    await page.getByTestId('world-link-hint').waitFor();
    await page.screenshot({ path: `test-results/visual/${sizeName}-mundo-7-bienvenida-cerrado.png`, animations: 'disabled' });
    await page.evaluate(() => {
      window.location.hash = '#/mundo';
    });
    await page.clock.runFor(500);
    await page.getByTestId('world-closed').waitFor();
    await page.screenshot({ path: `test-results/visual/${sizeName}-mundo-8-cerrado.png`, animations: 'disabled' });
  });
}
