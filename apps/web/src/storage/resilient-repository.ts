import type { SessionRepository } from '@nubo/exercise-engine';
import type { LearnerStore, SessionHistory } from './learner-store';
import type { ActivitySession, Attempt, LearnerProgress } from '@nubo/shared-types';

export interface SyncState {
  /**
   * A save failed and data is held in memory until a retry succeeds. Normal
   * in-flight writes do not count, so the indicator never flashes on success.
   */
  unsaved: boolean;
}

export interface ResilientOptions {
  /** Injected so tests control retries. Defaults to setTimeout. */
  schedule?: (fn: () => void, delayMs: number) => unknown;
  retryDelaysMs?: number[];
}

const DEFAULT_RETRY_DELAYS = [500, 1000, 2000, 5000, 10_000];

/**
 * Wraps a repository so a failing store never loses an answer or blocks the
 * activity. Writes are acknowledged as soon as they are queued; the queue is
 * flushed in order and retried with backoff until the store accepts it.
 * Attempts are all kept; for sessions only the latest state matters.
 */
export class ResilientRepository implements SessionRepository, LearnerStore, SessionHistory {
  private pendingAttempts = new Map<string, Attempt>();
  private latestSession: ActivitySession | null = null;
  private sessionDirty = false;
  private latestProgress: LearnerProgress | null = null;
  private progressDirty = false;
  private flushing = false;
  private retryHandle: unknown = null;
  private failures = 0;
  private failing = false;
  private listeners = new Set<(state: SyncState) => void>();
  private lastPublished = false;
  private readonly schedule: (fn: () => void, delayMs: number) => unknown;
  private readonly retryDelays: number[];

  constructor(
    private readonly inner: SessionRepository & LearnerStore,
    options: ResilientOptions = {},
  ) {
    this.schedule = options.schedule ?? ((fn, ms) => setTimeout(fn, ms));
    this.retryDelays = options.retryDelaysMs ?? DEFAULT_RETRY_DELAYS;
  }

  getState(): SyncState {
    const pending = this.pendingAttempts.size > 0 || this.sessionDirty || this.progressDirty;
    return { unsaved: this.failing && pending };
  }

  subscribe(listener: (state: SyncState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  async saveSession(session: ActivitySession): Promise<void> {
    this.latestSession = session;
    this.sessionDirty = true;
    this.publish();
    void this.flush();
  }

  async recordAttempt(attempt: Attempt): Promise<void> {
    this.pendingAttempts.set(attempt.id, attempt);
    this.publish();
    void this.flush();
  }

  async saveProgress(progress: LearnerProgress): Promise<void> {
    this.latestProgress = progress;
    this.progressDirty = true;
    this.publish();
    void this.flush();
  }

  async loadAttempts(learnerId: string): Promise<Attempt[]> {
    const stored = await this.inner.loadAttempts(learnerId);
    const ids = new Set(stored.map((a) => a.id));
    // Attempts still waiting to be saved belong to the learner's history too.
    const waiting = [...this.pendingAttempts.values()].filter(
      (a) => a.learnerId === learnerId && !ids.has(a.id),
    );
    return [...stored, ...waiting];
  }

  /** Stored practice sessions, with the one still waiting to be saved taking the place of its older copy. */
  async loadSessions(): Promise<ActivitySession[]> {
    const inner = this.inner as Partial<SessionHistory>;
    const stored = inner.loadSessions ? await inner.loadSessions() : [];
    if (!this.latestSession) return stored;
    return [...stored.filter((s) => s.id !== this.latestSession!.id), this.latestSession];
  }

  async loadProgress(learnerId: string): Promise<LearnerProgress | null> {
    if (this.latestProgress?.learnerId === learnerId) return this.latestProgress;
    return this.inner.loadProgress(learnerId);
  }

  async loadActive(): Promise<ActivitySession | null> {
    // Anything still in memory is newer than what the store holds.
    if (this.latestSession) return this.latestSession;
    return this.inner.loadActive();
  }

  /** Resolves when the queue is empty (or has been stopped by a failure). */
  async flush(): Promise<void> {
    if (this.flushing) return;
    this.flushing = true;
    try {
      // Keep going until nothing is pending: items can arrive while a write is in flight.
      for (;;) {
        const next = this.pendingAttempts.entries().next();
        if (!next.done) {
          const [id, attempt] = next.value;
          await this.inner.recordAttempt(attempt);
          this.pendingAttempts.delete(id);
          continue;
        }
        if (this.sessionDirty && this.latestSession) {
          const snapshot = this.latestSession;
          await this.inner.saveSession(snapshot);
          // Only clear the flag if nothing newer arrived while saving.
          if (this.latestSession === snapshot) this.sessionDirty = false;
          continue;
        }
        if (this.progressDirty && this.latestProgress) {
          const snapshot = this.latestProgress;
          await this.inner.saveProgress(snapshot);
          if (this.latestProgress === snapshot) this.progressDirty = false;
          continue;
        }
        break;
      }
      this.failures = 0;
      this.failing = false;
    } catch {
      this.failing = true;
      this.scheduleRetry();
    } finally {
      this.flushing = false;
      this.publish();
    }
  }

  private scheduleRetry(): void {
    if (this.retryHandle !== null) return;
    const delay = this.retryDelays[Math.min(this.failures, this.retryDelays.length - 1)] ?? 10_000;
    this.failures++;
    this.retryHandle = this.schedule(() => {
      this.retryHandle = null;
      void this.flush();
    }, delay);
  }

  private publish(): void {
    const state = this.getState();
    if (state.unsaved === this.lastPublished) return;
    this.lastPublished = state.unsaved;
    for (const listener of this.listeners) listener(state);
  }
}
