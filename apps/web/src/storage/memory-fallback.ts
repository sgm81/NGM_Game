import type { SessionRepository } from '@nubo/exercise-engine';
import type { ActivitySession, Attempt } from '@nubo/shared-types';

/** Used when IndexedDB is unavailable. Works for the visit but is lost on reload. */
export class InMemoryRepository implements SessionRepository {
  private session: ActivitySession | null = null;
  readonly attempts = new Map<string, Attempt>();

  async saveSession(session: ActivitySession): Promise<void> {
    this.session = structuredClone(session);
  }

  async recordAttempt(attempt: Attempt): Promise<void> {
    if (!this.attempts.has(attempt.id)) this.attempts.set(attempt.id, structuredClone(attempt));
  }

  async loadActive(): Promise<ActivitySession | null> {
    return this.session ? structuredClone(this.session) : null;
  }
}
