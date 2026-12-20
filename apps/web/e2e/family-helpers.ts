import { expect, type Page } from '@playwright/test';
import type { ActivitySession, Attempt, Skill } from '@nubo/shared-types';

/** Writes objects into stores of the app's IndexedDB, as test fixtures (the app must have been opened once). */
export async function seedMany(page: Page, store: 'sessions' | 'attempts' | 'assessment-attempts', values: unknown[]) {
  await page.evaluate(
    async ({ name, items }) => {
      const open = indexedDB.open('nubo');
      const db: IDBDatabase = await new Promise((resolve, reject) => {
        open.onsuccess = () => resolve(open.result);
        open.onerror = () => reject(open.error);
      });
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(name, 'readwrite');
        for (const item of items) tx.objectStore(name).put(item);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    },
    { name: store, items: values },
  );
}

export function session(id: string, completedAt: string | null, activeMs: number, attemptCount: number): ActivitySession {
  return {
    id,
    status: completedAt ? 'completed' : 'in_progress',
    activeMs,
    currentExercise: null,
    phase: null,
    exercisesPresented: attemptCount,
    attemptCount,
    pendingAttempt: null,
    unansweredExerciseIds: [],
    startedAt: completedAt ?? '2026-03-02T10:00:00.000Z',
    updatedAt: completedAt ?? '2026-03-02T10:05:00.000Z',
    completedAt,
  };
}

let counter = 0;
export function answers(skill: Skill, level: 1 | 2, results: boolean[], sessionId: string, at: string, startOrder = 1): Attempt[] {
  const base = Date.parse(at);
  return results.map((ok, i) => ({
    id: `e2e-${++counter}`,
    learnerId: 'local',
    sessionId,
    exerciseId: `${sessionId}-ex-${startOrder + i}`,
    skill,
    level,
    template: skill,
    comboKey: `${skill}:${level}:${startOrder + i}`,
    answerOptionId: 'n1',
    result: ok ? 'correct' : 'incorrect',
    firstTryUnaided: true,
    order: startOrder + i,
    activeMsAtSubmit: (startOrder + i) * 1000,
    submittedAt: new Date(base + i * 1000).toISOString(),
  }));
}

/** Reads the question on screen and types its product (or a wrong number) into the gate. */
export async function answerGate(page: Page, right: boolean) {
  const text = await page.getByTestId('gate-question').innerText();
  const [, a, b] = /(\d) × (\d)/.exec(text)!;
  const product = Number(a) * Number(b);
  await page.getByTestId('gate-input').fill(String(right ? product : product + 1));
  await page.getByTestId('gate-submit').click();
}

export async function openFamily(page: Page, section: 'progreso' | 'calendario' | 'estrellas' | 'retos' | 'mensajes' = 'progreso') {
  await page.evaluate((s) => {
    window.location.hash = `#/familia/${s}`;
  }, section);
  await page.getByTestId('gate').waitFor();
  await answerGate(page, true);
  await expect(page.getByTestId('family-content')).toBeVisible();
}
