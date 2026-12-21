import { IndexedDbAssessmentRepository, InMemoryAssessmentRepository } from './assessment-repository';
import { IndexedDbChallengesRepository, InMemoryChallengesRepository, type ChallengesRepository } from './challenges-repository';
import { createBackupService, type BackupService } from './backup';
import { openNuboDb } from './db';
import { IndexedDbRepository } from './indexeddb-repository';
import { InMemoryRepository } from './memory-fallback';
import { IndexedDbWardrobeRepository, InMemoryWardrobeRepository, type WardrobeRepository } from './wardrobe-repository';
import { IndexedDbSettingsRepository, InMemorySettingsRepository, type SettingsRepository } from './settings-repository';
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

export { IndexedDbSettingsRepository, InMemorySettingsRepository, type SettingsRepository } from './settings-repository';

export {
  IndexedDbChallengesRepository,
  InMemoryChallengesRepository,
  type ChallengesRepository,
} from './challenges-repository';

export {
  BackupError,
  backupFileName,
  serializeBackup,
  type BackupFile,
  type BackupService,
  type BackupSummary,
  type StagedBackup,
} from './backup';

export interface StorageHandle {
  /** Practice: activities, attempts and progress. */
  repository: ResilientRepository;
  /** Initial assessment: its own sessions and answers. Absent in tests that only exercise practice. */
  assessment?: ResilientRepository;
  /** Stars shop: purchases and what is worn. Absent in tests that do not use it. */
  wardrobe?: WardrobeRepository;
  /** Challenges and messages the adult set. Absent in tests that do not use them. */
  challenges?: ChallengesRepository;
  /** What the family decided for the child (RF11). Absent in tests that do not use it: the defaults apply. */
  settings?: SettingsRepository;
  /** Export and restore of everything on the device. Absent without IndexedDB and in tests that do not use it. */
  backup?: BackupService;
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
      challenges: new IndexedDbChallengesRepository(db),
      settings: new IndexedDbSettingsRepository(db),
      backup: createBackupService(db),
      persistent: true,
    };
  } catch {
    const memory = new InMemoryRepository();
    return {
      repository: new ResilientRepository(memory, options),
      assessment: new ResilientRepository(new InMemoryAssessmentRepository(memory), options),
      wardrobe: new InMemoryWardrobeRepository(),
      challenges: new InMemoryChallengesRepository(),
      settings: new InMemorySettingsRepository(),
      persistent: false,
    };
  }
}
