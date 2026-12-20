import { expect, test, type Page } from '@playwright/test';
import {
  DESKTOP,
  SECOND,
  TABLET,
  answerCorrectly,
  chooseAnswer,
  answerWrongly,
  installFakeVoice,
  installPausedClockFresh,
  readStore,
  seedCompletedAssessment,
  shownExercise,
  state,
} from './helpers';

const prompt = (page: Page) => page.getByTestId('prompt');

/** Answers the exercise on screen following a policy and lets the correction end. */
async function answer(page: Page, right: (skill: string, level: number) => boolean) {
  const { skill, level } = await shownExercise(page);
  if (right(skill, level)) await answerCorrectly(page);
  else await answerWrongly(page);
  await expect(page.getByTestId('feedback')).toBeVisible();
  await page.clock.runFor(2 * SECOND);
}

/** The nine questions; afterwards the closing screen is shown. */
async function finishAssessment(page: Page, right: (skill: string, level: number) => boolean) {
  await page.getByTestId('assessment-start').click();
  await expect(prompt(page)).toBeVisible();
  const asked: Array<[string, number]> = [];
  for (let i = 0; i < 9; i++) {
    await expect(prompt(page)).toBeVisible();
    const { skill, level } = await shownExercise(page);
    asked.push([skill, level]);
    await answer(page, right);
  }
  await expect(page.getByTestId('assessment-finished')).toBeVisible();
  return asked;
}

/** Level of the first three practice exercises after the assessment (one per skill). */
async function firstPracticeLevels(page: Page): Promise<string[]> {
  await page.getByTestId('start').click();
  const levels: string[] = [];
  for (let i = 0; i < 3; i++) {
    await expect(prompt(page)).toBeVisible();
    const { skill, level } = await shownExercise(page);
    levels.push(`${skill}-${level}`);
    await answerCorrectly(page);
    await expect(page.getByTestId('feedback')).toBeVisible();
    await page.clock.runFor(2 * SECOND);
  }
  return levels;
}

