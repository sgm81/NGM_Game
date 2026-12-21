import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { DESKTOP, TABLET, gotoPractice } from './helpers';
import { answerGate } from './family-helpers';
import { seedStoreMany } from './points-helpers';
import { openDoneDay } from './world-helpers';

// 4 March 2026 (the day openDoneDay fixes) is a Wednesday: day index 2.
test.use({ timezoneId: 'Europe/Madrid' });

/** The adult opens a section of the panel through the gate. */
async function openPanel(page: Page, section: string) {
  await page.evaluate((s) => {
    window.location.hash = `#/familia/${s}`;
  }, section);
  await page.clock.runFor(500);
  await page.getByTestId('gate').waitFor();
  await answerGate(page, true);
  await expect(page.getByTestId('family-content')).toBeVisible();
}

const goTo = async (page: Page, hash: string) => {
  await page.evaluate((h) => {
    window.location.hash = h;
  }, hash);
  await page.clock.runFor(500);
};

/** The child's screen: nothing scrolls and the buttons that are there do not overlap or leave the window. */
async function expectChildScreenClean(page: Page) {
  const size = page.viewportSize()!;
  const overflow = await page.evaluate(() => ({
    y: document.documentElement.scrollHeight - window.innerHeight,
    x: document.documentElement.scrollWidth - window.innerWidth,
  }));
  expect(overflow.y, 'page scrolls vertically').toBeLessThanOrEqual(0);
  expect(overflow.x, 'page scrolls horizontally').toBeLessThanOrEqual(0);
  const boxes: Array<[string, { x: number; y: number; width: number; height: number }]> = [];
  for (const id of ['start', 'start-another', 'sound-toggle', 'wardrobe-link', 'diplomas-link', 'world-link', 'for-you', 'finished']) {
    const element = page.getByTestId(id).first();
    if ((await element.count()) === 0 || !(await element.isVisible())) continue;
    const box = (await element.boundingBox())!;
    expect(box.x + box.width, `${id} right`).toBeLessThanOrEqual(size.width + 0.5);
    expect(box.y + box.height, `${id} bottom`).toBeLessThanOrEqual(size.height + 0.5);
    // `finished` is the panel holding the buttons: it contains them, so it is not compared.
    if (id !== 'finished') boxes.push([id, box]);
  }
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const [ai, a] = boxes[i]!;
      const [bi, b] = boxes[j]!;
      const apart = a.x + a.width <= b.x + 0.5 || b.x + b.width <= a.x + 0.5 || a.y + a.height <= b.y + 0.5 || b.y + b.height <= a.y + 0.5;
      expect(apart, `${ai} overlaps ${bi}`).toBe(true);
    }
  }
}

