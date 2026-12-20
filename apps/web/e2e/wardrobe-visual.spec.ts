import { expect, test } from '@playwright/test';
import { DESKTOP, TABLET, gotoPractice, startActivity } from './helpers';
import { answerGate, answers, seedMany, session } from './family-helpers';
import { seedStoreMany } from './points-helpers';

/** Review screenshots of the dressing room, the costume on the activity screens and the ledger (not compared). */
const SIZES = [
  ['tablet-vertical', TABLET],
  ['escritorio', DESKTOP],
] as const;

test.use({ timezoneId: 'Europe/Madrid' });

for (const [sizeName, size] of SIZES) {
  test(`visual review: dressing room and stars (${sizeName})`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.clock.install({ time: new Date('2026-03-06T11:00:00Z') });
    await gotoPractice(page);
    await page.evaluate(() => document.fonts.ready);
    const shot = (name: string) => page.screenshot({ path: `test-results/visual/${sizeName}-camerino-${name}.png`, animations: 'disabled' });

    // Three finished activities: 3×(14 answers + 11 first tries + 5) = 90 stars, then five purchases (85).
    await seedMany(page, 'sessions', [
      session('a', '2026-03-04T10:10:00.000Z', 600_000, 14),
      session('b', '2026-03-05T17:10:00.000Z', 600_000, 14),
      session('c', '2026-03-06T09:10:00.000Z', 600_000, 14),
    ]);
    await seedMany(page, 'attempts', [
      ...answers('counting', 1, [true, true, true, false, true, true, true, true, true, false, true, true, false, true], 'a', '2026-03-04T10:00:00.000Z'),
      ...answers('comparison', 1, [true, true, false, true, true, true, false, true, true, true, true, false, true, true], 'b', '2026-03-05T17:00:00.000Z'),
      ...answers('addition', 1, [true, true, true, false, true, true, true, true, true, false, true, true, false, true], 'c', '2026-03-06T09:00:00.000Z'),
    ]);
    await page.reload();
    await page.getByTestId('screen').waitFor();
    await page.screenshot({ path: `test-results/visual/${sizeName}-camerino-0-final-con-estrellas.png`, animations: 'disabled' });

    await page.evaluate(() => {
      window.location.hash = '#/camerino';
    });
    await page.clock.runFor(500);
    await page.getByTestId('wardrobe').waitFor();
    await page.evaluate(() => document.fonts.ready);
    await shot('1-sin-nada-puesto');
    await page.getByTestId('item-tutu-violet').click();
    await page.getByTestId('item-hair-flowers').click();
    await page.getByTestId('item-slippers-gold').click();
    await page.getByTestId('item-bow-mint').click();
    await expect(page.getByTestId('item-bow-mint')).toHaveAttribute('data-state', 'worn');
    await page.getByTestId('item-crown-tiara').click();
    await expect(page.getByTestId('item-crown-tiara')).toHaveAttribute('data-state', 'worn');
    await shot('2-con-atuendo');
    await page.getByTestId('item-crown-star').click(); // not enough stars left: gentle message
    await expect(page.getByTestId('wardrobe-message')).toContainText('faltan');
    await shot('3-mensaje-sin-saldo');
    await page.getByTestId('wardrobe-area').evaluate((el) => el.scrollTo(0, el.scrollHeight));
    await shot('4-final-de-la-lista');
    await page.getByTestId('wardrobe-back').click();
    await page.getByTestId('finished').waitFor();
    await page.screenshot({ path: `test-results/visual/${sizeName}-camerino-5-fin-con-atuendo.png`, animations: 'disabled' });
    await page.getByTestId('horizon').screenshot({ path: `test-results/visual/${sizeName}-camerino-bailarina-vestida.png`, animations: 'disabled' });
    await page.locator('[data-mascot]').screenshot({ path: `test-results/visual/${sizeName}-camerino-nubo-vestido.png`, animations: 'disabled' });

    await page.getByTestId('start-another').click();
    await page.getByTestId('start').click();
    await page.getByTestId('prompt').waitFor();
    await page.screenshot({ path: `test-results/visual/${sizeName}-camerino-6-ejercicio-con-atuendo.png`, animations: 'disabled' });

    await page.evaluate(() => {
      window.location.hash = '#/familia/estrellas';
    });
    await page.clock.runFor(500);
    await page.getByTestId('gate').waitFor();
    await answerGate(page, true);
    await page.getByTestId('ledger').waitFor();
    await shot('7-panel-estrellas');
  });
}
