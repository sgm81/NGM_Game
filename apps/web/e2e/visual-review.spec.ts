import { test } from '@playwright/test';
import { DESKTOP, SECOND, TABLET, answerCorrectly, answerWrongly, startActivity } from './helpers';

/**
 * Takes review screenshots of the six child screens (D10). They are not compared pixel by pixel:
 * CI uploads them as an artifact so a person reviews the look on every pull request.
 */
const SIZES = [
  ['tablet-vertical', TABLET],
  ['escritorio', DESKTOP],
] as const;

for (const [sizeName, size] of SIZES) {
  test(`visual review screenshots (${sizeName})`, async ({ page }) => {
    await page.setViewportSize(size);
    const shot = (name: string) =>
      page.screenshot({ path: `test-results/visual/${sizeName}-${name}.png`, animations: 'disabled' });

    await startActivity(page);
    await page.evaluate(() => document.fonts.ready);
    await page.getByTestId('pause').click();
    await shot('4-pausa');
    await page.getByTestId('resume').click();
    await page.clock.runFor(300 * SECOND); // half of the star trail is lit
    await shot('2-ejercicio');
    await answerCorrectly(page);
    await page.clock.runFor(150);
    await shot('3a-acierto');
    await page.clock.runFor(2 * SECOND);
    await answerWrongly(page);
    await page.clock.runFor(150);
    await shot('3b-error');
    await page.clock.runFor(600 * SECOND);
    await page.getByTestId('finished').waitFor();
    await shot('5-fin');
  });

  test(`visual review: welcome screen (${sizeName})`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    await page.getByTestId('start').waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `test-results/visual/${sizeName}-1-inicio.png`, animations: 'disabled' });
  });
}
