import { openNuboDb } from './db';
import { IndexedDbRepository } from './indexeddb-repository';
import { InMemoryRepository } from './memory-fallback';
import { ResilientRepository, type ResilientOptions } from './resilient-repository';

export { ResilientRepository, type SyncState } from './resilient-repository';
export { IndexedDbRepository } from './indexeddb-repository';
export { InMemoryRepository } from './memory-fallback';

export interface StorageHandle {
  repository: ResilientRepository;
  /** False when IndexedDB is unavailable and data will not survive a reload. */
  persistent: boolean;
}

/** Opens IndexedDB, or falls back to memory so the activity still works. */
export async function createStorage(options: ResilientOptions = {}): Promise<StorageHandle> {
  try {
    if (typeof indexedDB === 'undefined') throw new Error('IndexedDB unavailable');
    const db = await openNuboDb();
    return { repository: new ResilientRepository(new IndexedDbRepository(db), options), persistent: true };
  } catch {
    return { repository: new ResilientRepository(new InMemoryRepository(), options), persistent: false };
  }
}
