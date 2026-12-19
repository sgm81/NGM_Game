import { expect, type Page } from '@playwright/test';
import { THEME_OBJECTS, generateExercise } from '@nubo/exercise-generators';
import type { ActivitySession, Exercise, Skill, ThemeId } from '@nubo/shared-types';

export const SECOND = 1000;

export interface StoredAttempt {
  id: string;
  sessionId: string;
  exerciseId: string;
  result: 'correct' | 'incorrect';
  activeMsAtSubmit: number;
}

export interface StoredSession {
  status: string;
  phase: string | null;
  activeMs: number;
  attemptCount: number;
  unansweredExerciseIds: string[];
}

/** Reads the app's IndexedDB directly, so tests check what was really stored. */
export function readStore(page: Page) {
  return page.evaluate(async () => {
    const open = indexedDB.open('nubo');
    const db: IDBDatabase = await new Promise((resolve, reject) => {
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    const all = <T>(name: string) =>
      new Promise<T[]>((resolve, reject) => {
        const request = db.transaction(name).objectStore(name).getAll();
        request.onsuccess = () => resolve(request.result as T[]);
        request.onerror = () => reject(request.error);
      });
    const result = { sessions: await all<unknown>('sessions'), attempts: await all<unknown>('attempts') };
    db.close();
    return result as { sessions: StoredSession[]; attempts: StoredAttempt[] };
  });
}

/** Waits until the latest saved session reaches the expected active time. */
export async function expectSavedActiveMs(page: Page, activeMs: number) {
  await expect
    .poll(async () => Math.max(0, ...(await readStore(page)).sessions.map((s) => s.activeMs)))
    .toBe(activeMs);
}

/**
 * Installs a fake clock that only moves when a test calls `page.clock.runFor`.
 * Without pausing, Playwright's clock keeps ticking in real time between actions.
 */
export async function installPausedClock(page: Page) {
  await page.clock.install({ time: new Date('2026-01-01T10:00:00Z') });
  await page.goto('/');
  await page.clock.pauseAt(new Date('2026-01-01T10:00:01Z'));
}

export async function startActivity(page: Page) {
  await installPausedClock(page);
  await page.getByTestId('start').click();
  await expect(page.getByTestId('prompt')).toBeVisible();
}

/**
 * Id of the correct option of the exercise on screen, read from the saved session
 * (`currentExercise.solutionOptionId`). The only place that knows the stored format.
 */
export async function solutionOptionId(page: Page): Promise<string> {
  const shown = await page.getByTestId('prompt').getAttribute('data-exercise-id');
  let found = '';
  await expect
    .poll(async () => {
      const sessions = (await readStore(page)).sessions as unknown as Array<{
        updatedAt: string;
        currentExercise: { id: string; solutionOptionId: string } | null;
      }>;
      const latest = [...sessions].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
      if (latest?.currentExercise?.id !== shown) return null;
      found = latest.currentExercise.solutionOptionId;
      return found;
    })
    .not.toBeNull();
  return found;
}

/** Taps the correct option for the exercise on screen. */
export async function answerCorrectly(page: Page) {
  await page.getByTestId(`option-${await solutionOptionId(page)}`).click();
}

export const state = (page: Page) => page.getByTestId('screen');

/** Taps an option that is not the correct one. */
export async function answerWrongly(page: Page) {
  const solution = await solutionOptionId(page);
  const wrong = (await page.locator('[data-testid^="option-"]').evaluateAll((els) =>
    els.map((el) => el.getAttribute('data-testid')!),
  )).find((id) => id !== `option-${solution}`)!;
  await page.getByTestId(wrong).click();
}

export const TABLET = { width: 820, height: 1180 };
export const DESKTOP = { width: 1280, height: 800 };

/** A generated exercise of a skill and level, drawn with a chosen theme, found by scanning positions. */
export function pickExercise(
  skill: Skill,
  theme: ThemeId,
  objectIndex: number,
  wanted: (e: Exercise) => boolean,
): Exercise {
  // Scan until the generator itself produced this theme and object, so the prompt matches the scene.
  for (let i = 0; i < 20_000; i++) {
    const e = generateExercise(skill, 2, 'visual-review', i);
    if (e.theme === theme && e.objectKind === THEME_OBJECTS[theme][objectIndex]!.id && wanted(e)) return e;
  }
  throw new Error(`no ${skill} exercise found`);
}

/**
 * Opens the app with a saved activity whose pending exercise is the given one, paused,
 * and resumes it. The clock is paused as in startActivity.
 */
export async function resumeWithExercise(page: Page, exercise: Exercise) {
  await page.clock.install({ time: new Date('2026-01-01T10:00:00Z') });
  await page.goto('/');
  await page.getByTestId('start').waitFor();
  const now = '2026-01-01T09:59:00.000Z';
  const session: ActivitySession = {
    id: 'seeded-session',
    status: 'in_progress',
    activeMs: 0,
    currentExercise: exercise,
    phase: 'presenting',
    exercisesPresented: 1,
    attemptCount: 0,
    pendingAttempt: null,
    unansweredExerciseIds: [],
    startedAt: now,
    updatedAt: now,
    completedAt: null,
  };
  await page.evaluate(async (value) => {
    const open = indexedDB.open('nubo');
    const db: IDBDatabase = await new Promise((resolve, reject) => {
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('sessions', 'readwrite');
      tx.objectStore('sessions').put(value);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  }, session);
  await page.reload();
  await page.clock.pauseAt(new Date('2026-01-01T10:00:01Z'));
  await page.getByTestId('resume').click();
  await expect(page.getByTestId('prompt')).toBeVisible();
}
