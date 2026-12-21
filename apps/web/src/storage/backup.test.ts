import 'fake-indexeddb/auto';
import { openDB } from 'idb';
import { describe, expect, it } from 'vitest';
import {
  BackupError,
  applyStaged,
  backupFileName,
  checksumOf,
  createBackupService,
  exportBackup,
  hasActiveExercise,
  parseBackup,
  serializeBackup,
  summarize,
  type BackupFile,
} from './backup';
import { DEFAULT_SETTINGS, normalizeSettings } from '../settings/settings';
import { DB_VERSION, openNuboDb, type NuboDatabase } from './db';

let n = 0;
const fresh = () => openNuboDb(`backup-test-${++n}`);

const session = (id: string, over: Record<string, unknown> = {}) => ({
  id,
  status: 'completed',
  activeMs: 600_000,
  currentExercise: null,
  phase: null,
  exercisesPresented: 3,
  attemptCount: 3,
  pendingAttempt: null,
  unansweredExerciseIds: [],
  startedAt: '2026-03-02T10:00:00.000Z',
  updatedAt: '2026-03-02T10:10:00.000Z',
  completedAt: '2026-03-02T10:10:00.000Z',
  ...over,
});
const attempt = (id: string, sessionId: string, order: number) => ({
  id,
  learnerId: 'local',
  sessionId,
  exerciseId: `${sessionId}-ex-${order}`,
  skill: 'counting',
  level: 1,
  template: 'counting',
  comboKey: `counting:1:${order}`,
  answerOptionId: 'n1',
  result: 'correct',
  firstTryUnaided: true,
  order,
  activeMsAtSubmit: order * 1000,
  submittedAt: `2026-03-02T10:0${order}:00.000Z`,
});

/** One record in every store of the current schema. */
const SAMPLE: Record<string, unknown[]> = {
  sessions: [session('s1'), session('s2', { updatedAt: '2026-03-03T10:10:00.000Z' })],
  attempts: [attempt('a1', 's1', 1), attempt('a2', 's1', 2)],
  progress: [{ learnerId: 'local', objectives: {}, updatedAt: '2026-03-02T10:10:00.000Z' }],
  'assessment-sessions': [session('as1')],
  'assessment-attempts': [{ ...attempt('aa1', 'as1', 1) }],
  purchases: [{ id: 'p1', itemId: 'tiara', price: 3, boughtAt: '2026-03-02T11:00:00.000Z' }],
  wardrobe: [{ learnerId: 'local', worn: { head: 'tiara' } }],
  challenges: [{ id: 'c1', learnerId: 'local', title: 'Reto' }],
  messages: [{ id: 'm1', learnerId: 'local', text: 'Muy bien' }],
  // Family settings (RF11) must travel with the rest: changed from their defaults so a lost field would show.
  settings: [{ ...DEFAULT_SETTINGS, world: { enabled: false, days: [0, 2, 4], visitMinutes: 8 }, features: { wardrobe: false, diplomas: true, forYou: false }, sound: { defaultOn: false, autoVoice: false }, results: { weeklySummary: true } }],
};

async function fill(db: NuboDatabase, data: Record<string, unknown[]> = SAMPLE) {
  const tx = (db as unknown as { transaction: (n: string[], m: string) => any }).transaction(Object.keys(data), 'readwrite');
  for (const [name, values] of Object.entries(data)) for (const v of values) await tx.objectStore(name).put(v);
  await tx.done;
}

async function dump(db: NuboDatabase) {
  const out: Record<string, unknown[]> = {};
  for (const name of Array.from(db.objectStoreNames)) out[name] = await (db as any).getAll(name);
  return out;
}

const sorted = (d: Record<string, unknown[]>) =>
  Object.fromEntries(Object.entries(d).map(([k, v]) => [k, [...v].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)))]));

/** Rewrites a file's stores and recomputes the checksum, as a hand-made (but well-formed) backup. */
function fileOf(over: Partial<BackupFile> & { stores: Record<string, unknown[]> }): string {
  const base = { format: 'nubo-backup', formatVersion: 1, appVersion: '0.0.0', dbVersion: DB_VERSION, exportedAt: '2026-03-05T12:00:00.000Z' };
  return JSON.stringify({ ...base, ...over, checksum: over.checksum ?? checksumOf(JSON.stringify(over.stores)) });
}

const code = async (p: Promise<unknown> | (() => unknown)) => {
  try {
    await (typeof p === 'function' ? p() : p);
  } catch (e) {
    return (e as BackupError).code;
  }
  return 'no error';
};

