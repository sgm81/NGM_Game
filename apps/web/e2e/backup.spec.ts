import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { DESKTOP, SECOND, TABLET, answerCorrectly, answerWrongly, startActivity } from './helpers';
import { answerGate } from './family-helpers';

/** Three right and one wrong answer, then the ten minutes run out: one completed activity, some stars, a diploma. */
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

async function openPanel(page: Page, section: string) {
  await page.evaluate((s) => {
    window.location.hash = `#/familia/${s}`;
  }, section);
  await page.clock.runFor(500);
  await page.getByTestId('gate').waitFor();
  await answerGate(page, true);
  await expect(page.getByTestId('family-content')).toBeVisible();
}

async function balance(page: Page) {
  await page.getByTestId('tab-estrellas').click();
  return (await page.getByTestId('panel-balance').innerText()).trim();
}

/** What "clear site data" does in the browser's settings: storage of this origin, gone. */
async function clearSiteData(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Storage.clearDataForOrigin', { origin: new URL(page.url()).origin, storageTypes: 'indexeddb,local_storage,session_storage' });
}

test.describe('data backup', () => {
  test('practise, save the copy, clear the site data, restore: progress, stars and diplomas are back', async ({ page }, testInfo) => {
    await startActivity(page);
    await finishActivity(page);

    await openPanel(page, 'copia');
    await expect(page.getByTestId('backup-last')).toContainText('Todavía no hay ninguna copia');
    await expect(page.getByTestId('backup-reminder')).toBeVisible();
    const starsBefore = await balance(page);
    expect(starsBefore).not.toMatch(/^0\b/);

    await page.getByTestId('tab-copia').click();
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByTestId('backup-save-button').click()]);
    expect(download.suggestedFilename()).toMatch(/^nubo-copia-\d{4}-\d{2}-\d{2}\.json$/);
    const path = testInfo.outputPath('copia.json');
    await download.saveAs(path);
    await expect(page.getByTestId('backup-save-result')).toContainText('Copia guardada');
    await expect(page.getByTestId('backup-last')).toContainText('Última copia');
    await expect(page.getByTestId('backup-reminder')).toHaveCount(0);

    const file = JSON.parse(readFileSync(path, 'utf8'));
    expect(file.format).toBe('nubo-backup');
    expect(Object.keys(file.stores)).toEqual(expect.arrayContaining(['sessions', 'attempts', 'progress', 'purchases', 'challenges', 'messages']));
    expect(file.stores.sessions).toHaveLength(1);

    // The family loses everything: the app starts from scratch.
    await clearSiteData(page);
    await page.evaluate(() => {
      window.location.hash = '';
    });
    await page.reload();
    await page.getByTestId('screen').waitFor();
    await openPanel(page, 'copia');
    await expect(page.getByTestId('backup-last')).toContainText('Todavía no hay ninguna copia');
    expect(await balance(page)).toMatch(/^0\b/);

    await page.getByTestId('tab-copia').click();
    await page.getByTestId('backup-file').setInputFiles(path);
    await expect(page.getByTestId('backup-summary')).toBeVisible();
    await expect(page.getByTestId('summary-activities')).toHaveText('1');
    await expect(page.getByTestId('backup-warning')).toContainText('REEMPLAZA');
    await page.getByTestId('backup-confirm').click();

    // The app reloads itself; the panel asks the question again and says the restore worked.
    await page.getByTestId('gate').waitFor();
    await answerGate(page, true);
    await expect(page.getByTestId('backup-restore-result')).toContainText('La copia se ha restaurado');
    expect(await balance(page)).toBe(starsBefore);
    await page.getByTestId('tab-diplomas').click();
    await expect(page.getByTestId('diplomas-summary')).toHaveText('Matemáticas: 1 de 15 diplomas');
    await page.getByTestId('tab-progreso').click();
    await expect(page.getByTestId('progress-view')).toBeVisible();
  });

  test('a damaged file is refused and nothing changes', async ({ page }) => {
    await startActivity(page);
    await finishActivity(page);
    await openPanel(page, 'copia');
    const starsBefore = await balance(page);
    await page.getByTestId('tab-copia').click();
    await page.getByTestId('backup-file').setInputFiles({ name: 'rota.json', mimeType: 'application/json', buffer: Buffer.from('{"format":"nubo-backup"') });
    await expect(page.getByTestId('backup-restore-result')).toContainText('incompleto');
    await expect(page.getByTestId('backup-summary')).toHaveCount(0);
    expect(await balance(page)).toBe(starsBefore);
  });

  test('restoring is refused while an exercise is on the go', async ({ page }) => {
    await startActivity(page);
    await page.clock.runFor(5 * SECOND);
    await openPanel(page, 'copia');
    await page.getByTestId('backup-file').setInputFiles({ name: 'copia.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
    await expect(page.getByTestId('backup-restore-result')).toContainText('a medias');
    await expect(page.getByTestId('backup-summary')).toHaveCount(0);
  });
});

for (const [name, size] of [['1280', DESKTOP], ['820', TABLET]] as const) {
  test(`visual review: backup panel (${name})`, async ({ page }, testInfo) => {
    await page.setViewportSize(size);
    await startActivity(page);
    await finishActivity(page);
    await openPanel(page, 'copia');
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `test-results/visual/copia-${name}-1-inicio.png`, animations: 'disabled' });
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByTestId('backup-save-button').click()]);
    const path = testInfo.outputPath('copia.json');
    await download.saveAs(path);
    await page.getByTestId('backup-file').setInputFiles(path);
    await page.getByTestId('backup-summary').waitFor();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    await page.screenshot({ path: `test-results/visual/copia-${name}-2-resumen.png`, animations: 'disabled' });
    await page.getByTestId('backup-file').setInputFiles({ name: 'rota.json', mimeType: 'application/json', buffer: Buffer.from('hola') });
    await page.getByTestId('backup-restore-result').waitFor();
    await page.screenshot({ path: `test-results/visual/copia-${name}-3-error.png`, animations: 'disabled' });
  });
}
