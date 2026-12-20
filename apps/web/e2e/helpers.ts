import { expect, type Page } from '@playwright/test';
import { THEME_OBJECTS, generateExercise } from '@nubo/exercise-generators';
import type { ActivitySession, Exercise, Skill, ThemeId } from '@nubo/shared-types';

export const SECOND = 1000;

export interface StoredAttempt {
  id: string;
  sessionId: string;
  exerciseId: string;
  answerOptionId: string;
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
    const result = {
      sessions: await all<unknown>('sessions'),
      attempts: await all<unknown>('attempts'),
      assessmentSessions: await all<unknown>('assessment-sessions'),
      assessmentAttempts: await all<unknown>('assessment-attempts'),
      progress: await all<unknown>('progress'),
    };
    db.close();
    return result as {
      sessions: StoredSession[];
      attempts: StoredAttempt[];
      assessmentSessions: StoredSession[];
      assessmentAttempts: StoredAttempt[];
      progress: Array<{ skills: Record<string, { target: string }>; decisions: Array<{ outcome: string; next: string; reason: string; attemptIds: string[] }> }>;
    };
  });
}

/** Waits until the latest saved session reaches the expected active time. */
export async function expectSavedActiveMs(page: Page, activeMs: number) {
  await expect
    .poll(async () => Math.max(0, ...(await readStore(page)).sessions.map((s) => s.activeMs)))
    .toBe(activeMs);
}

/** Writes one object into a store of the app's IndexedDB, as a test fixture. */
async function seedStore(page: Page, store: string, value: unknown) {
  await page.evaluate(
    async ({ store: name, value: item }) => {
      const open = indexedDB.open('nubo');
      const db: IDBDatabase = await new Promise((resolve, reject) => {
        open.onsuccess = () => resolve(open.result);
        open.onerror = () => reject(open.error);
      });
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(name, 'readwrite');
        tx.objectStore(name).put(item);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    },
    { store, value },
  );
}

/**
 * Leaves the profile as if the initial assessment had already been finished, so tests of the
 * practice start from its welcome. The app must have been opened once (it creates the database).
 */
export async function seedCompletedAssessment(page: Page) {
  const at = '2026-01-01T09:50:00.000Z';
  await seedStore(page, 'assessment-sessions', {
    id: 'seeded-assessment',
    status: 'completed',
    activeMs: 180_000,
    currentExercise: null,
    phase: null,
    exercisesPresented: 9,
    attemptCount: 9,
    pendingAttempt: null,
    unansweredExerciseIds: [],
    startedAt: at,
    updatedAt: at,
    completedAt: at,
  });
}

/** Opens the app with a finished assessment, ready on the practice welcome. */
export async function gotoPractice(page: Page) {
  await page.goto('/');
  await page.getByTestId('assessment-start').waitFor();
  await seedCompletedAssessment(page);
  await page.reload();
  await page.getByTestId('start').waitFor();
}

/**
 * Installs a fake clock that only moves when a test calls `page.clock.runFor`.
 * Without pausing, Playwright's clock keeps ticking in real time between actions.
 * The profile skips the assessment: it opens on the practice welcome.
 */
export async function installPausedClock(page: Page) {
  await page.clock.install({ time: new Date('2026-01-01T10:00:00Z') });
  await gotoPractice(page);
  await page.clock.pauseAt(new Date('2026-01-01T10:00:01Z'));
}

/** Like `installPausedClock` but on a brand new profile: the first thing offered is the assessment. */
export async function installPausedClockFresh(page: Page) {
  await page.clock.install({ time: new Date('2026-01-01T10:00:00Z') });
  await page.goto('/');
  await page.getByTestId('assessment-start').waitFor();
  await page.clock.pauseAt(new Date('2026-01-01T10:00:01Z'));
}

export async function startActivity(page: Page) {
  await installPausedClock(page);
  await page.getByTestId('start').click();
  await expect(page.getByTestId('prompt')).toBeVisible();
}

/** The exercise on screen, read from whichever saved session holds it (the only place that knows the stored format). */
export async function shownExerciseFull(page: Page): Promise<Exercise> {
  const shown = await page.getByTestId('prompt').getAttribute('data-exercise-id');
  let found: Exercise | null = null;
  await expect
    .poll(async () => {
      // Practice or assessment: whichever saved session holds the exercise on screen.
      const store = await readStore(page);
      const sessions = [...store.sessions, ...store.assessmentSessions] as unknown as Array<{ currentExercise: Exercise | null }>;
      found = sessions.find((x) => x.currentExercise?.id === shown)?.currentExercise ?? null;
      return found !== null;
    })
    .toBe(true);
  return found!;
}

