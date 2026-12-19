import type { ActivitySession, Attempt } from '@nubo/shared-types';
import type { SessionRepository } from '../ports';

/** In-memory repository with the same idempotency rule as the real one. */
export class MemoryRepository implements SessionRepository {
  sessions = new Map<string, ActivitySession>();
  attempts = new Map<string, Attempt>();
  saveCount = 0;
  /** Every saved session, in order. */
  saveLog: ActivitySession[] = [];
  /** Number of upcoming saves that must fail, to test retries. */
  failNextSaves = 0;
  private lastSessionId: string | null = null;

  async saveSession(session: ActivitySession): Promise<void> {
    if (this.failNextSaves > 0) {
      this.failNextSaves--;
      throw new Error('storage unavailable');
    }
    this.saveCount++;
    this.saveLog.push(structuredClone(session));
    this.sessions.set(session.id, structuredClone(session));
    this.lastSessionId = session.id;
  }

  async recordAttempt(attempt: Attempt): Promise<void> {
    if (this.failNextSaves > 0) {
      this.failNextSaves--;
      throw new Error('storage unavailable');
    }
    if (this.attempts.has(attempt.id)) return;
    this.attempts.set(attempt.id, structuredClone(attempt));
  }

  async loadActive(): Promise<ActivitySession | null> {
    if (!this.lastSessionId) return null;
    const stored = this.sessions.get(this.lastSessionId);
    return stored ? structuredClone(stored) : null;
  }

  attemptsFor(sessionId: string): Attempt[] {
    return [...this.attempts.values()]
      .filter((a) => a.sessionId === sessionId)
      .sort((a, b) => a.order - b.order);
  }
}
