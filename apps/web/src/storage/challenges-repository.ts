import type { Challenge, Message } from '@nubo/challenges-engine';
import type { NuboDatabase } from './db';

/** What the adult sets for the child: challenges (RF13) and messages (RF14). Saving by id is idempotent. */
export interface ChallengesRepository {
  loadChallenges(): Promise<Challenge[]>;
  saveChallenge(challenge: Challenge): Promise<void>;
  loadMessages(): Promise<Message[]>;
  saveMessage(message: Message): Promise<void>;
}

export class IndexedDbChallengesRepository implements ChallengesRepository {
  constructor(private readonly db: NuboDatabase) {}

  loadChallenges(): Promise<Challenge[]> {
    return this.db.getAll('challenges');
  }

  async saveChallenge(challenge: Challenge): Promise<void> {
    await this.db.put('challenges', challenge);
  }

  loadMessages(): Promise<Message[]> {
    return this.db.getAll('messages');
  }

  async saveMessage(message: Message): Promise<void> {
    await this.db.put('messages', message);
  }
}

/** Used when IndexedDB is unavailable: it lasts for the visit only. */
export class InMemoryChallengesRepository implements ChallengesRepository {
  private readonly challenges = new Map<string, Challenge>();
  private readonly messages = new Map<string, Message>();

  async loadChallenges(): Promise<Challenge[]> {
    return [...this.challenges.values()].map((c) => structuredClone(c));
  }
  async saveChallenge(challenge: Challenge): Promise<void> {
    this.challenges.set(challenge.id, structuredClone(challenge));
  }
  async loadMessages(): Promise<Message[]> {
    return [...this.messages.values()].map((m) => structuredClone(m));
  }
  async saveMessage(message: Message): Promise<void> {
    this.messages.set(message.id, structuredClone(message));
  }
}
