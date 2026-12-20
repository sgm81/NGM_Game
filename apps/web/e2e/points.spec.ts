import { expect, test, type Page } from '@playwright/test';
import { CATALOG } from '@nubo/points-engine';
import {
  DESKTOP,
  SECOND,
  TABLET,
  gotoPractice,
  readStore,
  startActivity,
} from './helpers';
import { answerGate } from './family-helpers';
import { finishActivityWith12Stars, openCamerino, readAll, seedStoreMany } from './points-helpers';

const balance = (page: Page) => page.getByTestId('wardrobe-balance-number');
const legs = (page: Page) => page.locator('[data-testid="horizon"] [data-part="legs"]');

test.describe('stars and the dressing room (RF15)', () => {
  test('finishing an activity adds the stars: 1 per answer, 1 more at the first try and 5 for the activity', async ({ page }) => {
    await finishActivityWith12Stars(page);
    const store = await readStore(page);
    const right = (store.attempts as Array<{ result: string }>).filter((a) => a.result === 'correct').length;
    expect(store.attempts).toHaveLength(4);
    expect(right).toBe(3);
    await expect(page.getByTestId('stars-earned')).toHaveText('Has ganado 12 estrellas.');
    await expect(page.getByTestId('stars-balance')).toHaveText('Ahora tienes 12 estrellas.');
    await expect(page.getByTestId('wardrobe-link-balance')).toHaveText('12');
  });

  test('buying reduces the balance, equips the item and it shows on the activity screens', async ({ page }) => {
    await finishActivityWith12Stars(page);
    await openCamerino(page);
    await expect(balance(page)).toHaveText('12');
    await page.getByTestId('item-slippers-violet').click(); // 8 stars
    await expect(balance(page)).toHaveText('4');
    await expect(page.getByTestId('item-slippers-violet')).toHaveAttribute('data-state', 'worn');
    await expect(page.getByTestId('wardrobe-message')).toContainText('Conseguido');
    await expect(page.getByTestId('wardrobe-message')).toContainText('Zapatillas violeta');
    const purchases = await readAll<{ itemId: string; price: number }>(page, 'purchases');
    expect(purchases.map((p) => [p.itemId, p.price])).toEqual([['slippers-violet', 8]]);

    await page.getByTestId('wardrobe-back').click();
    await expect(page.getByTestId('finished')).toBeVisible();
    expect(await legs(page).evaluate((el) => el.innerHTML.includes('var(--color-dusk-2)'))).toBe(true);
    await expect(page.getByTestId('wardrobe-link-balance')).toHaveText('4');

    await page.getByTestId('start-another').click();
    await page.getByTestId('start').click();
    await expect(page.getByTestId('prompt')).toBeVisible();
    expect(await legs(page).evaluate((el) => el.innerHTML.includes('var(--color-dusk-2)'))).toBe(true);
  });

  test('a purchase without enough stars is not recorded and shows the gentle message', async ({ page }) => {
    await finishActivityWith12Stars(page);
    await openCamerino(page);
    await page.getByTestId('item-crown-tiara').click(); // 30 stars
    const message = page.getByTestId('wardrobe-message');
    await expect(message).toContainText('Aún te faltan 18 estrellas. ¡Con otra actividad lo consigues!');
    await expect(message).toHaveAttribute('role', 'status');
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(balance(page)).toHaveText('12');
    await expect(page.getByTestId('item-crown-tiara')).toHaveAttribute('data-state', 'buy');
    expect(await readAll(page, 'purchases')).toEqual([]);
    expect(await readAll(page, 'wardrobe')).toEqual([]);
    // still usable: something affordable can be bought right after
    await page.getByTestId('item-bow-mint').click(); // 8
    await expect(balance(page)).toHaveText('4');
    expect(await readAll(page, 'purchases')).toHaveLength(1);
  });

  test('a double tap charges once', async ({ page }) => {
    await finishActivityWith12Stars(page);
    await openCamerino(page);
    await page.getByTestId('item-tutu-violet').dblclick(); // 10
    await expect(balance(page)).toHaveText('2');
    expect(await readAll(page, 'purchases')).toHaveLength(1);
  });

  test('the family ledger shows day, concept, variation and balance, newest first', async ({ page }) => {
    await finishActivityWith12Stars(page);
    await openCamerino(page);
    await page.getByTestId('item-slippers-violet').click();
    await expect(balance(page)).toHaveText('4');
    await page.getByTestId('wardrobe-back').click();
    await page.evaluate(() => {
      window.location.hash = '#/familia/estrellas';
    });
    await page.clock.runFor(500);
    await page.getByTestId('gate').waitFor();
    await answerGate(page, true);
    await expect(page.getByTestId('panel-balance')).toHaveText('4 estrellas');
    const rows = page.getByTestId('ledger-row');
    await expect(rows).toHaveCount(3);
    await expect(rows.nth(0).getByTestId('ledger-concept')).toHaveText('Compra: Zapatillas violeta');
    await expect(rows.nth(0).getByTestId('ledger-delta')).toContainText('−8');
    await expect(rows.nth(0).getByTestId('ledger-balance')).toHaveText('4');
    await expect(rows.nth(1).getByTestId('ledger-concept')).toHaveText('Actividad de 10 minutos completada');
    await expect(rows.nth(1).getByTestId('ledger-delta')).toContainText('+5');
    await expect(rows.nth(1).getByTestId('ledger-balance')).toHaveText('12');
    await expect(rows.nth(2).getByTestId('ledger-concept')).toContainText('4 respondidos, 3 aciertos a la primera');
    await expect(rows.nth(2).getByTestId('ledger-delta')).toContainText('+7');
    await expect(rows.nth(2).getByTestId('ledger-balance')).toHaveText('7');
    await expect(rows.nth(0).getByTestId('ledger-day')).toContainText('2026');
    // read only
    await expect(page.getByTestId('stars-view').locator('button, input, a')).toHaveCount(0);
  });

  test('reloading never counts the stars twice, and keeps what is worn', async ({ page }) => {
    await finishActivityWith12Stars(page);
    await openCamerino(page);
    await page.getByTestId('item-slippers-violet').click();
    await expect(balance(page)).toHaveText('4');
    await page.reload();
    await expect(page.getByTestId('finished')).toBeVisible();
    await expect(page.getByTestId('wardrobe-link-balance')).toHaveText('4');
    await expect(page.getByTestId('stars-earned')).toHaveText('Has ganado 12 estrellas.');
    expect(await legs(page).evaluate((el) => el.innerHTML.includes('var(--color-dusk-2)'))).toBe(true);
    await page.reload();
    await expect(page.getByTestId('wardrobe-link-balance')).toHaveText('4');
  });

  test('there is no way into the dressing room during an exercise, and typing the address pauses it', async ({ page }) => {
    await startActivity(page);
    await expect(page.locator('a[href="#/camerino"]')).toHaveCount(0);
    await page.clock.runFor(100 * SECOND);
    await page.evaluate(() => {
      window.location.hash = '#/camerino';
    });
    await page.clock.runFor(500);
    await expect(page.getByTestId('wardrobe')).toBeVisible();
    await page.clock.runFor(120 * SECOND);
    await page.getByTestId('wardrobe-back').click();
    await expect(page.getByTestId('resume')).toBeVisible();
    await expect(page.getByTestId('remaining')).toContainText('08:20');
    await expect(page.locator('a[href="#/camerino"]')).toHaveCount(0); // no link while paused either
  });

  test('the welcome offers the dressing room, with no stars yet', async ({ page }) => {
    await gotoPractice(page);
    await expect(page.getByTestId('wardrobe-link')).toBeVisible();
    await expect(page.getByTestId('wardrobe-link-balance')).toHaveText('0');
  });
});

