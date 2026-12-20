import { expect, test, type Page } from '@playwright/test';
import { answerCorrectly, gotoPractice, readStore } from './helpers';

/**
 * Waits until the service worker has precached the app and controls the page.
 * `clientsClaim` usually hands control over within a moment, but on a busy CI runner the
 * claim can miss the page: then a reload (still online) is what makes it controlled.
 */
async function waitForServiceWorker(page: Page) {
  await page.evaluate(() => navigator.serviceWorker.ready);
  const controlled = () => page.evaluate(() => navigator.serviceWorker.controller !== null);
  try {
    await expect.poll(controlled, { timeout: 5_000 }).toBe(true);
  } catch {
    await page.reload();
    await expect.poll(controlled, { timeout: 10_000 }).toBe(true);
  }
}

test.describe('installable app (offline-app)', () => {
  test('the manifest and its icons are served with the declared sizes', async ({ page, request }) => {
    await page.goto('/');
    const href = await page.locator('link[rel="manifest"]').getAttribute('href');
    expect(href).toBeTruthy();
    const response = await request.get(new URL(href!, page.url()).toString());
    expect(response.ok()).toBe(true);
    const manifest = await response.json();
    expect(manifest).toMatchObject({ name: 'Nubo', lang: 'es', display: 'standalone' });
    expect(manifest.icons.map((i: { sizes: string }) => i.sizes)).toEqual(['192x192', '512x512', '512x512']);
    expect(manifest.icons.map((i: { purpose: string }) => i.purpose)).toContain('maskable');

    for (const icon of manifest.icons as Array<{ src: string; sizes: string }>) {
      const res = await request.get(new URL(icon.src, page.url()).toString());
      expect(res.ok(), icon.src).toBe(true);
      const png = await res.body();
      const side = Number(icon.sizes.split('x')[0]);
      expect(png.readUInt32BE(16), `${icon.src} width`).toBe(side); // PNG IHDR width
      expect(png.readUInt32BE(20), `${icon.src} height`).toBe(side);
    }
  });

  test('declares the iPadOS home-screen tags and a working touch icon', async ({ page, request }) => {
    await page.goto('/');
    const meta = (name: string) => page.locator(`meta[name="${name}"]`).getAttribute('content');
    expect(await meta('apple-mobile-web-app-capable')).toBe('yes');
    expect(await meta('apple-mobile-web-app-title')).toBe('Nubo');
    const touch = page.locator('link[rel="apple-touch-icon"]');
    const res = await request.get(new URL((await touch.getAttribute('href'))!, page.url()).toString());
    expect(res.ok()).toBe(true);
    const png = await res.body();
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([180, 180]);
  });

  test('after one visit, the app reloads offline and an activity can be answered', async ({ page, context }) => {
    await gotoPractice(page); // the profile has finished the initial assessment
    await waitForServiceWorker(page);

    await context.setOffline(true);
    await page.reload();
    await expect(page.getByTestId('start')).toBeVisible();
    // The font and drawings come from the precache too.
    expect(await page.evaluate(() => document.fonts.ready.then(() => document.fonts.size))).toBeGreaterThan(0);

    await page.getByTestId('start').click();
    await expect(page.getByTestId('prompt')).toBeVisible();
    for (let i = 0; i < 3; i++) {
      await answerCorrectly(page);
      await expect.poll(async () => (await readStore(page)).attempts.length).toBe(i + 1);
      await expect(page.getByTestId('feedback')).toBeHidden(); // the next exercise is ready
    }
    expect((await readStore(page)).attempts.every((a) => a.result === 'correct')).toBe(true);
  });

  test('any route falls back to the app shell offline', async ({ page, context }) => {
    await gotoPractice(page);
    await waitForServiceWorker(page);
    await context.setOffline(true);
    await page.goto('/cualquier/ruta');
    await expect(page.getByTestId('start')).toBeVisible();
  });
});
