import type { Challenge, Message } from '@nubo/challenges-engine';
import type { Purchase, Wardrobe } from '@nubo/points-engine';
import type { ActivitySession, Attempt, LearnerProgress } from '@nubo/shared-types';
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

export const DB_NAME = 'nubo';
export const DB_VERSION = 5;

export interface NuboDB extends DBSchema {
  sessions: {
    key: string;
    value: ActivitySession;
    indexes: { 'by-updated': string };
  };
  attempts: {
    key: string;
    value: Attempt;
    indexes: { 'by-session': string; 'by-learner': string };
  };
  /** Derived adaptation state per learner (version 2). */
  progress: {
    key: string;
    value: LearnerProgress;
  };
  /** Sessions of the initial assessment, apart from practice sessions (version 3). */
  'assessment-sessions': {
    key: string;
    value: ActivitySession;
    indexes: { 'by-updated': string };
  };
  /** Answers of the initial assessment. They are not practice attempts (version 3). */
  'assessment-attempts': {
    key: string;
    value: Attempt;
    indexes: { 'by-session': string };
  };
  /** Costume purchases: the spending side of the stars ledger (version 4). Earnings are derived, not stored. */
  purchases: {
    key: string;
    value: Purchase;
    /** Unique: an item is bought once, even from two tabs. */
    indexes: { 'by-item': string };
  };
  /** What the companion and Nubo wear, per learner (version 4). */
  wardrobe: {
    key: string;
    value: Wardrobe;
  };
  /** Challenges the adult set (version 5). Status and progress are derived, not stored. */
  challenges: {
    key: string;
    value: Challenge;
    indexes: { 'by-learner': string };
  };
  /** Motivational messages with a validity window (version 5). */
  messages: {
    key: string;
    value: Message;
    indexes: { 'by-learner': string };
  };
}

export type NuboDatabase = IDBPDatabase<NuboDB>;

/** Opens (and on first run creates) the local database. */
export function openNuboDb(name: string = DB_NAME): Promise<NuboDatabase> {
  return openDB<NuboDB>(name, DB_VERSION, {
    upgrade(db, oldVersion, _newVersion, transaction) {
      if (oldVersion < 1) {
        const sessions = db.createObjectStore('sessions', { keyPath: 'id' });
        sessions.createIndex('by-updated', 'updatedAt');
        const attempts = db.createObjectStore('attempts', { keyPath: 'id' });
        attempts.createIndex('by-session', 'sessionId');
      }
      if (oldVersion < 2) {
        // Sessions and attempts of version 1 are kept as they are. Old attempts have no
        // learnerId, so the index skips them and the adaptation ignores them.
        transaction.objectStore('attempts').createIndex('by-learner', 'learnerId');
        db.createObjectStore('progress', { keyPath: 'learnerId' });
      }
      if (oldVersion < 3) {
        // Only adds stores: nothing stored before is read, moved or changed.
        const sessions = db.createObjectStore('assessment-sessions', { keyPath: 'id' });
        sessions.createIndex('by-updated', 'updatedAt');
        const attempts = db.createObjectStore('assessment-attempts', { keyPath: 'id' });
        attempts.createIndex('by-session', 'sessionId');
      }
      if (oldVersion < 4) {
        // Only adds stores: nothing stored before is read, moved or changed.
        const purchases = db.createObjectStore('purchases', { keyPath: 'id' });
        purchases.createIndex('by-item', 'itemId', { unique: true });
        db.createObjectStore('wardrobe', { keyPath: 'learnerId' });
      }
      if (oldVersion < 5) {
        // Only adds stores: nothing stored before is read, moved or changed.
        db.createObjectStore('challenges', { keyPath: 'id' }).createIndex('by-learner', 'learnerId');
        db.createObjectStore('messages', { keyPath: 'id' }).createIndex('by-learner', 'learnerId');
      }
    },
  });
}
