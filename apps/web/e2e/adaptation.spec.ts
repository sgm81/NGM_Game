import { expect, test, type Page } from '@playwright/test';
import { SECOND, answerCorrectly, readStore, startActivity, state } from './helpers';

interface StoredExercise {
  id: string;
  skill: string;
  level: number;
}

/** The exercise of the latest saved session (the one on screen or pending). */
async function currentExercise(page: Page, afterIndex: number): Promise<StoredExercise> {
  let found: StoredExercise | null = null;
  await expect
    .poll(async () => {
      const sessions = (await readStore(page)).sessions as unknown as Array<{
        updatedAt: string;
        currentExercise: StoredExercise | null;
      }>;
      const latest = [...sessions].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
      const exercise = latest?.currentExercise;
      found = exercise && exercise.id.endsWith(`-ex-${afterIndex}`) ? exercise : null;
      return found !== null;
    })
    .toBe(true);
  return found!;
}

async function answerAndContinue(page: Page) {
  await answerCorrectly(page);
  await expect(page.getByTestId('feedback')).toBeVisible();
  await page.clock.runFor(2 * SECOND); // the correction ends and the next exercise loads
}

test.describe('adaptation (RF06)', () => {
  test('five correct counting answers make the next counting exercise level 2, also after a reload', async ({
    page,
  }) => {
    await startActivity(page);
    // Exercises rotate counting, comparison, addition, shapes, series, letters, sounds: counting answers are 0, 7, 14, 21 and 28.
    for (let index = 0; index < 29; index++) {
      const shown = await currentExercise(page, index);
      expect(shown.skill).toBe(['counting', 'comparison', 'addition', 'shapes', 'series', 'letters', 'sounds'][index % 7]);
      expect(shown.level).toBe(1);
      await answerAndContinue(page);
    }

    // Reload with the window already closed: the decision is recomputed from the stored attempts.
    const exercise29 = await currentExercise(page, 29);
    expect(exercise29).toMatchObject({ skill: 'comparison', level: 1 });
    await page.reload();
    await expect(state(page)).toHaveAttribute('data-state', 'paused');
    await page.getByTestId('resume').click();
    await expect(page.getByTestId('prompt')).toBeVisible();
    await answerAndContinue(page);
    for (const index of [30, 31, 32, 33, 34]) {
      await currentExercise(page, index);
      await answerAndContinue(page);
    }

    const next = await currentExercise(page, 35);
    expect(next).toMatchObject({ skill: 'counting', level: 2 });

    const store = (await readStore(page)) as unknown as {
      attempts: Array<{ skill: string; level: number; firstTryUnaided: boolean; learnerId: string }>;
    };
    expect(store.attempts).toHaveLength(35);
    expect(store.attempts.every((a) => a.learnerId === 'local' && a.firstTryUnaided)).toBe(true);
  });
});
