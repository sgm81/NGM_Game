import { test } from '@playwright/test';
import type { Skill, ThemeId } from '@nubo/shared-types';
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
    await installFakeVoice(page); // the speaker button only shows with a Spanish voice
    await page.goto('/');
    await page.getByTestId('start').waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `test-results/visual/${sizeName}-1-inicio.png`, animations: 'disabled' });
  });
}

/**
 * The fullest variant of each template (ten objects), so the screenshots show the hardest scene.
 * Each template rotates the object of the theme, so the nine objects all appear.
 */
const FULLEST: Record<Skill, Parameters<typeof pickExercise>[3]> = {
  counting: (e) => e.params.template === 'counting' && e.params.count === 10,
  comparison: (e) => e.params.template === 'comparison' && Math.max(e.params.left, e.params.right) === 10,
  addition: (e) => e.params.template === 'addition' && e.params.a + e.params.b === 10,
};
const SCENE_NAMES: Record<Skill, string> = { counting: 'contar', comparison: 'comparar', addition: 'sumar' };
const THEMES: ThemeId[] = ['enchanted-forest', 'floating-islands', 'magic-sea'];

for (const [sizeName, size] of SIZES) {
  for (const [skillIndex, skill] of (Object.keys(FULLEST) as Skill[]).entries()) {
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
