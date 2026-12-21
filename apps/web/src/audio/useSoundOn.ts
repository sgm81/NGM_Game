import { useEffect, useState } from 'react';
import { useSettings } from '../settings/SettingsProvider';
import { SOUND_EVENT, loadSoundPreference } from './sound-preference';

/**
 * The child's sound switch, shared by every screen that shows it: what the child chose on this device
 * and, until they choose, the «Sonido al empezar» of the family settings (RF11). Follows the
 * `nubo:sound` event, so a switch in one screen (or a change in the panel) reaches the others.
 */
export function useSoundOn(storage?: Pick<Storage, 'getItem' | 'setItem'>): [boolean, (on: boolean) => void] {
  const fallback = useSettings().settings.sound.defaultOn;
  const [on, setOn] = useState(() => loadSoundPreference(storage, fallback));
  useEffect(() => {
    const sync = () => setOn(loadSoundPreference(storage, fallback));
    sync();
    window.addEventListener(SOUND_EVENT, sync);
    return () => window.removeEventListener(SOUND_EVENT, sync);
  }, [storage, fallback]);
  return [on, setOn];
}
