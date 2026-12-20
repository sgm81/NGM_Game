import { expect, test } from '@playwright/test';
import {
  gotoPractice,
  installFakeVoice,
  installNoSpanishVoice,
  pickExercise,
  resumeWithExercise,
  settleVoice,
  spoken,
  startActivity,
  answerCorrectly,
  answerWrongly,
  SECOND,
} from './helpers';

const promptText = (page: import('@playwright/test').Page) => page.getByTestId('prompt').innerText();

test('Una actividad de conteo sin leer: the prompt is read on its own and the speaker is there', async ({ page }) => {
  await installFakeVoice(page);
  await startActivity(page);
  await settleVoice(page, 300);
  expect(await spoken(page)).toEqual([await promptText(page)]);
  await expect(page.getByRole('button', { name: 'Escuchar otra vez' })).toBeVisible();
});

test('Repetir tres veces: the speaker reads the whole prompt again each time', async ({ page }) => {
  await installFakeVoice(page);
  await startActivity(page);
  await settleVoice(page, 300);
  for (let i = 0; i < 3; i++) {
    await page.getByTestId('speaker').click();
    await settleVoice(page, 300);
  }
  const prompt = await promptText(page);
  expect(await spoken(page)).toEqual([prompt, prompt, prompt, prompt]);
});

test('Error con la solución en voz alta, y el siguiente enunciado después', async ({ page }) => {
  await installFakeVoice(page);
  const exercise = pickExercise('addition', 'enchanted-forest', 0, (e) => e.params.template === 'addition' && e.params.a + e.params.b === 10);
  await resumeWithExercise(page, exercise);
  await settleVoice(page, 300);
  await answerWrongly(page);
  await settleVoice(page, 100);
  expect((await spoken(page)).at(-1)).toBe('¡Casi! Era el diez. ¡Vamos con otro!');
  await page.clock.runFor(2 * SECOND);
  await settleVoice(page, 600);
  const all = await spoken(page);
  // The prompt, what the child chose («ocho. Toca ¡Listo!»), the correction, and the next prompt.
  expect(all).toHaveLength(4);
  expect(all[1]).toBe('ocho. Toca ¡Listo!');
  expect(all[3]).toBe(await promptText(page));
  expect(all[3]).not.toBe(all[0]);
});

test('Acierto: «¡Magia!» is read', async ({ page }) => {
  await installFakeVoice(page);
  await startActivity(page);
  await settleVoice(page, 300);
  await answerCorrectly(page);
  await settleVoice(page, 100);
  expect((await spoken(page)).at(-1)).toBe('¡Magia!');
});

test('Pausa en mitad de la lectura: the voice goes quiet and stays quiet', async ({ page }) => {
  await installFakeVoice(page);
  await startActivity(page);
  await page.clock.runFor(50); // mid-reading
  await page.getByTestId('pause').click();
  expect(await page.evaluate(() => (window as unknown as { __cancelled: number }).__cancelled)).toBe(1);
  await settleVoice(page, 1000);
  expect(await spoken(page)).toHaveLength(1);
  await expect(page.getByTestId('sound-toggle')).toBeVisible();
});

test('Reanudar vuelve a leer el enunciado tras recargar', async ({ page }) => {
  await installFakeVoice(page);
  await startActivity(page);
  await settleVoice(page, 300);
  await expect.poll(async () => page.evaluate(() => indexedDB.databases().then((d) => d.length))).toBeGreaterThan(0);
  const prompt = await promptText(page);
  await page.getByTestId('pause').click(); // pausing saves the session
  await page.reload();
  await page.getByTestId('resume').click();
  await expect(page.getByTestId('prompt')).toBeVisible();
  await settleVoice(page, 300);
  expect(await spoken(page)).toEqual([prompt]);
});

test('La elección se recuerda: sound off survives a reload and silences the activity', async ({ page }) => {
  await installFakeVoice(page);
  await gotoPractice(page);
  await page.getByTestId('sound-toggle').click();
  await expect(page.getByTestId('sound-toggle')).toHaveText('Sonido: no');
  await page.reload();
  await expect(page.getByTestId('sound-toggle')).toHaveText('Sonido: no');
  await expect(page.getByTestId('sound-toggle')).toHaveAttribute('aria-pressed', 'false');
  await page.getByTestId('start').click();
  await expect(page.getByTestId('prompt')).toBeVisible();
  await expect(page.getByTestId('speaker')).toHaveCount(0);
  expect(await spoken(page)).toEqual([]);
});

test('Navegador sin voz en castellano: the activity goes on, silent, without a speaker', async ({ page }) => {
  await installNoSpanishVoice(page);
  await startActivity(page);
  await expect(page.getByTestId('speaker')).toHaveCount(0);
  await answerCorrectly(page);
  await expect(page.getByTestId('feedback')).toContainText('¡Magia!');
  await page.clock.runFor(2 * SECOND);
  await expect(page.getByTestId('prompt')).toBeVisible();
  expect(await spoken(page)).toEqual([]);
});