/** Id of the correct option of the exercise on screen (`currentExercise.solutionOptionId`). */
export async function solutionOptionId(page: Page): Promise<string> {
  return (await shownExerciseFull(page)).solutionOptionId;
}

/** Skill and level of the exercise on screen, read from whichever saved session holds it. */
export async function shownExercise(page: Page): Promise<{ id: string; skill: Skill; level: number }> {
  const e = await shownExerciseFull(page);
  return { id: e.id, skill: e.skill, level: e.level };
}

/**
 * Picks an answer like a child: taps the option, or types the number on the on-screen keypad. It does
 * NOT send it: `confirmAnswer` presses «¡Listo!». `tap` uses touch events.
 */
export async function chooseAnswer(page: Page, answerId: string, tap = false) {
  const exercise = await shownExerciseFull(page);
  const press = (testId: string) => (tap ? page.getByTestId(testId).tap() : page.getByTestId(testId).click());
  if (exercise.answerMode === 'keypad') {
    for (const digit of answerId.slice(1)) await press(`key-${digit}`);
  } else {
    await press(`option-${answerId}`);
  }
}

export const confirmAnswer = (page: Page, tap = false) =>
  tap ? page.getByTestId('confirm').tap() : page.getByTestId('confirm').click();

/** An answer id that is NOT the solution of the exercise on screen. */
export async function wrongAnswerId(page: Page): Promise<string> {
  const e = await shownExerciseFull(page);
  if (e.answerMode === 'keypad') {
    const n = Number(e.solutionOptionId.slice(1));
    return `n${n === 1 ? 2 : 1}`;
  }
  return e.options.find((o) => o.id !== e.solutionOptionId)!.id;
}

/** Chooses the correct answer for the exercise on screen and sends it with «¡Listo!». */
export async function answerCorrectly(page: Page, tap = false) {
  await chooseAnswer(page, await solutionOptionId(page), tap);
  await confirmAnswer(page, tap);
}

export const state = (page: Page) => page.getByTestId('screen');

/** Chooses a wrong answer and sends it. */
export async function answerWrongly(page: Page, tap = false) {
  await chooseAnswer(page, await wrongAnswerId(page), tap);
  await confirmAnswer(page, tap);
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
  await page.getByTestId('assessment-start').waitFor();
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

/**
 * Replaces the browser's speech synthesis with a fake Spanish voice. Every phrase read is logged in
 * `window.__spoken` and ends 200 ms later of the PAGE's clock (so a paused clock keeps it "speaking").
 * Call before `page.goto`.
 */
export async function installFakeVoice(page: Page, voices: Array<{ lang: string; name: string }> = [{ lang: 'es-ES', name: 'Voz de prueba' }]) {
  await page.addInitScript((fakeVoices) => {
    const w = window as unknown as Record<string, unknown> & { __spoken: string[]; __cancelled: number };
    w.__spoken = [];
    w.__cancelled = 0;
    let current: { u: { onend?: () => void; onerror?: () => void }; timer: ReturnType<typeof setTimeout> } | null = null;
    const define = (name: string, value: unknown) =>
      Object.defineProperty(window, name, { value, configurable: true, writable: true });
    define('SpeechSynthesisUtterance', class {
      lang = '';
      voice: unknown = null;
      rate = 1;
      pitch = 1;
      volume = 1;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(public text: string) {}
    });
    define('speechSynthesis', {
      getVoices: () => fakeVoices,
      addEventListener: () => {},
      removeEventListener: () => {},
      speak(u: { text: string; onend?: () => void }) {
        if (u.text === '') return;
        w.__spoken.push(u.text);
        const timer = setTimeout(() => {
          current = null;
          u.onend?.();
        }, 200);
        current = { u, timer };
      },
      cancel() {
        if (!current) return;
        clearTimeout(current.timer);
        const { u } = current;
        current = null;
        w.__cancelled++;
        u.onerror?.();
      },
    });
  }, voices);
}

/** A browser with the speech API but no Spanish voice installed. */
export const installNoSpanishVoice = (page: Page) => installFakeVoice(page, [{ lang: 'en-US', name: 'English' }]);

export const spoken = (page: Page) => page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken);

/** Moves the paused clock forward in small steps so the fake voice finishes and the next phrase starts. */
export async function settleVoice(page: Page, ms = 600) {
  for (let t = 0; t < ms; t += 100) await page.clock.runFor(100);
}