const storedSettings = (page: Page) =>
  page.evaluate(async () => {
    const open = indexedDB.open('nubo');
    const db: IDBDatabase = await new Promise((resolve, reject) => {
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    const rows = await new Promise<unknown[]>((resolve, reject) => {
      const request = db.transaction('settings').objectStore('settings').getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    db.close();
    return rows as Array<{ world: { enabled: boolean; days: number[]; visitMinutes: number }; features: Record<string, boolean>; sound: { defaultOn: boolean; autoVoice: boolean }; results: { weeklySummary: boolean } }>;
  });

async function clearSiteData(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Storage.clearDataForOrigin', { origin: new URL(page.url()).origin, storageTypes: 'indexeddb,local_storage,session_storage' });
}

test.describe('family settings (RF11)', () => {
  test('what the adult closes in «Ajustes» is closed for the child, survives a reload and keeps the data', async ({ page }) => {
    await openDoneDay(page);
    await seedStoreMany(page, 'messages', [
      { id: 'm1', learnerId: 'local', text: '¡Qué bien bailas!', startDay: '2026-03-01', endDay: '2026-03-10', createdAt: '2026-03-01T09:00:00.000Z', updatedAt: '2026-03-01T09:00:00.000Z', cancelledAt: null },
    ]);
    await page.reload();
    await page.getByTestId('finished').waitFor();
    for (const id of ['wardrobe-link', 'diplomas-link', 'world-link']) await expect(page.getByTestId(id)).toBeVisible();
    await expect(page.getByTestId('world-link')).toHaveAttribute('data-state', 'open');
    await page.getByTestId('start-another').click();
    await expect(page.getByTestId('for-you')).toBeVisible();

    await openPanel(page, 'ajustes');
    await expect(page.getByTestId('setting-language')).toHaveText('Español');
    await page.getByTestId('setting-feature-wardrobe').uncheck();
    await page.getByTestId('setting-feature-diplomas').uncheck();
    await page.getByTestId('setting-feature-forYou').uncheck();
    await page.getByTestId('setting-day-2').uncheck(); // miércoles
    await page.getByTestId('setting-visit-3').check();
    await expect(page.getByTestId('setting-feature-wardrobe-state')).toContainText('Desactivado');
    await expect.poll(async () => (await storedSettings(page))[0]?.features).toEqual({ wardrobe: false, diplomas: false, forYou: false });

    // The panel still shows what the child has (data is kept) …
    await page.getByTestId('tab-diplomas').click();
    await expect(page.getByTestId('diplomas-summary')).toBeVisible();
    await page.getByTestId('tab-mensajes').click();
    await expect(page.getByTestId('family-content')).toContainText('Qué bien bailas');

    // … and the child's side is closed, without a reload.
    await page.getByTestId('family-back').click();
    await expect(page.getByTestId('start')).toBeVisible();
    await expect(page.getByTestId('wardrobe-link')).toHaveCount(0);
    await expect(page.getByTestId('diplomas-link')).toHaveCount(0);
    await expect(page.getByTestId('for-you')).toHaveCount(0);
    await expect(page.getByTestId('world-link')).toHaveAttribute('data-state', 'closed');
    await page.getByTestId('world-link').click();
    await expect(page.getByTestId('world-link-hint')).toHaveText('Hoy el circo descansa.');
    await expectChildScreenClean(page);

    for (const [hash, feature] of [['#/camerino', 'wardrobe'], ['#/diplomas', 'diplomas']] as const) {
      await goTo(page, hash);
      await expect(page.getByTestId('feature-closed')).toHaveAttribute('data-feature', feature);
      await expect(page.getByTestId('wardrobe')).toHaveCount(0);
      await page.getByTestId('feature-closed-back').click();
      await expect(page.getByTestId('start')).toBeVisible();
    }
    await goTo(page, '#/mundo');
    await expect(page.getByTestId('world-closed')).toHaveAttribute('data-reason', 'day-closed');
    await expect(page.getByTestId('world-ballerina')).toHaveCount(0);
    await page.getByTestId('world-back').click();

    // The settings survive a reload.
    await page.reload();
    await page.getByTestId('screen').waitFor();
    await expect(page.getByTestId('wardrobe-link')).toHaveCount(0);
    await expect(page.getByTestId('diplomas-link')).toHaveCount(0);
    await goTo(page, '#/camerino');
    await expect(page.getByTestId('feature-closed')).toBeVisible();
    await page.getByTestId('feature-closed-back').click();
    const stored = (await storedSettings(page))[0]!;
    expect(stored.world).toEqual({ enabled: true, days: [0, 1, 3, 4, 5, 6], visitMinutes: 3 });

    // Reopening gives it all back: nothing was deleted.
    await openPanel(page, 'ajustes');
    await page.getByTestId('setting-feature-wardrobe').check();
    await page.getByTestId('setting-feature-diplomas').check();
    await page.getByTestId('setting-day-2').check();
    await page.getByTestId('family-back').click();
    await expect(page.getByTestId('wardrobe-link')).toBeVisible();
    await expect(page.getByTestId('diplomas-link')).toBeVisible();
    await goTo(page, '#/camerino');
    await expect(page.getByTestId('wardrobe')).toBeVisible();
  });

  test('the circus switched off has no button and a gentle closed address', async ({ page }) => {
    await openDoneDay(page);
    await expect(page.getByTestId('world-link')).toHaveAttribute('data-state', 'open');
    await openPanel(page, 'ajustes');
    await page.getByTestId('setting-world-enabled').uncheck();
    await expect(page.getByTestId('setting-day-0')).toBeDisabled();
    await expect(page.getByTestId('setting-visit-8')).toBeDisabled();
    await page.getByTestId('family-back').click();
    await expect(page.getByTestId('world-link')).toHaveCount(0);
    await goTo(page, '#/mundo');
    await expect(page.getByTestId('feature-closed')).toHaveAttribute('data-feature', 'world');
    await page.getByTestId('feature-closed-back').click();
    await expect(page.getByTestId('finished')).toBeVisible();
    await expectChildScreenClean(page);
  });

  test('«Sonido al empezar» sets the child’s switch until the child chooses', async ({ page }) => {
    await gotoPractice(page);
    await expect(page.getByTestId('sound-toggle')).toHaveAttribute('aria-pressed', 'true');
    await openPanelNoClock(page, 'ajustes');
    await page.getByTestId('setting-sound-default').uncheck();
    await page.getByTestId('setting-auto-voice').uncheck();
    await page.getByTestId('family-back').click();
    await expect(page.getByTestId('sound-toggle')).toHaveAttribute('aria-pressed', 'false');
    await page.reload();
    await expect(page.getByTestId('sound-toggle')).toHaveAttribute('aria-pressed', 'false');
    await page.getByTestId('sound-toggle').click();
    await expect(page.getByTestId('sound-toggle')).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(page.getByTestId('sound-toggle')).toHaveAttribute('aria-pressed', 'true');
  });

  test('the weekly summary is an option of the panel: nothing leaves the device', async ({ page }) => {
    const outside: string[] = [];
    await openDoneDay(page);
    page.on('request', (request) => {
      if (new URL(request.url()).origin !== new URL(page.url()).origin) outside.push(request.url());
    });
    await openPanel(page, 'progreso');
    await expect(page.getByTestId('weekly-summary')).toHaveCount(0);
    await page.getByTestId('tab-ajustes').click();
    await expect(page.getByTestId('settings-results')).toContainText('nube');
    await page.getByTestId('setting-weekly-summary').check();
    const card = page.getByTestId('weekly-summary');
    await expect(card).toBeVisible();
    await expect(page.getByTestId('summary-week-activities')).toHaveText('1 actividad completada');
    await expect(page.getByTestId('summary-week-days')).toHaveText('1 día con práctica');
    // it is shown on every section when the panel opens, and after a reload
    await page.getByTestId('tab-progreso').click();
    await expect(card).toBeVisible();
    await page.getByTestId('family-back').click();
    await page.reload();
    await page.getByTestId('finished').waitFor();
    await openPanel(page, 'progreso');
    await expect(page.getByTestId('weekly-summary')).toBeVisible();
    expect(outside).toEqual([]);
  });

  test('settings travel in the backup: change, save, wipe the site data, restore', async ({ page }, testInfo) => {
    await openDoneDay(page);
    await openPanel(page, 'ajustes');
    await page.getByTestId('setting-feature-diplomas').uncheck();
    await page.getByTestId('setting-day-2').uncheck();
    await page.getByTestId('setting-visit-8').check();
    await page.getByTestId('setting-weekly-summary').check();
    await expect.poll(async () => (await storedSettings(page))[0]?.world.visitMinutes).toBe(8);

    await page.getByTestId('tab-copia').click();
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByTestId('backup-save-button').click()]);
    const path = testInfo.outputPath('copia.json');
    await download.saveAs(path);
    const file = JSON.parse(readFileSync(path, 'utf8'));
    expect(file.stores.settings).toHaveLength(1);
    expect(file.stores.settings[0].features.diplomas).toBe(false);

    await clearSiteData(page);
    await page.evaluate(() => {
      window.location.hash = '';
    });
    await page.reload();
    await page.getByTestId('screen').waitFor();
    await openPanel(page, 'ajustes');
    await expect(page.getByTestId('setting-feature-diplomas')).toBeChecked();
    await expect(page.getByTestId('setting-visit-5')).toBeChecked();

    await page.getByTestId('tab-copia').click();
    await page.getByTestId('backup-file').setInputFiles(path);
    await expect(page.getByTestId('backup-summary')).toBeVisible();
    await page.getByTestId('backup-confirm').click();
    await page.getByTestId('gate').waitFor();
    await answerGate(page, true);
    await expect(page.getByTestId('backup-restore-result')).toContainText('La copia se ha restaurado');
    await page.getByTestId('tab-ajustes').click();
    await expect(page.getByTestId('setting-feature-diplomas')).not.toBeChecked();
    await expect(page.getByTestId('setting-day-2')).not.toBeChecked();
    await expect(page.getByTestId('setting-visit-8')).toBeChecked();
    await expect(page.getByTestId('setting-weekly-summary')).toBeChecked();
    await expect(page.getByTestId('weekly-summary')).toBeVisible();
    await page.getByTestId('family-back').click();
    await page.reload();
    await page.getByTestId('finished').waitFor();
    await expect(page.getByTestId('diplomas-link')).toHaveCount(0);
    await expect(page.getByTestId('wardrobe-link')).toBeVisible();
  });
});

/** The panel without a fake clock (the sound test uses real time). */
async function openPanelNoClock(page: Page, section: string) {
  await page.evaluate((s) => {
    window.location.hash = `#/familia/${s}`;
  }, section);
  await page.getByTestId('gate').waitFor();
  await answerGate(page, true);
  await expect(page.getByTestId('family-content')).toBeVisible();
}

for (const [name, size] of [['1280', DESKTOP], ['820', TABLET]] as const) {
  test(`visual review: «Ajustes» (${name})`, async ({ page }) => {
    await page.setViewportSize(size);
    await openDoneDay(page);
    await openPanel(page, 'ajustes');
    await expect(page.getByTestId('settings')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `test-results/visual/ajustes-${name}-1-inicio.png`, animations: 'disabled' });
    await page.getByTestId('setting-world-enabled').uncheck();
    await page.getByTestId('setting-feature-wardrobe').uncheck();
    await page.getByTestId('setting-weekly-summary').check();
    await page.screenshot({ path: `test-results/visual/ajustes-${name}-2-cambios.png`, animations: 'disabled' });
    await page.getByTestId('family-area').evaluate((el) => el.scrollTo(0, el.scrollHeight));
    await page.screenshot({ path: `test-results/visual/ajustes-${name}-2b-final.png`, animations: 'disabled' });
    await page.getByTestId('family-back').click();
    await expect(page.getByTestId('finished')).toBeVisible();
    await expectChildScreenClean(page);
    await page.screenshot({ path: `test-results/visual/ajustes-${name}-3-ninos-cerrado.png`, animations: 'disabled' });
    await goTo(page, '#/camerino');
    await page.screenshot({ path: `test-results/visual/ajustes-${name}-4-cerrado.png`, animations: 'disabled' });
  });
}