describe('export and restore round trip', () => {
  it('copies every store, and replaces what was there', async () => {
    const from = await fresh();
    await fill(from);
    const text = serializeBackup(await exportBackup(from));
    const file = parseBackup(text);
    expect(Object.keys(file.stores).sort()).toEqual(Array.from(from.objectStoreNames).sort());
    expect(file.dbVersion).toBe(DB_VERSION);

    const to = await fresh();
    await fill(to, { sessions: [session('old')], messages: [{ id: 'gone', learnerId: 'local', text: 'x' }] });
    const service = createBackupService(to);
    const { staged, summary } = await service.prepare(text);
    await service.apply(staged);
    expect(sorted(await dump(to))).toEqual(sorted(SAMPLE));
    expect(summary.activities).toBe(2);
    expect(summary.records).toBe(Object.values(SAMPLE).flat().length);
  });

  it('includes a store the exporter has never heard of', async () => {
    const db = await openDB('backup-generic', 1, {
      upgrade(d) {
        d.createObjectStore('world', { keyPath: 'id' });
        d.createObjectStore('sessions', { keyPath: 'id' });
      },
    });
    await db.put('world', { id: 'tree', x: 1 });
    const file = await exportBackup(db as unknown as NuboDatabase);
    expect(file.stores.world).toEqual([{ id: 'tree', x: 1 }]);
    expect(Object.keys(file.stores).sort()).toEqual(['sessions', 'world']);
  });

  it('refuses a store with out-of-line keys instead of losing them', async () => {
    const db = await openDB('backup-outline', 1, { upgrade: (d) => void d.createObjectStore('loose') });
    expect(await code(exportBackup(db as unknown as NuboDatabase))).toBe('unsupported-store');
  });

  it('names the file with the local day', () => {
    expect(backupFileName(new Date(2026, 2, 5, 23, 59))).toBe('nubo-copia-2026-03-05.json');
  });

  it('summarizes activities and stars', () => {
    const s = summarize({ exportedAt: '2026-03-05T12:00:00.000Z', appVersion: '0.0.0', dbVersion: 5, stores: SAMPLE });
    expect(s.activities).toBe(2);
    expect(typeof s.stars).toBe('number');
    expect(s.stars).toBeGreaterThan(0);
  });
});

describe('strict validation: nothing changes on a bad file', () => {
  it.each([
    ['not JSON', 'no es json{', 'not-json'],
    ['another JSON', '{"hello":1}', 'format'],
    ['an array', '[]', 'format'],
    ['unknown container version', fileOf({ stores: {}, formatVersion: 2 }), 'format-version'],
    ['a newer database version', fileOf({ stores: {}, dbVersion: DB_VERSION + 1 }), 'db-version-newer'],
    ['a fractional database version', fileOf({ stores: {}, dbVersion: 2.5 }), 'db-version'],
    ['version zero', fileOf({ stores: {}, dbVersion: 0 }), 'db-version'],
    ['an invalid date', fileOf({ stores: {}, exportedAt: 'ayer' }), 'date'],
    ['stores that are not lists', fileOf({ stores: { sessions: 'x' as never } }), 'structure'],
    ['records that are not objects', fileOf({ stores: { sessions: [1] as never } }), 'structure'],
    ['a wrong checksum', fileOf({ stores: SAMPLE, checksum: 'crc32:00000000:1' }), 'checksum'],
  ])('rejects %s', async (_name, text, expected) => {
    expect(await code(() => parseBackup(text))).toBe(expected);
  });

  it('rejects a truncated or edited file', async () => {
    const db = await fresh();
    await fill(db);
    const text = serializeBackup(await exportBackup(db));
    expect(await code(() => parseBackup(text.slice(0, text.length - 40)))).toBe('not-json');
    expect(await code(() => parseBackup(text.replace('"Reto"', '"Otro"')))).toBe('checksum');
  });

  it('rejects unknown, missing, repeated and malformed records after parsing, leaving the live data alone', async () => {
    const live = await fresh();
    await fill(live);
    const before = sorted(await dump(live));
    const service = createBackupService(live);
    const complete = Object.fromEntries(Object.keys(SAMPLE).map((k) => [k, [] as unknown[]]));
    const cases: [string, Record<string, unknown[]>, string][] = [
      ['unknown store', { ...complete, extra: [] }, 'stores'],
      ['missing store', Object.fromEntries(Object.entries(complete).filter(([k]) => k !== 'messages')), 'stores'],
      ['repeated key', { ...complete, sessions: [session('x'), session('x')] }, 'records'],
      ['record without key', { ...complete, sessions: [{ status: 'completed' }] }, 'records'],
      ['malformed session', { ...complete, sessions: [{ id: 'x', status: 3 }] }, 'records'],
      ['malformed attempt', { ...complete, attempts: [{ id: 'x' }] }, 'records'],
      ['two purchases of one item', { ...complete, purchases: [SAMPLE.purchases![0], { ...(SAMPLE.purchases![0] as object), id: 'p2' }] }, 'records'],
    ];
    for (const [name, stores, expected] of cases) {
      expect(await code(service.prepare(fileOf({ stores })))).toBe(expected);
      expect(name).toBeTruthy();
    }
    expect(sorted(await dump(live))).toEqual(before);
  });

  it('leaves no scratch database behind', async () => {
    const live = await fresh();
    const service = createBackupService(live);
    await service.prepare(fileOf({ stores: Object.fromEntries(Object.keys(SAMPLE).map((k) => [k, []])) }));
    await code(service.prepare(fileOf({ stores: { nope: [] } })));
    const names = (await indexedDB.databases()).map((d) => d.name);
    expect(names.filter((x) => x?.startsWith('nubo-restore-'))).toEqual([]);
  });
});

