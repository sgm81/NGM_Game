import { expect, test } from '@playwright/test';
import { DESKTOP, TABLET, gotoPractice, installFakeVoice } from './helpers';
import { answerGate, session } from './family-helpers';
import { seedStoreMany } from './points-helpers';

/** Review screenshots of the challenges and messages: the panel (form with preview, lists) and the child's card (not compared). */
const SIZES = [
  ['tablet-vertical', TABLET],
  ['escritorio', DESKTOP],
] as const;

test.use({ timezoneId: 'Europe/Madrid' });

const stamp = '2026-03-02T08:00:00.000Z';
const challenge = (patch: Record<string, unknown>) => ({
  id: 'c', learnerId: 'local', kind: 'days', target: 3, message: '¡Tres días con Nubo!', startDay: '2026-03-02', deadline: null,
  createdAt: stamp, updatedAt: stamp, cancelledAt: null, celebratedAt: null, ...patch,
});
const message = (patch: Record<string, unknown>) => ({
  id: 'm', learnerId: 'local', text: '¡Qué bien bailas!', startDay: '2026-03-02', endDay: '2026-03-08',
  createdAt: stamp, updatedAt: stamp, cancelledAt: null, ...patch,
});

for (const [sizeName, size] of SIZES) {
  test(`visual review: challenges and messages (${sizeName})`, async ({ page }) => {
    await page.setViewportSize(size);
    await installFakeVoice(page);
    await page.clock.install({ time: new Date('2026-03-04T11:00:00Z') });
    await gotoPractice(page);
    await page.evaluate(() => document.fonts.ready);
    const shot = (name: string) => page.screenshot({ path: `test-results/visual/${sizeName}-retos-${name}.png`, animations: 'disabled' });

    await seedStoreMany(page, 'sessions', [session('a', '2026-03-03T10:10:00.000Z', 600_000, 5), session('b', '2026-03-04T09:10:00.000Z', 600_000, 5)]);
    await seedStoreMany(page, 'challenges', [
      challenge({ id: 'c1', target: 5, message: 'Practica cinco días y tendrás una sorpresa' }),
      challenge({ id: 'c2', kind: 'stars', target: 40, message: '¡Cuarenta estrellas!', deadline: '2026-03-12', createdAt: '2026-03-02T07:00:00.000Z' }),
      challenge({ id: 'c3', target: 2, message: 'Dos días seguidos', createdAt: '2026-03-02T06:00:00.000Z' }),
      challenge({ id: 'c4', target: 20, message: 'Veinte días', cancelledAt: stamp, createdAt: '2026-03-02T05:00:00.000Z' }),
    ]);
    await seedStoreMany(page, 'messages', [
      message({ id: 'm1', text: '¡Qué bien bailas!' }),
      message({ id: 'm2', text: 'Mañana más', startDay: '2026-03-06', endDay: '2026-03-07', createdAt: '2026-03-02T07:00:00.000Z' }),
      message({ id: 'm3', text: 'Feliz semana', startDay: '2026-02-23', endDay: '2026-03-01', createdAt: '2026-03-02T06:00:00.000Z' }),
    ]);
    await page.reload();
    await page.getByTestId('finished').waitFor();
    await shot('0-final-con-celebracion');
    await page.getByTestId('start-another').click();
    await page.getByTestId('for-you-message').waitFor();
    await shot('1-bienvenida-con-tarjeta');

    await page.evaluate(() => {
      window.location.hash = '#/familia/retos';
    });
    await page.clock.runFor(500);
    await page.getByTestId('gate').waitFor();
    await answerGate(page, true);
    await page.getByTestId('challenges-view').waitFor();
    await shot('2-panel-retos-lista');
    await page.getByTestId('new-challenge').click();
    await page.getByTestId('challenge-message').fill('¡Practica tres días con Nubo y ganarás una sorpresa!');
    await page.getByTestId('challenge-deadline').fill('2026-03-20');
    await shot('3-panel-retos-formulario');
    await page.getByTestId('challenge-target').fill('0');
    await page.getByTestId('save').click();
    await expect(page.getByTestId('challenge-target-error')).toBeVisible();
    await shot('4-panel-retos-errores');
    await page.getByTestId('discard').click();
    await page.getByTestId('cancel').first().click();
    await shot('5-panel-retos-confirmar');

    await page.getByTestId('tab-mensajes').click();
    await page.getByTestId('messages-view').waitFor();
    await shot('6-panel-mensajes-lista');
    await page.getByTestId('new-message').click();
    await page.getByTestId('message-input').fill('¡Cada día bailas mejor!');
    await page.getByTestId('message-end').fill('2026-03-10');
    await shot('7-panel-mensajes-formulario');
  });
}
