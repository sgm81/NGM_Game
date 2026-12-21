import { type WorldUsage } from '@nubo/world-engine';

/** Where the time spent in the virtual world today is kept. A port, so a server can replace it later. */
export interface WorldUsageStore {
  load(): WorldUsage | null;
  save(usage: WorldUsage): void;
}

export const USAGE_KEY = 'nubo.world.usage';

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function defaultStorage(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

function parse(raw: string | null): WorldUsage | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<WorldUsage>;
    if (typeof value.day !== 'string' || typeof value.usedMs !== 'number' || !Number.isFinite(value.usedMs)) return null;
    return { day: value.day, usedMs: Math.max(0, value.usedMs) };
  } catch {
    return null;
  }
}

/**
 * Usage in `localStorage` of the device (a small counter, not a record of the child's learning, so
 * IndexedDB and its migrations are not needed). Without `localStorage` it lasts only for this visit.
 */
export function createWorldUsageStore(storage: StorageLike | null = defaultStorage()): WorldUsageStore {
  let memory: WorldUsage | null = null;
  return {
    load() {
      try {
        const stored = parse(storage?.getItem(USAGE_KEY) ?? null);
        return stored ?? memory;
      } catch {
        return memory;
      }
    },
    save(usage) {
      memory = usage;
      try {
        storage?.setItem(USAGE_KEY, JSON.stringify(usage));
      } catch {
        /* private mode: the count lasts only for this visit */
      }
    },
  };
}
