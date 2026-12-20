import type { SessionRepository } from '@nubo/exercise-engine';
import type { LearnerStore, SessionHistory } from './learner-store';
import type { ActivitySession, Attempt, LearnerProgress } from '@nubo/shared-types';

/** Used when IndexedDB is unavailable. Works for the visit but is lost on reload. */
export class InMemoryRepository implements SessionRepository, LearnerStore, SessionHistory {
  private session: ActivitySession | null = null;
  private readonly sessions = new Map<string, ActivitySession>();
  private readonly progress = new Map<string, LearnerProgress>();
  readonly attempts = new Map<string, Attempt>();

  async saveSession(session: ActivitySession): Promise<void> {
    this.session = structuredClone(session);
    this.sessions.set(session.id, structuredClone(session));
  }

  async recordAttempt(attempt: Attempt): Promise<void> {
    if (!this.attempts.has(attempt.id)) this.attempts.set(attempt.id, structuredClone(attempt));
  }

  async loadActive(): Promise<ActivitySession | null> {
    return this.session ? structuredClone(this.session) : null;
  }

  async loadSessions(): Promise<ActivitySession[]> {
    return [...this.sessions.values()].map((s) => structuredClone(s));
  }

  async loadAttempts(learnerId: string): Promise<Attempt[]> {
    return [...this.attempts.values()].filter((a) => a.learnerId === learnerId).map((a) => structuredClone(a));
  }

  async loadProgress(learnerId: string): Promise<LearnerProgress | null> {
    const stored = this.progress.get(learnerId);
    return stored ? structuredClone(stored) : null;
  }

  async saveProgress(progress: LearnerProgress): Promise<void> {
    this.progress.set(progress.learnerId, structuredClone(progress));
  }
}
