import { IndexedDbAssessmentRepository, InMemoryAssessmentRepository } from './assessment-repository';
import { openNuboDb } from './db';
import { IndexedDbRepository } from './indexeddb-repository';
import { InMemoryRepository } from './memory-fallback';
import { IndexedDbWardrobeRepository, InMemoryWardrobeRepository, type WardrobeRepository } from './wardrobe-repository';
import { ResilientRepository, type ResilientOptions } from './resilient-repository';

export { ResilientRepository, type SyncState } from './resilient-repository';
export { IndexedDbRepository } from './indexeddb-repository';
export { InMemoryRepository } from './memory-fallback';
export {
  IndexedDbAssessmentRepository,
  InMemoryAssessmentRepository,
  type AssessmentRepository,
} from './assessment-repository';

export { IndexedDbWardrobeRepository, InMemoryWardrobeRepository, type WardrobeRepository } from './wardrobe-repository';

export interface StorageHandle {
  /** Practice: activities, attempts and progress. */
  repository: ResilientRepository;
  /** Initial assessment: its own sessions and answers. Absent in tests that only exercise practice. */
  assessment?: ResilientRepository;
  /** Stars shop: purchases and what is worn. Absent in tests that do not use it. */
  wardrobe?: WardrobeRepository;
  /** False when IndexedDB is unavailable and data will not survive a reload. */
  persistent: boolean;
}

/** Opens IndexedDB, or falls back to memory so the activity still works. */
export async function createStorage(options: ResilientOptions = {}): Promise<StorageHandle> {
  try {
    if (typeof indexedDB === 'undefined') throw new Error('IndexedDB unavailable');
    const db = await openNuboDb();
    return {
      repository: new ResilientRepository(new IndexedDbRepository(db), options),
      assessment: new ResilientRepository(new IndexedDbAssessmentRepository(db), options),
      wardrobe: new IndexedDbWardrobeRepository(db),
      persistent: true,
    };
  } catch {
    const memory = new InMemoryRepository();
    return {
      repository: new ResilientRepository(memory, options),
      assessment: new ResilientRepository(new InMemoryAssessmentRepository(memory), options),
      wardrobe: new InMemoryWardrobeRepository(),
      persistent: false,
    };
  }
}
