import { expect, type Page } from '@playwright/test';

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

/** Taps the correct option for the exercise on screen. */
export async function answerCorrectly(page: Page) {
  const prompt = await page.getByTestId('prompt').innerText();
  const target = prompt.match(/\d/)![0];
  await page.getByTestId(`option-n${target}`).click();
}

export const state = (page: Page) => page.getByTestId('screen');

/** Taps an option that is not the correct one. */
export async function answerWrongly(page: Page) {
  const prompt = await page.getByTestId('prompt').innerText();
  const target = prompt.match(/\d/)![0];
  const wrong = (await page.locator('[data-testid^="option-"]').evaluateAll((els) =>
    els.map((el) => el.getAttribute('data-testid')!),
  )).find((id) => id !== `option-n${target}`)!;
  await page.getByTestId(wrong).click();
}

export const TABLET = { width: 820, height: 1180 };
export const DESKTOP = { width: 1280, height: 800 };