test.describe('initial assessment (RF04)', () => {
  test('Primera visita: the welcome offers «Vamos a conocernos», not practice', async ({ page }) => {
    await installPausedClockFresh(page);
    await expect(page.getByTestId('assessment-welcome')).toContainText('Vamos a conocernos');
    await expect(page.getByTestId('start')).toHaveCount(0);
    await expect(page.getByTestId('star-path')).toHaveCount(0);
    await expect(state(page)).toHaveAttribute('data-state', 'assessment-idle');
  });

  test('Abrir la bienvenida y volver no registra intentos', async ({ page }) => {
    await installPausedClockFresh(page);
    await page.reload();
    await page.getByTestId('assessment-welcome').waitFor();
    await page.goto('about:blank');
    await page.goto('/');
    await page.getByTestId('assessment-welcome').waitFor();
    const store = await readStore(page);
    expect(store.attempts).toHaveLength(0);
    expect(store.assessmentAttempts).toHaveLength(0);
    expect(store.sessions).toHaveLength(0);
    expect(store.assessmentSessions).toHaveLength(0);
  });

  test('Tras finalizar el diagnóstico, la próxima entrada ofrece práctica en el nivel colocado (todo acertado)', async ({
    page,
  }) => {
    await installPausedClockFresh(page);
    const asked = await finishAssessment(page, () => true);
    // 3 per skill, alternating, level 1 first and level 2 after a hit.
    expect(asked.map(([skill]) => skill)).toEqual([
      'counting', 'comparison', 'addition', 'counting', 'comparison', 'addition', 'counting', 'comparison', 'addition',
    ]);
    expect(asked.slice(0, 3).map(([, l]) => l)).toEqual([1, 1, 1]);
    expect(asked.slice(3).map(([, l]) => l)).toEqual([2, 2, 2, 2, 2, 2]);

    const done = await readStore(page);
    expect(done.attempts).toHaveLength(0); // practice has no attempts: the assessment is apart
    expect(done.assessmentAttempts).toHaveLength(9);
    expect(done.assessmentSessions[0]).toMatchObject({ status: 'completed' });
    await expect
      .poll(async () => (await readStore(page)).progress[0]?.decisions.map((d) => `${d.outcome}:${d.next}`))
      .toEqual(['place:counting-2', 'place:comparison-2', 'place:addition-2']);
    const reasons = (await readStore(page)).progress[0]!.decisions;
    expect(reasons.every((d) => d.reason.startsWith('Diagnóstico de') && d.attemptIds.length === 3)).toBe(true);

    // The button leads to the practice welcome, and so does the next entry.
    await page.getByTestId('assessment-continue').click();
    await expect(page.getByTestId('start')).toBeVisible();
    await page.reload();
    await expect(page.getByTestId('start')).toBeVisible();
    await expect(page.getByTestId('assessment-welcome')).toHaveCount(0);
    expect(await firstPracticeLevels(page)).toEqual(['counting-2', 'comparison-2', 'addition-2']);
  });

  test('a profile that misses everything is placed at level 1 and practice starts there', async ({ page }) => {
    await installPausedClockFresh(page);
    const asked = await finishAssessment(page, () => false);
    expect(asked.map(([, l]) => l)).toEqual([1, 1, 1, 1, 1, 1, 1, 1, 1]);
    await expect
      .poll(async () => (await readStore(page)).progress[0]?.decisions.map((d) => d.next))
      .toEqual(['counting-1', 'comparison-1', 'addition-1']);
    await page.getByTestId('assessment-continue').click();
    expect(await firstPracticeLevels(page)).toEqual(['counting-1', 'comparison-1', 'addition-1']);
  });

  test('a mixed profile places each skill on its own', async ({ page }) => {
    await installPausedClockFresh(page);
    await finishAssessment(page, (skill) => skill === 'addition');
    await page.getByTestId('assessment-continue').click();
    expect(await firstPracticeLevels(page)).toEqual(['counting-1', 'comparison-1', 'addition-2']);
  });

  test('Recarga a mitad del diagnóstico: resumes the same exercise with the answers kept', async ({ page }) => {
    await installPausedClockFresh(page);
    await page.getByTestId('assessment-start').click();
    for (let i = 0; i < 4; i++) {
      await expect(prompt(page)).toBeVisible();
      await answer(page, () => true);
    }
    await expect(prompt(page)).toBeVisible();
    const id = await prompt(page).getAttribute('data-exercise-id');
    const text = await prompt(page).innerText();
    const options = await page.locator('[data-testid^="option-"]').allInnerTexts();
    await shownExercise(page); // the pending exercise is saved
    await page.reload();
    await expect(state(page)).toHaveAttribute('data-state', 'assessment-paused');
    await expect(page.getByTestId('assessment-welcome')).toHaveCount(0);
    await page.getByTestId('resume').click();
    await expect(prompt(page)).toHaveAttribute('data-exercise-id', id!);
    await expect(prompt(page)).toHaveText(text);
    expect(await page.locator('[data-testid^="option-"]').allInnerTexts()).toEqual(options);
    expect((await readStore(page)).assessmentAttempts).toHaveLength(4);
    // Finish: five more answers, nine in total, none repeated.
    for (let i = 0; i < 5; i++) {
      await expect(prompt(page)).toBeVisible();
      await answer(page, () => true);
    }
    await expect(page.getByTestId('assessment-finished')).toBeVisible();
    const attempts = (await readStore(page)).assessmentAttempts;
    expect(attempts).toHaveLength(9);
    expect(new Set(attempts.map((a) => a.id)).size).toBe(9);
  });

  test('Pausa: resumes the same exercise and records nothing', async ({ page }) => {
    await installPausedClockFresh(page);
    await page.getByTestId('assessment-start').click();
    await expect(prompt(page)).toBeVisible();
    const id = await prompt(page).getAttribute('data-exercise-id');
    await page.getByTestId('pause').click();
    await page.clock.runFor(120 * SECOND);
    await page.getByTestId('resume').click();
    await expect(prompt(page)).toHaveAttribute('data-exercise-id', id!);
    expect((await readStore(page)).assessmentAttempts).toHaveLength(0);
  });

  test('Un doble envío no duplica la respuesta', async ({ page }) => {
    await installPausedClockFresh(page);
    await page.getByTestId('assessment-start').click();
    await expect(prompt(page)).toBeVisible();
    const { skill } = await shownExercise(page);
    expect(skill).toBe('counting');
    const solution = await page.evaluate(
      async () => {
        const open = indexedDB.open('nubo');
        const db: IDBDatabase = await new Promise((resolve) => (open.onsuccess = () => resolve(open.result)));
        const sessions = await new Promise<Array<{ currentExercise: { solutionOptionId: string } | null }>>((resolve) => {
          const request = db.transaction('assessment-sessions').objectStore('assessment-sessions').getAll();
          request.onsuccess = () => resolve(request.result);
        });
        db.close();
        return sessions[0]!.currentExercise!.solutionOptionId;
      },
    );
    await chooseAnswer(page, solution);
    await page.getByTestId('confirm').dblclick();
    await expect(page.getByTestId('feedback')).toBeVisible();
    await expect.poll(async () => (await readStore(page)).assessmentAttempts.length).toBe(1);
    await page.clock.runFor(SECOND);
    expect((await readStore(page)).assessmentAttempts).toHaveLength(1);
  });

  test('Un fallo no se señala: thanks, no solution and no mistake marks', async ({ page }) => {
    await installPausedClockFresh(page);
    await page.getByTestId('assessment-start').click();
    await expect(prompt(page)).toBeVisible();
    await answerWrongly(page);
    const feedback = page.getByTestId('feedback');
    await expect(feedback).toContainText('¡Gracias!');
    await expect(feedback).toContainText('¡Vamos con otro!');
    await expect(feedback).not.toContainText(/casi|era el/i);
    const states = await page
      .locator('[data-testid^="option-"]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('data-state')));
    expect(states.every((s) => s === 'idle')).toBe(true);
  });

  test('Más de 600 segundos activos no lo cierran', async ({ page }) => {
    await installPausedClockFresh(page);
    await page.getByTestId('assessment-start').click();
    await expect(prompt(page)).toBeVisible();
    await page.clock.runFor(650 * SECOND);
    await expect(prompt(page)).toBeVisible();
    await expect(page.getByTestId('assessment-finished')).toHaveCount(0);
    const [session] = (await readStore(page)).assessmentSessions;
    expect(session).toMatchObject({ status: 'in_progress' });
    await expect.poll(async () => (await readStore(page)).assessmentSessions[0]!.activeMs).toBeGreaterThanOrEqual(645 * SECOND);
  });

  test('Quien ya practicó salta el diagnóstico (attempts stored)', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('assessment-start').waitFor();
    await page.evaluate(async () => {
      const open = indexedDB.open('nubo');
      const db: IDBDatabase = await new Promise((resolve) => (open.onsuccess = () => resolve(open.result)));
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction('attempts', 'readwrite');
        tx.objectStore('attempts').put({
          id: 'old-attempt', learnerId: 'local', sessionId: 'old', exerciseId: 'old-ex-0', skill: 'counting', level: 1,
          template: 'counting', comboKey: 'counting:1:3', answerOptionId: 'n3', result: 'correct', firstTryUnaided: true,
          order: 1, activeMsAtSubmit: 1000, submittedAt: '2026-01-01T09:00:00.000Z',
        });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    });
    await page.reload();
    await expect(page.getByTestId('start')).toBeVisible();
    await expect(page.getByTestId('assessment-welcome')).toHaveCount(0);
  });

  test('a finished assessment seeded as a profile offers practice (helper sanity)', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('assessment-start').waitFor();
    await seedCompletedAssessment(page);
    await page.reload();
    await expect(page.getByTestId('start')).toBeVisible();
  });

  test('Bienvenida hablada: the speaker reads the introduction', async ({ page }) => {
    await installFakeVoice(page);
    await installPausedClockFresh(page);
    await page.getByTestId('assessment-speaker').click();
    await page.clock.runFor(300);
    const spoken = await page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken);
    expect(spoken).toEqual(['¡Vamos a conocernos! Te voy a enseñar unos dibujos. Tú me dices cuántos hay.']);
  });

  for (const [name, size] of [
    ['escritorio', DESKTOP],
    ['tablet', TABLET],
  ] as const) {
    test(`the assessment screens fit without scrolling at ${name}`, async ({ page }) => {
      await page.setViewportSize(size);
      await installPausedClockFresh(page);
      const fits = () =>
        page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1);
      expect(await fits()).toBe(true);
      await page.getByTestId('assessment-start').click();
      await expect(prompt(page)).toBeVisible();
      expect(await fits()).toBe(true);
      await answerWrongly(page);
      await expect(page.getByTestId('feedback')).toBeVisible();
      expect(await fits()).toBe(true);
    });
  }
});
