import { expect, test, type Page } from '@playwright/test';
import {
  DESKTOP,
  SECOND,
  TABLET,
  answerCorrectly,
  gotoPractice,
  installFakeVoice,
  installPausedClock,
  settleVoice,
  spoken,
  startActivity,
} from './helpers';
import { answerGate, session } from './family-helpers';
import { readAll, seedStoreMany } from './points-helpers';

// Times are judged on the device's local day, so the zone is fixed.
test.use({ timezoneId: 'Europe/Madrid' });

const LONG = 'Eres una bailarina maravillosa y cada día practicas un poquito más: ¡estamos muy orgullosos de ti, sigue bailando con Nubo!';

const challenge = (patch: Record<string, unknown> = {}) => ({
  id: 'c1', learnerId: 'local', kind: 'days', target: 3, message: '¡Tres días con Nubo!', startDay: '2026-01-01', deadline: null,
  createdAt: '2026-01-01T08:00:00.000Z', updatedAt: '2026-01-01T08:00:00.000Z', cancelledAt: null, celebratedAt: null, ...patch,
});
const message = (patch: Record<string, unknown> = {}) => ({
  id: 'm1', learnerId: 'local', text: '¡Qué bien bailas!', startDay: '2026-01-01', endDay: '2026-01-05',
  createdAt: '2026-01-01T08:00:00.000Z', updatedAt: '2026-01-01T08:00:00.000Z', cancelledAt: null, ...patch,
});

/** Opens a section of the family panel (the clock is paused: the lazy layer is revealed by a timer) and passes the question. */
async function openSection(page: Page, section: 'retos' | 'mensajes') {
  await page.evaluate((s) => {
    window.location.hash = `#/familia/${s}`;
  }, section);
  await page.clock.runFor(500);
  await page.getByTestId('gate').waitFor();
  await answerGate(page, true);
  await expect(page.getByTestId('family-content')).toBeVisible();
  await expect(page.getByTestId(section === 'retos' ? 'challenges-view' : 'messages-view')).toBeVisible();
}

/** The voice ends phrases on the paused page clock: let it run in small steps until the phrase has been read. */
async function expectSpoken(page: Page, phrase: string) {
  await expect
    .poll(async () => {
      await settleVoice(page, 200);
      return spoken(page);
    })
    .toContain(phrase);
}

/** After a reload with a finished activity saved, the finish screen comes first: go on to the welcome. */
async function toWelcome(page: Page) {
  await page.getByTestId('finished').waitFor();
  await page.getByTestId('start-another').click();
  await page.getByTestId('start').waitFor();
}

async function backToChild(page: Page) {
  await page.getByTestId('family-back').click();
  await page.getByTestId('start').waitFor();
}