for (const [name, size] of [
  ['1280×800', DESKTOP],
  ['820×1180', TABLET],
] as const) {
  test.describe(`layout with everything worn at ${name}`, () => {
    test.use({ viewport: size });

    test('the dressing room fits and the characters never cover the content', async ({ page }) => {
      await gotoPractice(page);
      const everything = Object.fromEntries(
        (['tutu', 'hair', 'slippers', 'bow', 'crown'] as const).map((slot) => [slot, CATALOG.find((i) => i.slot === slot)!.id]),
      );
      await seedStoreMany(
        page,
        'purchases',
        Object.values(everything).map((itemId, i) => ({ id: `p${i}`, learnerId: 'local', itemId, price: 1, at: '2026-01-01T09:00:00.000Z' })),
      );
      await seedStoreMany(page, 'wardrobe', [{ learnerId: 'local', equipped: everything }]);
      await page.reload();
      await page.getByTestId('start').waitFor();

      // welcome: ballerina inside the band, clear of the content
      const ballerina = (await page.locator('[data-ballerina]').boundingBox())!;
      expect(ballerina.y).toBeGreaterThanOrEqual(size.height * 0.8 - 1);
      expect(ballerina.y + ballerina.height).toBeLessThanOrEqual(size.height + 1);
      const mascot = (await page.getByTestId('mascot').boundingBox())!;
      const zone = (await page.getByTestId('mascot-zone').boundingBox())!;
      expect(mascot.x).toBeGreaterThanOrEqual(zone.x - 1);
      expect(mascot.x + mascot.width).toBeLessThanOrEqual(zone.x + zone.width + 1);
      await expect(page.locator('[data-testid="horizon"] [data-part^="hair-"]')).toHaveCount(1);
      await expect(page.locator('[data-mascot] [data-part="tiara"], [data-mascot] [data-part="crown-star"]')).toHaveCount(1);

      await page.getByTestId('wardrobe-link').click();
      await expect(page.getByTestId('wardrobe')).toBeVisible();
      for (const item of CATALOG) await expect(page.getByTestId(`item-${item.id}`)).toHaveAttribute('data-state', /worn|owned|buy/);
      const area = page.getByTestId('wardrobe-area');
      const overflow = await area.evaluate((el) => el.scrollWidth - el.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      const sizes = await page.locator('[data-testid^="item-"]').evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          return { w: r.width, h: r.height };
        }),
      );
      expect(sizes).toHaveLength(CATALOG.length);
      for (const s of sizes) {
        expect(s.w).toBeGreaterThanOrEqual(44);
        expect(s.h).toBeGreaterThanOrEqual(44);
      }
      const back = (await page.getByTestId('wardrobe-back').boundingBox())!;
      expect(back.height).toBeGreaterThanOrEqual(44);
    });

    test('the ledger of a long history fits without horizontal overflow', async ({ page }) => {
      await gotoPractice(page);
      const sessions = Array.from({ length: 12 }, (_, i) => ({
        id: `long-${i}`, status: 'completed', activeMs: 600000, currentExercise: null, phase: null, exercisesPresented: 3, attemptCount: 3,
        pendingAttempt: null, unansweredExerciseIds: [], startedAt: `2026-02-${10 + i}T10:00:00.000Z`, updatedAt: `2026-02-${10 + i}T10:10:00.000Z`,
        completedAt: `2026-02-${10 + i}T10:10:00.000Z`,
      }));
      await seedStoreMany(page, 'sessions', sessions);
      await page.reload();
      await page.getByTestId('screen').waitFor();
      await page.goto('/#/familia/estrellas');
      await page.getByTestId('gate').waitFor();
      await answerGate(page, true);
      await expect(page.getByTestId('ledger-row')).toHaveCount(12);
      const overflow = await page.evaluate(() => {
        const el = document.querySelector('[data-testid="family-area"]')!;
        return el.scrollWidth - el.clientWidth;
      });
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}
