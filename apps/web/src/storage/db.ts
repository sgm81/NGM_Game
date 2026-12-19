import type { ActivitySession, Attempt, LearnerProgress } from '@nubo/shared-types';
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

export const DB_NAME = 'nubo';
export const DB_VERSION = 2;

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
    },
  });
}
