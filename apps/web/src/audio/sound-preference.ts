export const SOUND_KEY = 'nubo.sound';

/** Fired on the window when the preference is saved, so every screen that shows the switch stays in step. */
export const SOUND_EVENT = 'nubo:sound';

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

/**
 * Device preference (not the learner's). The child's choice, once made, wins; until then `fallback` (the
 * family's «Sonido al empezar», on by default) decides.
 */
export function loadSoundPreference(storage: StorageLike | null = defaultStorage(), fallback = true): boolean {
  try {
    const stored = storage?.getItem(SOUND_KEY);
    return stored === 'on' ? true : stored === 'off' ? false : fallback;
  } catch {
    return fallback;
  }
}

/** Forgets the child's choice, so that the family's starting value applies again (and tells the screens). */
export function clearSoundPreference(storage: Pick<Storage, 'removeItem'> | null = defaultStorage()): void {
  try {
    storage?.removeItem(SOUND_KEY);
  } catch {
    /* private mode */
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(SOUND_EVENT));
}

export function saveSoundPreference(enabled: boolean, storage: StorageLike | null = defaultStorage()): void {
  try {
    storage?.setItem(SOUND_KEY, enabled ? 'on' : 'off');
  } catch {
    /* private mode: the choice lasts only for this visit */
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(SOUND_EVENT));
}

function defaultStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}
