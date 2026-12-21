export const SOUND_KEY = 'nubo.sound';

/** Fired on the window when the preference is saved, so every screen that shows the switch stays in step. */
export const SOUND_EVENT = 'nubo:sound';

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

/** Device preference (not the learner's): sound is on unless it was turned off. */
export function loadSoundPreference(storage: StorageLike | null = defaultStorage()): boolean {
  try {
    return storage?.getItem(SOUND_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function saveSoundPreference(enabled: boolean, storage: StorageLike | null = defaultStorage()): void {
  try {
    storage?.setItem(SOUND_KEY, enabled ? 'on' : 'off');
  } catch {
    /* private mode: the choice lasts only for this visit */
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(SOUND_EVENT));
}

function defaultStorage(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}