describe('older backups go through the real upgrade path', () => {
  it('restores a version 1 file: sessions and attempts kept, new stores empty, indexes working', async () => {
    const v1 = {
      sessions: [session('old')],
      attempts: [{ id: 'v1-a', sessionId: 'old', exerciseId: 'e', answerOptionId: 'n1', result: 'correct', order: 1, activeMsAtSubmit: 1, submittedAt: '2026-01-01T00:00:00.000Z' }],
    };
    const live = await fresh();
    await fill(live, { messages: [{ id: 'm', learnerId: 'local', text: 'x' }] });
    const service = createBackupService(live);
    const { staged, summary } = await service.prepare(fileOf({ dbVersion: 1, stores: v1 }));
    expect(summary.dbVersion).toBe(1);
    await service.apply(staged);
    const all = await dump(live);
    expect(all.sessions).toEqual(v1.sessions);
    expect(all.attempts).toEqual(v1.attempts);
    expect(all.messages).toEqual([]);
    expect(Object.keys(all).sort()).toEqual(Object.keys(SAMPLE).sort());
    // the index added by version 2 exists and skips the old attempt, as in a real upgrade
    expect(await live.getAllFromIndex('attempts', 'by-learner', 'local')).toEqual([]);
  });

  it.each([2, 3, 4, 5])('restores a version %i file with the stores of that version', async (version) => {
    const stores: Record<string, unknown[]> = { sessions: [session('s')], attempts: [attempt('a', 's', 1)] };
    if (version >= 2) stores.progress = [];
    if (version >= 3) Object.assign(stores, { 'assessment-sessions': [], 'assessment-attempts': [] });
    if (version >= 4) Object.assign(stores, { purchases: [], wardrobe: [{ learnerId: 'local', worn: {} }] });
    if (version >= 5) Object.assign(stores, { challenges: [], messages: [] });
    const live = await fresh();
    const service = createBackupService(live);
    const { staged } = await service.prepare(fileOf({ dbVersion: version, stores }));
    await service.apply(staged);
    expect((await dump(live)).sessions).toHaveLength(1);
    expect(live.version).toBe(DB_VERSION);
    // Older copies know no settings: the store is there, empty, and the app reads the defaults from it.
    expect((await dump(live)).settings).toEqual([]);
    expect(normalizeSettings(await live.get('settings', 'local'))).toEqual(DEFAULT_SETTINGS);
  });

  it('family settings round-trip through a backup, field by field (RF11)', async () => {
    const from = await fresh();
    await fill(from);
    const text = serializeBackup(await exportBackup(from));
    const to = await fresh();
    const service = createBackupService(to);
    await service.apply((await service.prepare(text)).staged);
    expect(await to.get('settings', 'local')).toEqual(SAMPLE.settings![0]);
    expect(normalizeSettings(await to.get('settings', 'local')).world.days).toEqual([0, 2, 4]);
  });
});

describe('atomic replacement', () => {
  it('a failure halfway leaves every store as it was', async () => {
    const live = await fresh();
    await fill(live);
    const before = sorted(await dump(live));
    const dupe = { id: 'p9', itemId: 'tiara', price: 1, boughtAt: 'x' }; // by-item is unique: the second put fails
    const staged = {
      stores: {
        sessions: [session('new')],
        attempts: [],
        purchases: [{ id: 'p8', itemId: 'tiara', price: 1, boughtAt: 'x' }, dupe],
        messages: [{ id: 'new', learnerId: 'local', text: 'n' }],
      },
    };
    expect(await code(applyStaged(live, staged))).toBe('failed');
    expect(sorted(await dump(live))).toEqual(before);
  });

  it('refuses to apply while an exercise is on the go, even if it was checked earlier', async () => {
    const live = await fresh();
    await fill(live, { sessions: [session('run', { status: 'in_progress', completedAt: null, currentExercise: { id: 'e' } })] });
    expect(await hasActiveExercise(live)).toBe(true);
    const before = await dump(live);
    expect(await code(applyStaged(live, { stores: { sessions: [] } }))).toBe('blocked');
    expect(await dump(live)).toEqual(before);
  });

  it('blocks on an assessment in progress and on a pending answer, but not on finished or empty sessions', async () => {
    const a = await fresh();
    await fill(a, { 'assessment-sessions': [session('x', { status: 'paused', completedAt: null, currentExercise: { id: 'e' } })] });
    expect(await hasActiveExercise(a)).toBe(true);
    const b = await fresh();
    await fill(b, { sessions: [session('y', { status: 'in_progress', completedAt: null, pendingAttempt: { id: 'a' } })] });
    expect(await hasActiveExercise(b)).toBe(true);
    const c = await fresh();
    await fill(c, { sessions: [session('z'), session('w', { status: 'in_progress', completedAt: null })] });
    expect(await hasActiveExercise(c)).toBe(false);
  });
});