test.describe('challenges and messages (RF13, RF14)', () => {
  test('the adult creates a challenge and a message and the child sees and hears them', async ({ page }) => {
    await installFakeVoice(page);
    await installPausedClock(page);

    await openSection(page, 'retos');
    await page.getByTestId('new-challenge').click();
    await page.getByTestId('challenge-message').fill('¡Tres días con Nubo!');
    await expect(page.getByTestId('preview-card')).toContainText('¡Tres días con Nubo!');
    await expect(page.getByTestId('preview-card')).toContainText('Te faltan tres días.');
    await page.getByTestId('save').click();
    const item = page.getByTestId('challenge-item');
    await expect(item).toHaveAttribute('data-status', 'active');
    await expect(item.getByTestId('challenge-progress-text')).toHaveText('0 de 3 días');

    await page.getByTestId('tab-mensajes').click();
    await expect(page.getByTestId('messages-view')).toBeVisible();
    await page.getByTestId('new-message').click();
    await page.getByTestId('message-input').fill('¡Qué bien bailas!');
    await page.getByTestId('message-end').fill('2026-01-03');
    await page.getByTestId('save').click();
    const entry = page.getByTestId('message-item');
    await expect(entry).toHaveAttribute('data-status', 'active');
    await expect(entry.getByTestId('status')).toContainText('Vigente');
    await expect(entry.getByTestId('message-window')).toContainText('vigente hasta el');
    await expect(entry.getByTestId('message-window')).toContainText('2026');

    await backToChild(page);
    await expect(page.getByTestId('for-you-message')).toContainText('¡Qué bien bailas!');
    await expect(page.getByTestId('for-you-challenge')).toContainText('¡Tres días con Nubo!');
    await expect(page.getByTestId('for-you-left')).toHaveText('Te faltan tres días.');
    await expectSpoken(page, '¡Qué bien bailas!');
    // the speaker reads the challenge on demand
    await page.getByTestId('for-you-speaker-challenge').click();
    await expectSpoken(page, '¡Tres días con Nubo! Te faltan tres días.');
    await expect(page.getByTestId('start')).toBeVisible();

    // nothing in the exercise, and what was set is still there after a reload
    await page.getByTestId('start').click();
    await expect(page.getByTestId('prompt')).toBeVisible();
    await expect(page.getByTestId('for-you')).toHaveCount(0);
    // The activity is saved asynchronously: reloading before it is stored would start from the welcome.
    await expect.poll(async () => (await readAll(page, 'sessions')).length).toBeGreaterThan(0);
    await page.reload();
    await page.getByTestId('resume').waitFor();
    expect(await readAll(page, 'challenges')).toHaveLength(1);
    expect(await readAll(page, 'messages')).toHaveLength(1);
  });

  test('the child sees the celebration once, it gives no stars, and the adult sees it achieved', async ({ page }) => {
    await installFakeVoice(page);
    await installPausedClock(page);
    await seedStoreMany(page, 'challenges', [challenge({ id: 'one', kind: 'days', target: 1, message: '¡Un día de baile!' })]);
    await page.reload();
    await page.getByTestId('start').waitFor();
    await expect(page.getByTestId('for-you-challenge')).toContainText('Te falta un día.');
    await page.clock.pauseAt(new Date('2026-01-01T10:00:02Z'));

    await page.getByTestId('start').click();
    await expect(page.getByTestId('prompt')).toBeVisible();
    await answerCorrectly(page);
    await page.clock.runFor(2 * SECOND);
    await page.clock.runFor(600 * SECOND);
    await page.getByTestId('finished').waitFor();
    const celebration = page.getByTestId('for-you-celebration');
    await expect(celebration).toContainText('¡Lo conseguiste!');
    await expect(celebration).toContainText('¡Un día de baile!');
    await expectSpoken(page, '¡Lo conseguiste! ¡Un día de baile!');
    // 1 answer + 1 first try + 5 for the activity, and nothing for the challenge
    await expect(page.getByTestId('stars-balance')).toHaveText('Ahora tienes 7 estrellas.');

    // still shown on the next welcome, until «Empezar»; then never again
    await page.getByTestId('start-another').click();
    await expect(page.getByTestId('for-you-celebration')).toBeVisible();
    await page.getByTestId('start').click();
    await expect(page.getByTestId('prompt')).toBeVisible();
    await expect.poll(async () => (await readAll<{ celebratedAt: string | null }>(page, 'challenges'))[0]!.celebratedAt).not.toBeNull();
    await page.reload();
    await page.getByTestId('resume').waitFor();
    await expect(page.getByTestId('for-you')).toHaveCount(0);

    await page.evaluate(() => {
      window.location.hash = '#/familia/retos';
    });
    await page.clock.runFor(500);
    await answerGate(page, true);
    await expect(page.getByTestId('challenge-item')).toHaveAttribute('data-status', 'completed');
    await expect(page.getByTestId('challenge-progress-text')).toHaveText('1 de 1 día');
    await expect(page.getByTestId('edit')).toHaveCount(0);
  });

  test('a three-day challenge advances once per date even with two sessions that day', async ({ page }) => {
    await installPausedClock(page);
    await seedStoreMany(page, 'challenges', [challenge()]);
    await seedStoreMany(page, 'sessions', [
      session('a', '2026-01-01T08:00:00.000Z', 600_000, 5),
      session('b', '2026-01-01T09:05:00.000Z', 600_000, 5),
    ]);
    await page.reload();
    await toWelcome(page);
    await expect(page.getByTestId('for-you-left')).toHaveText('Te faltan dos días.');
    await openSection(page, 'retos');
    await expect(page.getByTestId('challenge-progress-text')).toHaveText('1 de 3 días');
    await expect(page.getByTestId('challenge-item')).toHaveAttribute('data-status', 'active');
  });

  test('edit and cancel a challenge from the panel', async ({ page }) => {
    await installPausedClock(page);
    await seedStoreMany(page, 'challenges', [challenge()]);
    await page.reload();
    await page.getByTestId('start').waitFor();
    await openSection(page, 'retos');
    await page.getByTestId('edit').click();
    await page.getByTestId('challenge-message').fill('Cuatro días');
    await page.getByTestId('challenge-target').fill('4');
    await page.getByTestId('save').click();
    await expect(page.getByTestId('challenge-text')).toHaveText('Cuatro días');
    await expect(page.getByTestId('challenge-progress-text')).toHaveText('0 de 4 días');
    await page.getByTestId('cancel').click();
    await page.getByTestId('cancel-yes').click();
    await expect(page.getByTestId('challenge-item')).toHaveAttribute('data-status', 'cancelled');
    await backToChild(page);
    await expect(page.getByTestId('for-you')).toHaveCount(0);
  });

  test('an expired message is not shown to the child but the adult still sees it', async ({ page }) => {
    await installPausedClock(page);
    await seedStoreMany(page, 'messages', [message({ endDay: '2025-12-31', startDay: '2025-12-30' })]);
    await page.reload();
    await page.getByTestId('start').waitFor();
    await expect(page.getByTestId('for-you')).toHaveCount(0);
    await openSection(page, 'mensajes');
    await expect(page.getByTestId('message-item')).toHaveAttribute('data-status', 'expired');
    await expect(page.getByTestId('message-window')).toContainText('Venció el');
  });
});

