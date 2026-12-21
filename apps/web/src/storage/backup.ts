import { buildLedger } from '@nubo/points-engine';
import type { ActivitySession, Attempt } from '@nubo/shared-types';
import type { Purchase } from '@nubo/points-engine';
import type { IDBPDatabase } from 'idb';
import { DB_VERSION, openNuboDbAt, type NuboDatabase } from './db';

/** Local backup of everything the device keeps (add-data-backup). Nothing here touches the network. */
export const BACKUP_FORMAT = 'nubo-backup';
export const BACKUP_FORMAT_VERSION = 1;
export const APP_VERSION = '0.0.0';
/** A backup is JSON of the child's progress: a file bigger than this is not one of ours. */
export const MAX_BACKUP_BYTES = 50 * 1024 * 1024;

export interface BackupFile {
  format: typeof BACKUP_FORMAT;
  formatVersion: number;
  appVersion: string;
  /** Version of the IndexedDB schema the data comes from. */
  dbVersion: number;
  /** ISO 8601 */
  exportedAt: string;
  /** Every object store, by name: its values as they were stored (in-line keys). */
  stores: Record<string, unknown[]>;
  checksum: string;
}

export type BackupErrorCode =
  | 'too-big'
  | 'not-json'
  | 'format'
  | 'format-version'
  | 'db-version-newer'
  | 'db-version'
  | 'date'
  | 'structure'
  | 'checksum'
  | 'stores'
  | 'records'
  | 'unsupported-store'
  | 'blocked'
  | 'failed';

/** A refusal with a stable code; the panel maps it to a message in Spanish. Nothing was changed. */
export class BackupError extends Error {
  constructor(
    readonly code: BackupErrorCode,
    detail?: string,
  ) {
    super(detail ? `${code}: ${detail}` : code);
    this.name = 'BackupError';
  }
}

/** CRC-32 of the UTF-8 text plus its length. It detects truncation and edits; it is not security. */
export function checksumOf(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return `crc32:${((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0')}:${bytes.length}`;
}

/** The schema's own typing cannot name stores it does not know yet: the generic code works on names. */
type AnyDb = IDBPDatabase<unknown>;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Dumps every object store of the open database. Store names come from the schema, so a new store needs no change here. */
export async function exportBackup(db: NuboDatabase, now: Date = new Date()): Promise<BackupFile> {
  const names = Array.from(db.objectStoreNames);
  const tx = (db as unknown as AnyDb).transaction(names, 'readonly');
  const stores: Record<string, unknown[]> = {};
  for (const name of names) {
    const store = tx.objectStore(name);
    if (store.keyPath === null) throw new BackupError('unsupported-store', name);
    stores[name] = await store.getAll();
  }
  await tx.done;
  return {
    format: BACKUP_FORMAT,
    formatVersion: BACKUP_FORMAT_VERSION,
    appVersion: APP_VERSION,
    dbVersion: db.version,
    exportedAt: now.toISOString(),
    stores,
    checksum: checksumOf(JSON.stringify(stores)),
  };
}

export const serializeBackup = (file: BackupFile): string => JSON.stringify(file);

/** `nubo-copia-AAAA-MM-DD.json`, with the device's local day. */
export function backupFileName(now: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `nubo-copia-${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}.json`;
}

/**
 * Checks the container of a backup file without touching any database. The names and records of the
 * stores are checked against the schema of its version by `stageBackup`.
 */
