import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { DB_VERSION, openNuboDb, openNuboDbAt } from './db';
import { IndexedDbSettingsRepository, InMemorySettingsRepository } from './settings-repository';
import { DEFAULT_SETTINGS, type FamilySettings } from '../settings/settings';

const changed: FamilySettings = {
  ...DEFAULT_SETTINGS,
  world: { enabled: false, days: [5, 6], visitMinutes: 3 },
  features: { wardrobe: false, diplomas: true, forYou: false },
  sound: { defaultOn: false, autoVoice: false },
  results: { weeklySummary: true },
};

let n = 0;
const name = () => `settings-test-${++n}`;

describe('settings store: upgrade from version 5 to 6 (RF11)', () => {
  it('adds the store and keeps every record that was there', async () => {
    const db = name();
    const v5 = (await openNuboDbAt(db, 5)) as any;
    await v5.put('sessions', { id: 's', status: 'completed', startedAt: 'a', updatedAt: 'b' });
    await v5.put('purchases', { id: 'p', itemId: 'tiara', price: 3, boughtAt: 'x' });
    await v5.put('wardrobe', { learnerId: 'local', worn: { head: 'tiara' } });
    await v5.put('challenges', { id: 'c', learnerId: 'local', message: 'hola' });
    await v5.put('messages', { id: 'm', learnerId: 'local', text: 'hola' });
    expect([...v5.objectStoreNames]).not.toContain('settings');
    v5.close();

    const now = await openNuboDb(db);
    expect(now.version).toBe(DB_VERSION);
    expect([...now.objectStoreNames]).toContain('settings');
    expect(await now.getAll('settings')).toEqual([]);
    expect(await now.getAll('sessions')).toHaveLength(1);
    expect(await now.getAll('purchases')).toHaveLength(1);
    expect(await now.get('wardrobe', 'local')).toEqual({ learnerId: 'local', worn: { head: 'tiara' } });
    expect(await now.getAll('challenges')).toHaveLength(1);
    expect(await now.getAll('messages')).toHaveLength(1);
    // with nothing stored the app reads the defaults
    expect(await new IndexedDbSettingsRepository(now).load('local')).toEqual(DEFAULT_SETTINGS);
  });
});

describe('settings repository', () => {
  it('saves and reads back, and survives reopening the database', async () => {
    const db = name();
    const first = await openNuboDb(db);
    await new IndexedDbSettingsRepository(first).save(changed);
    first.close();
    const reopened = await openNuboDb(db);
    expect(await new IndexedDbSettingsRepository(reopened).load('local')).toEqual(changed);
  });

  it('one record per learner: another learner has the defaults', async () => {
    const repo = new IndexedDbSettingsRepository(await openNuboDb(name()));
    await repo.save(changed);
    expect(await repo.load('other')).toEqual({ ...DEFAULT_SETTINGS, learnerId: 'other' });
  });

  it('a damaged record reads as defaults for what is missing, without throwing', async () => {
    const db = await openNuboDb(name());
    await (db as any).put('settings', { learnerId: 'local', world: { enabled: 'yes', days: 'all' }, features: { wardrobe: false } });
    expect(await new IndexedDbSettingsRepository(db).load('local')).toEqual({
      ...DEFAULT_SETTINGS,
      features: { ...DEFAULT_SETTINGS.features, wardrobe: false },
    });
  });

  it('the in-memory twin behaves the same', async () => {
    const repo = new InMemorySettingsRepository();
    expect(await repo.load('local')).toEqual(DEFAULT_SETTINGS);
    await repo.save(changed);
    expect(await repo.load('local')).toEqual(changed);
  });
});
