import { expect, test } from '@playwright/test';
import type { Skill, ThemeId } from '@nubo/shared-types';
import {
  DESKTOP,
  SECOND,
  TABLET,
  answerCorrectly,
  answerWrongly,
  gotoPractice,
  installFakeVoice,
  installPausedClockFresh,
  pickExercise,
  resumeWithExercise,
  startActivity,
} from './helpers';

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
    await installFakeVoice(page); // the speaker button only shows with a Spanish voice
    const shot = async (name: string, state?: string, mascot?: string) => {
      await page.screenshot({ path: `test-results/visual/${sizeName}-${name}.png`, animations: 'disabled' });
      if (state) {
        // Close-up of the band with the ballerina, one per state (D7).
        await expect(page.locator('[data-ballerina]')).toHaveAttribute('data-ballerina', state);
        await page
          .getByTestId('horizon')
          .screenshot({ path: `test-results/visual/${sizeName}-bailarina-${state}.png`, animations: 'disabled' });
      }
      if (mascot) {
        // Close-up of Nubo, the cloud ballerina, one per state.
        await page
          .locator(`[data-mascot="${mascot}"]`)
          .screenshot({ path: `test-results/visual/${sizeName}-nubo-${mascot}.png`, animations: 'disabled' });
      }
    };

    await startActivity(page);
    await page.evaluate(() => document.fonts.ready);
    await page.getByTestId('pause').click();
    await shot('4-pausa', 'rest', 'rest');
    await page.getByTestId('resume').click();
    await page.clock.runFor(300 * SECOND); // half of the star trail is lit
    await shot('2-ejercicio', 'idle', 'wait');
    await answerCorrectly(page);
    await page.clock.runFor(1000); // the twirl is over and she holds the pose
    await shot('3a-acierto', 'pirouette', 'celebrate');
    await page.clock.runFor(2 * SECOND);
    await answerWrongly(page);
    await page.clock.runFor(900);
    await shot('3b-error', 'encourage', 'encourage');
    await page.clock.runFor(600 * SECOND);
    await page.getByTestId('finished').waitFor();
    await shot('5-fin', 'celebrate');
  });

  test(`visual review: welcome screen (${sizeName})`, async ({ page }) => {
    await page.setViewportSize(size);
    await installFakeVoice(page); // the speaker button only shows with a Spanish voice
    await gotoPractice(page);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `test-results/visual/${sizeName}-1-inicio.png`, animations: 'disabled' });
    await page.locator('[data-mascot="greet"]').screenshot({ path: `test-results/visual/${sizeName}-nubo-greet.png`, animations: 'disabled' });
    await page.getByTestId('horizon').screenshot({ path: `test-results/visual/${sizeName}-bailarina-greet.png`, animations: 'disabled' });
  });
}

for (const [sizeName, size] of SIZES) {
  test(`visual review: initial assessment (${sizeName})`, async ({ page }) => {
    await page.setViewportSize(size);
    await installFakeVoice(page);
    const shot = (name: string) =>
      page.screenshot({ path: `test-results/visual/${sizeName}-${name}.png`, animations: 'disabled' });

    await installPausedClockFresh(page);
    await page.evaluate(() => document.fonts.ready);
    await shot('6-diagnostico-inicio');
    await page.getByTestId('assessment-start').click();
    await expect(page.getByTestId('prompt')).toBeVisible();
    await shot('7-diagnostico-ejercicio');
    await answerWrongly(page);
    await page.clock.runFor(900);
    await shot('8-diagnostico-correccion');
    await page.clock.runFor(2 * SECOND);
    await page.getByTestId('pause').click();
    await shot('9-diagnostico-pausa');
    await page.getByTestId('resume').click();
    for (let i = 1; i < 9; i++) {
      await answerCorrectly(page);
      await page.clock.runFor(2 * SECOND);
    }
    await page.getByTestId('assessment-finished').waitFor();
    await shot('10-diagnostico-fin');
  });
}

/**
 * The fullest variant of each template (ten objects), so the screenshots show the hardest scene.
 * Each template rotates the object of the theme, so the nine objects all appear.
 */
const FULLEST: Record<Exclude<Skill, 'shapes' | 'series'>, Parameters<typeof pickExercise>[3]> = {
  counting: (e) => e.params.template === 'counting' && e.params.count === 10,
  comparison: (e) => e.params.template === 'comparison' && Math.max(e.params.left, e.params.right) === 10,
  addition: (e) => e.params.template === 'addition' && e.params.a + e.params.b === 10,
  subtraction: (e) => e.params.template === 'subtraction' && e.params.a === 10 && e.params.b >= 3,
};
const SCENE_NAMES: Record<Exclude<Skill, 'shapes' | 'series'>, string> = { counting: 'contar', comparison: 'comparar', addition: 'sumar', subtraction: 'restar' };
const THEMES: ThemeId[] = ['enchanted-forest', 'floating-islands', 'magic-sea', 'ballet-stage'];

