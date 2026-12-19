import type { SessionRepository } from '@nubo/exercise-engine';
import type { ActivitySession, Attempt } from '@nubo/shared-types';
import type { NuboDatabase } from './db';

/** SessionRepository backed by IndexedDB. */
export class IndexedDbRepository implements SessionRepository {
  constructor(private readonly db: NuboDatabase) {}

  async saveSession(session: ActivitySession): Promise<void> {
    await this.db.put('sessions', session);
  }

  /**
   * Idempotent by attempt id: an existing attempt is left untouched, so retries,
   * double submits and a replay after reload never create a second record.
   */
  async recordAttempt(attempt: Attempt): Promise<void> {
    const tx = this.db.transaction('attempts', 'readwrite');
    try {
      if ((await tx.store.get(attempt.id)) === undefined) {
        await tx.store.add(attempt);
      }
      await tx.done;
    } catch (error) {
      if (isConstraintError(error)) return; // a concurrent call stored it first
      throw error;
    }
  }

  /** The most recently updated session, completed or not. */
  async loadActive(): Promise<ActivitySession | null> {
    const cursor = await this.db
      .transaction('sessions')
      .store.index('by-updated')
      .openCursor(null, 'prev');
    return cursor?.value ?? null;
  }

  async attemptsFor(sessionId: string): Promise<Attempt[]> {
    const attempts = await this.db.getAllFromIndex('attempts', 'by-session', sessionId);
    return attempts.sort((a, b) => a.order - b.order);
  }
}

function isConstraintError(error: unknown): boolean {
  return (
    typeof error === 'object' && error !== null && (error as { name?: string }).name === 'ConstraintError'
  );
}
