import type { SessionRepository } from '@nubo/exercise-engine';
import type { ActivitySession, Attempt } from '@nubo/shared-types';
import type { NuboDatabase } from './db';
import type { LearnerStore } from './learner-store';

/**
 * What the initial assessment keeps: its sessions and answers, apart from practice. It shares the
 * learner's progress with practice, because the placement is part of the adaptive state.
 */
export type AssessmentRepository = SessionRepository & LearnerStore;

/** The assessment's sessions and answers in IndexedDB; progress is the one of the practice repository. */
export class IndexedDbAssessmentRepository implements AssessmentRepository {
  constructor(private readonly db: NuboDatabase) {}

  async saveSession(session: ActivitySession): Promise<void> {
    await this.db.put('assessment-sessions', session);
  }

  /** Idempotent by id, like practice attempts. */
  async recordAttempt(attempt: Attempt): Promise<void> {
    const tx = this.db.transaction('assessment-attempts', 'readwrite');
    try {
      if ((await tx.store.get(attempt.id)) === undefined) await tx.store.add(attempt);
      await tx.done;
    } catch (error) {
      if ((error as { name?: string } | null)?.name === 'ConstraintError') return;
      throw error;
    }
  }

  async loadActive(): Promise<ActivitySession | null> {
    const cursor = await this.db
      .transaction('assessment-sessions')
      .store.index('by-updated')
      .openCursor(null, 'prev');
    return cursor?.value ?? null;
  }

  async loadAttempts(learnerId: string): Promise<Attempt[]> {
    const all = await this.db.getAll('assessment-attempts');
    return all.filter((a) => a.learnerId === learnerId);
  }

  loadProgress: LearnerStore['loadProgress'] = async (learnerId) =>
    (await this.db.get('progress', learnerId)) ?? null;

  saveProgress: LearnerStore['saveProgress'] = async (progress) => {
    await this.db.put('progress', progress);
  };
}

/** Used when IndexedDB is unavailable. Progress is delegated to the practice repository's. */
export class InMemoryAssessmentRepository implements AssessmentRepository {
  private session: ActivitySession | null = null;
  readonly attempts = new Map<string, Attempt>();

  constructor(private readonly progress: LearnerStore) {}

  async saveSession(session: ActivitySession): Promise<void> {
    this.session = structuredClone(session);
  }

  async recordAttempt(attempt: Attempt): Promise<void> {
    if (!this.attempts.has(attempt.id)) this.attempts.set(attempt.id, structuredClone(attempt));
  }

  async loadActive(): Promise<ActivitySession | null> {
    return this.session ? structuredClone(this.session) : null;
  }

  async loadAttempts(learnerId: string): Promise<Attempt[]> {
    return [...this.attempts.values()].filter((a) => a.learnerId === learnerId).map((a) => structuredClone(a));
  }

  loadProgress: LearnerStore['loadProgress'] = (learnerId) => this.progress.loadProgress(learnerId);
  saveProgress: LearnerStore['saveProgress'] = (progress) => this.progress.saveProgress(progress);
}