for (const [sizeName, size] of SIZES) {
  for (const [skillIndex, skill] of (Object.keys(FULLEST) as Array<Exclude<Skill, 'shapes' | 'series'>>).entries()) {
    for (const [themeIndex, theme] of THEMES.entries()) {
      test(`visual review: ${skill} in ${theme} (${sizeName})`, async ({ page }) => {
        await page.setViewportSize(size);
    await installFakeVoice(page); // the speaker button only shows with a Spanish voice
        await resumeWithExercise(page, pickExercise(skill, theme, (themeIndex + skillIndex) % 3, FULLEST[skill]));
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({
          path: `test-results/visual/${sizeName}-escena-${SCENE_NAMES[skill]}-${theme}.png`,
          animations: 'disabled',
        });
        if (themeIndex === 0) {
          await answerWrongly(page);
          await page.clock.runFor(150);
          await page.screenshot({
            path: `test-results/visual/${sizeName}-escena-${SCENE_NAMES[skill]}-error.png`,
            animations: 'disabled',
          });
        }
      });
    }
  }
}

/** Close-ups of the ballet objects (dancer, shoe, tutu), at high resolution, to judge their drawing. */
test.describe('visual review: ballet objects close-up', () => {
  test.use({ deviceScaleFactor: 5 });
  for (const [skillIndex, skill] of (Object.keys(FULLEST) as Array<Exclude<Skill, 'shapes' | 'series'>>).entries()) {
    test(`ballet object of ${skill}`, async ({ page }) => {
      await page.setViewportSize(DESKTOP);
      await installFakeVoice(page);
      await resumeWithExercise(page, pickExercise(skill, 'ballet-stage', (3 + skillIndex) % 3, FULLEST[skill]));
      await page.evaluate(() => document.fonts.ready);
      await page
        .locator('[data-object]')
        .first()
        .screenshot({ path: `test-results/visual/objeto-${SCENE_NAMES[skill]}-ballet-stage.png`, animations: 'disabled' });
    });
  }
});

/** Choosing before sending (RF20) and the on-screen keypad (RF07): one picture per way to answer. */
for (const [sizeName, size] of SIZES) {
  test(`visual review: choose and confirm, keypad (${sizeName})`, async ({ page }) => {
    await page.setViewportSize(size);
    await installFakeVoice(page);
    const exercise = pickExercise('counting', 'enchanted-forest', 0, FULLEST.counting);
    await resumeWithExercise(page, { ...exercise, answerMode: 'options' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `test-results/visual/${sizeName}-respuesta-1-sin-elegir.png`, animations: 'disabled' });
    await page.locator('[data-testid^="option-"]').nth(1).click();
    await page.screenshot({ path: `test-results/visual/${sizeName}-respuesta-2-elegida.png`, animations: 'disabled' });
  });

  test(`visual review: keypad with a number (${sizeName})`, async ({ page }) => {
    await page.setViewportSize(size);
    await installFakeVoice(page);
    const exercise = pickExercise('addition', 'magic-sea', 1, FULLEST.addition);
    await resumeWithExercise(page, { ...exercise, answerMode: 'keypad' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `test-results/visual/${sizeName}-teclado-1-vacio.png`, animations: 'disabled' });
    await page.getByTestId('key-1').click();
    await page.getByTestId('key-0').click();
    await page.screenshot({ path: `test-results/visual/${sizeName}-teclado-2-escrito.png`, animations: 'disabled' });
    await page.getByTestId('confirm').click();
    await page.clock.runFor(150);
    await page.screenshot({ path: `test-results/visual/${sizeName}-teclado-3-correccion.png`, animations: 'disabled' });
  });

  test(`visual review: comparing, a group chosen (${sizeName})`, async ({ page }) => {
    await page.setViewportSize(size);
    await installFakeVoice(page);
    await resumeWithExercise(page, pickExercise('comparison', 'floating-islands', 0, FULLEST.comparison));
    await page.evaluate(() => document.fonts.ready);
    await page.getByTestId('option-right').click();
    await page.screenshot({ path: `test-results/visual/${sizeName}-comparar-elegido.png`, animations: 'disabled' });
  });
}
