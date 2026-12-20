import { expect, test, type Page } from '@playwright/test';
import {
  DESKTOP,
  SECOND,
  TABLET,
  answerCorrectly,
  answerWrongly,
  installFakeVoice,
  pickExercise,
  resumeWithExercise,
  startActivity,
} from './helpers';

const SIZES = [
  ['1280×800', DESKTOP],
  ['820×1180', TABLET],
] as const;

const FULLEST = {
  counting: (e: Parameters<typeof pickExercise>[3] extends (e: infer E) => boolean ? E : never) =>
    e.params.template === 'counting' && e.params.count === 10,
  comparison: (e: Parameters<typeof pickExercise>[3] extends (e: infer E) => boolean ? E : never) =>
    e.params.template === 'comparison' && Math.max(e.params.left, e.params.right) === 10,
  addition: (e: Parameters<typeof pickExercise>[3] extends (e: infer E) => boolean ? E : never) =>
    e.params.template === 'addition' && e.params.a + e.params.b === 10,
};

for (const [name, size] of SIZES) {
  for (const skill of ['counting', 'comparison', 'addition'] as const) {
    test(`Objetos grandes para contar con el dedo: ${skill} con 10 objetos a ${name}`, async ({ page }) => {
      await page.setViewportSize(size);
      await installFakeVoice(page);
      await resumeWithExercise(page, pickExercise(skill, 'ballet-stage', 0, FULLEST[skill]));
      const min = skill === 'comparison' ? 44 : 56;
      const boxes = await page.locator('[data-object]').evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          return { w: r.width, h: r.height };
        }),
      );
      if (skill === 'comparison') expect(boxes.length).toBeGreaterThanOrEqual(10);
      else expect(boxes).toHaveLength(10);
      for (const b of boxes) {
        expect(Math.max(b.w, b.h)).toBeGreaterThanOrEqual(min);
        expect(Math.max(b.w, b.h)).toBeGreaterThanOrEqual(0.85 * min);
      }
    });
  }
}

/** The ballerina box is inside the band and touches nothing the child reads or taps. */
async function expectBallerinaClear(page: Page, size: { width: number; height: number }, where: string) {
  const ballerina = (await page.locator('[data-ballerina]').boundingBox())!;
  expect(ballerina.y, `${where} starts below the band top`).toBeGreaterThanOrEqual(size.height * 0.8 - 1);
  expect(ballerina.y + ballerina.height, where).toBeLessThanOrEqual(size.height + 1);
  const band = (await page.getByTestId('horizon').boundingBox())!;
  expect(ballerina.x).toBeGreaterThanOrEqual(band.x - 1);
  expect(ballerina.x + ballerina.width).toBeLessThanOrEqual(band.x + band.width + 1);
  const targets = [
    page.locator('header'),
    page.getByTestId('mascot-zone'),
    page.getByTestId('prompt'),
    page.getByTestId('exercise-scene'),
    page.getByTestId('feedback'),
    page.getByTestId('pause'),
    page.getByTestId('start'),
    page.getByTestId('resume'),
    page.getByTestId('finished'),
    ...(await page.locator('[data-testid^="option-"]').all()),
  ];
  for (const t of targets) {
    if ((await t.count()) === 0) continue;
    const b = await t.boundingBox();
    if (!b) continue;
    const overlaps =
      ballerina.x < b.x + b.width && ballerina.x + ballerina.width > b.x &&
      ballerina.y < b.y + b.height && ballerina.y + ballerina.height > b.y;
    expect(overlaps, `${where}: ballerina overlaps ${JSON.stringify(b)}`).toBe(false);
  }
}

for (const [name, size] of SIZES) {
  test(`La bailarina no tapa nada en cada estado a ${name}`, async ({ page }) => {
    await page.setViewportSize(size);
    await installFakeVoice(page);
    await page.clock.install({ time: new Date('2026-01-01T10:00:00Z') });
    await page.goto('/');
    await page.getByTestId('start').waitFor();
    await expectBallerinaClear(page, size, 'bienvenida');
    await page.getByTestId('start').click();
    await expect(page.getByTestId('prompt')).toBeVisible();
    await expectBallerinaClear(page, size, 'ejercicio');
    await answerCorrectly(page);
    await expect(page.getByTestId('feedback')).toBeVisible();
    await expectBallerinaClear(page, size, 'acierto');
    await page.clock.runFor(2 * SECOND);
    await answerWrongly(page);
    await expect(page.getByTestId('feedback')).toBeVisible();
    await expectBallerinaClear(page, size, 'error');
    await page.getByTestId('pause').click();
    await expect(page.locator('[data-ballerina]')).toHaveAttribute('data-ballerina', 'rest');
    await expectBallerinaClear(page, size, 'pausa');
    await page.getByTestId('resume').click();
    await page.clock.runFor(600 * SECOND);
    await page.getByTestId('finished').waitFor();
    await expect(page.locator('[data-ballerina]')).toHaveAttribute('data-ballerina', 'celebrate');
    await expectBallerinaClear(page, size, 'fin');
  });

  test(`El mensaje de error cabe, incluso el de comparar, a ${name}`, async ({ page }) => {
    await page.setViewportSize(size);
    await installFakeVoice(page);
    await resumeWithExercise(page, pickExercise('comparison', 'ballet-stage', 1, FULLEST.comparison));
    await answerWrongly(page);
    const feedback = page.getByTestId('feedback');
    await expect(feedback).toContainText(/¡Casi! Era el grupo de la (izquierda|derecha)\. ¡Vamos con otro!/);
    const box = (await feedback.boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(size.height * 0.8);
    expect(await page.evaluate(() => document.documentElement.scrollHeight > document.documentElement.clientHeight)).toBe(false);
  });
}

test('el altavoz sigue en su sitio, inactivo, durante la corrección', async ({ page }) => {
  await installFakeVoice(page);
  await startActivity(page);
  const before = (await page.getByTestId('speaker').boundingBox())!;
  await answerWrongly(page);
  await expect(page.getByTestId('feedback')).toBeVisible();
  await expect(page.getByTestId('speaker')).toHaveAttribute('aria-disabled', 'true');
  expect(await page.getByTestId('speaker').boundingBox()).toEqual(before);
});
