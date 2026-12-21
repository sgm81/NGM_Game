import { normalizeSettings, type FamilySettings } from '../settings/settings';
import type { NuboDatabase } from './db';

/** What the family decided for the child (RF11), one record per learner. */
export interface SettingsRepository {
  /** The stored settings, or the defaults when nothing was stored or what was stored is unreadable. */
  load(learnerId: string): Promise<FamilySettings>;
  save(settings: FamilySettings): Promise<void>;
}

export class IndexedDbSettingsRepository implements SettingsRepository {
  constructor(private readonly db: NuboDatabase) {}

  async load(learnerId: string): Promise<FamilySettings> {
    return normalizeSettings(await this.db.get('settings', learnerId), learnerId);
  }

  async save(settings: FamilySettings): Promise<void> {
    await this.db.put('settings', settings);
  }
}

/** Used when IndexedDB is unavailable: it lasts for the visit only. */
export class InMemorySettingsRepository implements SettingsRepository {
  private readonly stored = new Map<string, FamilySettings>();

  async load(learnerId: string): Promise<FamilySettings> {
    return normalizeSettings(structuredClone(this.stored.get(learnerId)), learnerId);
  }

  async save(settings: FamilySettings): Promise<void> {
    this.stored.set(settings.learnerId, structuredClone(settings));
  }
}