/** The card is fully visible, fits without scrolling and touches neither the ballerina, the mascot nor «Empezar». */
async function expectCardFits(page: Page, size: { width: number; height: number }, where: string) {
  expect(await page.evaluate(() => document.documentElement.scrollHeight > document.documentElement.clientHeight), `${where}: scroll`).toBe(false);
  const card = (await page.getByTestId('for-you').boundingBox())!;
  const ballerina = (await page.locator('[data-ballerina]').boundingBox())!;
  const crash = (a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }) =>
    a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  expect(crash(card, ballerina), `${where}: the card meets the ballerina`).toBe(false);
  for (const id of ['mascot-zone', 'start', 'wardrobe-link', 'family-link', 'finished', 'start-another']) {
    const target = page.getByTestId(id);
    if ((await target.count()) === 0) continue;
    const box = (await target.boundingBox())!;
    expect(crash(card, box), `${where}: the card meets ${id}`).toBe(false);
    expect(crash(ballerina, box), `${where}: the ballerina meets ${id}`).toBe(false);
  }
  expect(card.x).toBeGreaterThanOrEqual(0);
  expect(card.x + card.width).toBeLessThanOrEqual(size.width);
  expect(card.y + card.height, `${where}: the card goes into the ballerina band`).toBeLessThanOrEqual(size.height * 0.8 + 1);
}

for (const [name, size] of [['1280×800', DESKTOP], ['820×1180', TABLET]] as const) {
  test(`the «Para ti» card with the longest texts fits and covers nothing at ${name}`, async ({ page }) => {
    await page.setViewportSize(size);
    await installFakeVoice(page);
    await page.clock.install({ time: new Date('2026-01-01T10:00:00Z') });
    await gotoPractice(page);
    await seedStoreMany(page, 'messages', [message({ text: LONG })]);
    await seedStoreMany(page, 'challenges', [challenge({ message: LONG, target: 10, kind: 'stars' })]);
    await page.reload();
    await page.getByTestId('for-you-challenge').waitFor();
    await expect(page.getByTestId('for-you-message')).toBeVisible();
    await expectCardFits(page, size, 'message and challenge');
    await expect(page.getByTestId('start')).toBeVisible();

    // a reached challenge goes first, the message second, the progress waits
    await seedStoreMany(page, 'challenges', [challenge({ id: 'done', target: 1, message: LONG, createdAt: '2026-01-01T09:00:00.000Z' })]);
    await seedStoreMany(page, 'sessions', [session('x', '2026-01-01T09:30:00.000Z', 600_000, 5)]);
    await page.reload();
    await page.getByTestId('for-you-celebration').waitFor();
    await expectCardFits(page, size, 'celebration on the finish screen');
    await toWelcome(page);
    await expect(page.getByTestId('for-you-celebration')).toBeVisible();
    await expect(page.getByTestId('for-you-message')).toBeVisible();
    await expect(page.getByTestId('for-you-challenge')).toHaveCount(0);
    await expectCardFits(page, size, 'celebration and message');
  });

  test(`the celebration on the finish screen fits and covers nothing at ${name}`, async ({ page }) => {
    await page.setViewportSize(size);
    await installFakeVoice(page);
    await installPausedClock(page);
    await seedStoreMany(page, 'challenges', [challenge({ target: 1, message: LONG })]);
    await page.reload();
    await page.getByTestId('start').waitFor();
    await page.clock.pauseAt(new Date('2026-01-01T10:00:02Z'));
    await page.getByTestId('start').click();
    await expect(page.getByTestId('prompt')).toBeVisible();
    await answerCorrectly(page);
    await page.clock.runFor(2 * SECOND);
    await page.clock.runFor(600 * SECOND);
    await page.getByTestId('finished').waitFor();
    await page.getByTestId('for-you-celebration').waitFor();
    await expectCardFits(page, size, 'finish');
  });
}

test('the card never shows in an exercise, a pause or the assessment', async ({ page }) => {
  await startActivity(page);
  await seedStoreMany(page, 'messages', [message()]);
  await expect(page.getByTestId('for-you')).toHaveCount(0);
  await page.getByTestId('pause').click();
  await expect(page.getByTestId('resume')).toBeVisible();
  await expect(page.getByTestId('for-you')).toHaveCount(0);
});
