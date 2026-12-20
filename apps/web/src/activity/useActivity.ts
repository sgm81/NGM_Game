import {
  LOCAL_LEARNER_ID,
  createActivityMachine,
  elapsedActiveMs,
  ACTIVITY_DURATION_MS,
  type ActivityEvent,
  type ActivityMachine,
} from '@nubo/exercise-engine';
import { ASSESSMENT } from '@nubo/adaptive-engine';
import type { ActivitySession } from '@nubo/shared-types';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createActor, type Actor, type SnapshotFrom } from 'xstate';
import { createStorage, type StorageHandle } from '../storage';
import type { ExerciseSource, SessionRepository } from '@nubo/exercise-engine';
import { createAssessmentRuntime } from './assessment-runtime';
import { browserClock } from './browser-clock';
import { createAdaptiveRuntime, loadAdaptiveHistory, type AdaptiveRuntime } from './adaptive-runtime';
import { bindVisibility } from './visibility';

export type ActivitySnapshot = SnapshotFrom<ActivityMachine>;

export interface UseActivityOptions {
  /** Injected in tests. Defaults to IndexedDB with an in-memory fallback. */
  storage?: StorageHandle;
  feedbackMs?: number;
  /**
   * `practice` (default): the 10-minute activity. `assessment`: the initial assessment (RF04), its own
   * short session with its own storage, closed by the number of exercises, not by the 10 minutes.
   */
  variant?: 'practice' | 'assessment';
  /**
   * The family panel covers the screen. Whatever is running is paused, so its active time stops
   * even if the panel was reached by typing its address.
   */
  suspended?: boolean;
}

/** What the activity machine needs from the variant being run. */
interface Runtime {
  repository: SessionRepository;
  exerciseSource: ExerciseSource;
}

export interface ActivityView {
  ready: boolean;
  snapshot: ActivitySnapshot | null;
  /** Active time remaining, refreshed a few times per second while running. */
  remainingMs: number;
  /** An answer or session is held in memory because saving failed. */
  unsaved: boolean;
  /** False when IndexedDB is unavailable and progress will not survive a reload. */
  persistent: boolean;
  send: (event: ActivityEvent) => void;
  /** Forget the finished activity and get ready for a new one. */
  startNew: () => void;
}

const REFRESH_MS = 250;

/**
 * Sessions saved before the generators existed carry an exercise without `params`.
 * They cannot be drawn, so they are discarded and the child sees the welcome (design D3).
 */
export function usableSession(saved: ActivitySession | null): ActivitySession | null {
  const exercise = saved?.currentExercise;
  if (exercise && !(exercise as { params?: unknown }).params) return null;
  return saved;
}

export function useActivity(options: UseActivityOptions = {}): ActivityView {
  const [storage, setStorage] = useState<StorageHandle | null>(options.storage ?? null);
  const [restored, setRestored] = useState<ActivitySession | null | undefined>(undefined);
  const [runtime, setRuntime] = useState<Runtime | null>(null);
  const variant = options.variant ?? 'practice';
  const [generation, setGeneration] = useState(0);
  const [snapshot, setSnapshot] = useState<ActivitySnapshot | null>(null);
  const [remainingMs, setRemainingMs] = useState(ACTIVITY_DURATION_MS);
  const [unsaved, setUnsaved] = useState(false);
  const actorRef = useRef<Actor<ActivityMachine> | null>(null);

  // Open storage and read the saved session once.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const handle = options.storage ?? (await createStorage());
      let nextRuntime: Runtime;
      let saved: ActivitySession | null;
      if (variant === 'assessment') {
        const assessment = handle.assessment;
        if (!assessment) throw new Error('This storage has no assessment repository');
        saved = await assessment.loadActive();
        const attempts = (await assessment.loadAttempts(LOCAL_LEARNER_ID)).filter((a) => a.skill);
        nextRuntime = createAssessmentRuntime(assessment, { attempts });
      } else {
        saved = await handle.repository.loadActive();
        const history = await loadAdaptiveHistory(handle.repository, undefined, handle.assessment);
        nextRuntime = createAdaptiveRuntime(handle.repository, history);
      }
      if (cancelled) return;
      setRuntime(nextRuntime);
      setStorage(handle);
      setRestored(usableSession(saved));
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Create the actor when storage is ready (and again for each new activity).
  useEffect(() => {
    if (!storage || !runtime || restored === undefined) return;
    const machine = createActivityMachine(
      {
        clock: browserClock,
        exerciseSource: runtime.exerciseSource,
        repository: runtime.repository,
        ids: { newId: () => crypto.randomUUID() },
      },
      variant === 'assessment'
        ? { feedbackMs: options.feedbackMs, durationMs: ASSESSMENT.maxActiveMs, maxExercises: ASSESSMENT.totalQuestions }
        : { feedbackMs: options.feedbackMs },
    );
    const actor = createActor(machine, {
      clock: browserClock,
      input: { restored: generation === 0 ? restored : null },
    });
    actorRef.current = actor;
    const sub = actor.subscribe((s) => setSnapshot(s));
    const unbind = bindVisibility(document, (e) => actor.send(e));
    const unsubscribeSync = (variant === 'assessment' ? storage.assessment! : storage.repository).subscribe((s) =>
      setUnsaved(s.unsaved),
    );
    actor.start();
    setSnapshot(actor.getSnapshot());

    const refresh = window.setInterval(() => {
      const context = actor.getSnapshot().context;
      const elapsed = Math.min(ACTIVITY_DURATION_MS, elapsedActiveMs(context, browserClock.now()));
      setRemainingMs(ACTIVITY_DURATION_MS - elapsed);
    }, REFRESH_MS);
    setRemainingMs(
      ACTIVITY_DURATION_MS -
        Math.min(ACTIVITY_DURATION_MS, elapsedActiveMs(actor.getSnapshot().context, browserClock.now())),
    );

    return () => {
      window.clearInterval(refresh);
      unsubscribeSync();
      unbind();
      sub.unsubscribe();
      actor.stop();
      actorRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storage, runtime, restored, generation]);

  const ready = snapshot !== null;
  useEffect(() => {
    if (options.suspended && ready) actorRef.current?.send({ type: 'PAUSE' });
  }, [options.suspended, ready]);

  const send = useCallback((event: ActivityEvent) => actorRef.current?.send(event), []);
  const startNew = useCallback(() => setGeneration((g) => g + 1), []);

  return {
    ready,
    snapshot,
    remainingMs,
    unsaved,
    persistent: storage?.persistent ?? true,
    send,
    startNew,
  };
}