export function parseBackup(text: string): BackupFile {
  if (text.length > MAX_BACKUP_BYTES) throw new BackupError('too-big');
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new BackupError('not-json');
  }
  if (!isRecord(raw) || raw.format !== BACKUP_FORMAT) throw new BackupError('format');
  if (raw.formatVersion !== BACKUP_FORMAT_VERSION) throw new BackupError('format-version');
  const { dbVersion } = raw;
  if (typeof dbVersion !== 'number' || !Number.isInteger(dbVersion) || dbVersion < 1) throw new BackupError('db-version');
  if (dbVersion > DB_VERSION) throw new BackupError('db-version-newer');
  if (typeof raw.appVersion !== 'string') throw new BackupError('structure', 'appVersion');
  if (typeof raw.exportedAt !== 'string' || Number.isNaN(Date.parse(raw.exportedAt))) throw new BackupError('date');
  const { stores } = raw;
  if (!isRecord(stores)) throw new BackupError('structure', 'stores');
  for (const [name, list] of Object.entries(stores)) {
    if (!Array.isArray(list) || !list.every(isRecord)) throw new BackupError('structure', name);
  }
  if (raw.checksum !== checksumOf(JSON.stringify(stores))) throw new BackupError('checksum');
  return raw as unknown as BackupFile;
}

/** What the adult is shown before confirming. */
export interface BackupSummary {
  exportedAt: string;
  appVersion: string;
  dbVersion: number;
  /** Completed activities. */
  activities: number;
  /** Stars balance, as the panel's ledger computes it from the same data. */
  stars: number;
  records: number;
}

export function summarize(file: Pick<BackupFile, 'exportedAt' | 'appVersion' | 'dbVersion' | 'stores'>): BackupSummary {
  const list = <T>(name: string) => (file.stores[name] ?? []) as T[];
  const sessions = list<ActivitySession>('sessions');
  const attempts = list<Attempt>('attempts').filter((a) => a.skill);
  const purchases = list<Purchase>('purchases');
  return {
    exportedAt: file.exportedAt,
    appVersion: file.appVersion,
    dbVersion: file.dbVersion,
    activities: sessions.filter((s) => s.status === 'completed').length,
    stars: buildLedger({ attempts, sessions, purchases }).balance,
    records: Object.values(file.stores).reduce((n, l) => n + l.length, 0),
  };
}

/** Data ready to replace the live database: the file's, migrated to the current schema and checked against it. */
export interface StagedBackup {
  stores: Record<string, unknown[]>;
}

let stagingCounter = 0;
const deleteDb = (name: string) =>
  new Promise<void>((resolve) => {
    const request = indexedDB.deleteDatabase(name);
    request.onsuccess = request.onerror = request.onblocked = () => resolve();
  });

/**
 * Loads the file into a scratch database in the schema of the file's version, then reopens it at the
 * current version, so the app's own upgrade steps migrate it (D4). The writes check keys and unique
 * indexes. The scratch database is always deleted and the live one is never touched.
 */
export async function stageBackup(file: BackupFile): Promise<StagedBackup> {
  const name = `nubo-restore-${Date.now()}-${++stagingCounter}`;
  try {
    const old = (await openNuboDbAt(name, file.dbVersion)) as unknown as AnyDb;
    try {
      const expected = Array.from(old.objectStoreNames).sort();
      const given = Object.keys(file.stores).sort();
      if (expected.join('|') !== given.join('|')) throw new BackupError('stores', given.join(','));
      const tx = old.transaction(expected, 'readwrite');
      tx.done.catch(() => undefined); // an aborted transaction rejects `done`; the error is reported by the failing call
      try {
        for (const store of expected) {
          const target = tx.objectStore(store);
          const key = target.keyPath;
          if (typeof key !== 'string') throw new BackupError('unsupported-store', store);
          const seen = new Set<unknown>();
          for (const value of file.stores[store]!) {
            const id = (value as Record<string, unknown>)[key];
            if ((typeof id !== 'string' && typeof id !== 'number') || id === '' || seen.has(id)) throw new BackupError('records', `${store}.${key}`);
            seen.add(id);
            if (store.endsWith('sessions') && !hasStrings(value, 'status', 'startedAt', 'updatedAt')) throw new BackupError('records', store);
            if (store.endsWith('attempts') && !hasStrings(value, 'sessionId', 'exerciseId')) throw new BackupError('records', store);
            await target.add(value);
          }
        }
      } catch (error) {
        abortQuietly(tx);
        throw error;
      }
      await tx.done;
    } finally {
      old.close();
    }
    const current = (await openNuboDbAt(name, DB_VERSION)) as unknown as AnyDb;
    try {
      const stores: Record<string, unknown[]> = {};
      for (const store of Array.from(current.objectStoreNames)) stores[store] = await current.getAll(store);
      return { stores };
    } finally {
      current.close();
    }
  } catch (error) {
    if (error instanceof BackupError) throw error;
    // An index that cannot hold the data (a repeated unique key, say) is a bad file, not a failure of the device.
    if (isDataError(error)) throw new BackupError('records', (error as Error).name);
    throw new BackupError('failed', (error as Error)?.message);
  } finally {
    await deleteDb(name);
  }
}

