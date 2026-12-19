import type { ActivitySession, Attempt } from '@nubo/shared-types';
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

export const DB_NAME = 'nubo';
export const DB_VERSION = 1;

export interface NuboDB extends DBSchema {
  sessions: {
    key: string;
    value: ActivitySession;
    indexes: { 'by-updated': string };
  };
  attempts: {
    key: string;
    value: Attempt;
    indexes: { 'by-session': string };
  };
}

export type NuboDatabase = IDBPDatabase<NuboDB>;

/** Opens (and on first run creates) the local database. */
export function openNuboDb(name: string = DB_NAME): Promise<NuboDatabase> {
  return openDB<NuboDB>(name, DB_VERSION, {
    upgrade(db) {
      const sessions = db.createObjectStore('sessions', { keyPath: 'id' });
      sessions.createIndex('by-updated', 'updatedAt');
      const attempts = db.createObjectStore('attempts', { keyPath: 'id' });
      attempts.createIndex('by-session', 'sessionId');
    },
  });
}
