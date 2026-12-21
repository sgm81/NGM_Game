import type { Challenge, Message } from '@nubo/challenges-engine';
import type { FamilySettings } from '../settings/settings';
import type { Purchase, Wardrobe } from '@nubo/points-engine';
import type { ActivitySession, Attempt, LearnerProgress } from '@nubo/shared-types';
import { openDB, type DBSchema, type IDBPDatabase, type IDBPTransaction, type StoreNames } from 'idb';

export const DB_NAME = 'nubo';
export const DB_VERSION = 6;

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
  /** What the family decided for the child, one record per learner (version 6). */
  settings: {
    key: string;
    value: FamilySettings;
  };
}

export type NuboDatabase = IDBPDatabase<NuboDB>;

type UpgradeTx = IDBPTransaction<NuboDB, StoreNames<NuboDB>[], 'versionchange'>;

/** One step of the schema: what version `n` adds on top of version `n - 1`. */
type Migration = (db: NuboDatabase, transaction: UpgradeTx) => void;

/**
 * The upgrade path, one step per version (index 0 is version 1). The app upgrades with it and the backup
 * restore reuses it to bring an older file up to date (add-data-backup D4).
 */
const MIGRATIONS: readonly Migration[] = [
  (db) => {
    const sessions = db.createObjectStore('sessions', { keyPath: 'id' });
    sessions.createIndex('by-updated', 'updatedAt');
    const attempts = db.createObjectStore('attempts', { keyPath: 'id' });
    attempts.createIndex('by-session', 'sessionId');
  },
  (db, transaction) => {
    // Sessions and attempts of version 1 are kept as they are. Old attempts have no
    // learnerId, so the index skips them and the adaptation ignores them.
    transaction.objectStore('attempts').createIndex('by-learner', 'learnerId');
    db.createObjectStore('progress', { keyPath: 'learnerId' });
  },
  (db) => {
    // Only adds stores: nothing stored before is read, moved or changed.
    const sessions = db.createObjectStore('assessment-sessions', { keyPath: 'id' });
    sessions.createIndex('by-updated', 'updatedAt');
    const attempts = db.createObjectStore('assessment-attempts', { keyPath: 'id' });
    attempts.createIndex('by-session', 'sessionId');
  },
  (db) => {
    const purchases = db.createObjectStore('purchases', { keyPath: 'id' });
    purchases.createIndex('by-item', 'itemId', { unique: true });
    db.createObjectStore('wardrobe', { keyPath: 'learnerId' });
  },
  (db) => {
    db.createObjectStore('challenges', { keyPath: 'id' }).createIndex('by-learner', 'learnerId');
    db.createObjectStore('messages', { keyPath: 'id' }).createIndex('by-learner', 'learnerId');
  },
  (db) => {
    // Only adds a store: nothing stored before is read, moved or changed.
    db.createObjectStore('settings', { keyPath: 'learnerId' });
  },
];

/** Runs the steps after `from` up to and including `to` (default: the current version). */
export function applyMigrations(db: NuboDatabase, transaction: UpgradeTx, from: number, to: number = DB_VERSION) {
  for (let version = from + 1; version <= to; version++) MIGRATIONS[version - 1]?.(db, transaction);
}

/** Opens (and on first run creates) the local database. */
export function openNuboDb(name: string = DB_NAME): Promise<NuboDatabase> {
  return openNuboDbAt(name, DB_VERSION);
}

/** Opens a database at a given version: older ones only to build a restore staging copy. */
export function openNuboDbAt(name: string, version: number): Promise<NuboDatabase> {
  return openDB<NuboDB>(name, version, {
    upgrade(db, oldVersion, newVersion, transaction) {
      applyMigrations(db, transaction, oldVersion, newVersion ?? version);
    },
  });
}