/** A failed request has already aborted its transaction, and aborting twice throws: both ways end the same. */
function abortQuietly(tx: { abort(): void }) {
  try {
    tx.abort();
  } catch {
    /* already finished */
  }
}

const hasStrings = (v: unknown, ...keys: string[]) => keys.every((k) => typeof (v as Record<string, unknown>)[k] === 'string');
const isDataError = (e: unknown) => typeof e === 'object' && e !== null && ['ConstraintError', 'DataError', 'DataCloneError'].includes((e as { name?: string }).name ?? '');

/** Whether a practice or assessment activity has an exercise on the go. Restoring then would pull the ground from under it (D6). */
export async function hasActiveExercise(db: NuboDatabase): Promise<boolean> {
  for (const name of ['sessions', 'assessment-sessions'] as const) {
    if (!db.objectStoreNames.contains(name)) continue;
    const sessions = (await db.getAll(name)) as ActivitySession[];
    if (sessions.some((s) => s.status !== 'completed' && (s.currentExercise !== null || s.pendingAttempt !== null))) return true;
  }
  return false;
}

/**
 * Replaces the content of every store in ONE transaction: an error anywhere aborts it and nothing
 * changes. A store the staged data lacks is emptied (restoring replaces).
 */
export async function applyStaged(db: NuboDatabase, staged: StagedBackup): Promise<void> {
  if (await hasActiveExercise(db)) throw new BackupError('blocked');
  const names: string[] = Array.from(db.objectStoreNames);
  for (const name of Object.keys(staged.stores)) if (!names.includes(name)) throw new BackupError('stores', name);
  const tx = (db as unknown as AnyDb).transaction(names, 'readwrite');
  tx.done.catch(() => undefined); // see stageBackup
  try {
    // Checked again inside the transaction, so nothing can start between the check and the writes.
    for (const name of ['sessions', 'assessment-sessions'] as const) {
      if (!names.includes(name)) continue;
      const open = ((await tx.objectStore(name).getAll()) as ActivitySession[]).some((s) => s.status !== 'completed' && (s.currentExercise !== null || s.pendingAttempt !== null));
      if (open) throw new BackupError('blocked');
    }
    for (const name of names) {
      const store = tx.objectStore(name);
      await store.clear();
      for (const value of staged.stores[name] ?? []) await store.put(value);
    }
  } catch (error) {
    abortQuietly(tx);
    throw error instanceof BackupError ? error : new BackupError('failed', (error as Error)?.message);
  }
  await tx.done;
}

/** What the family panel (and tests) use: the whole flow behind four calls. */
export interface BackupService {
  exportAll(now?: Date): Promise<BackupFile>;
  /** Validates and migrates a file's text into data ready to apply. Throws `BackupError`; changes nothing. */
  prepare(text: string): Promise<{ summary: BackupSummary; staged: StagedBackup }>;
  apply(staged: StagedBackup): Promise<void>;
  hasActiveExercise(): Promise<boolean>;
}

export function createBackupService(db: NuboDatabase): BackupService {
  return {
    exportAll: (now) => exportBackup(db, now),
    async prepare(text) {
      const file = parseBackup(text);
      const staged = await stageBackup(file);
      return { summary: summarize(file), staged };
    },
    apply: (staged) => applyStaged(db, staged),
    hasActiveExercise: () => hasActiveExercise(db),
  };
}
