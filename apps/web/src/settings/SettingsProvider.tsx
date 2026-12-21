import { LOCAL_LEARNER_ID } from '@nubo/exercise-engine';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { StorageHandle } from '../storage';
import { DEFAULT_SETTINGS, normalizeSettings, type FamilySettings, type FeatureId } from './settings';

export interface SettingsValue {
  settings: FamilySettings;
  /** The stored settings have been read (until then the defaults apply). */
  ready: boolean;
  /** The last change could not be saved: it stays on screen for this visit. */
  saveFailed: boolean;
  /** Applies a change at once and stores it. */
  update(change: (current: FamilySettings) => FamilySettings): void;
}

const DEFAULT: SettingsValue = { settings: DEFAULT_SETTINGS, ready: false, saveFailed: false, update: () => undefined };
const SettingsContext = createContext<SettingsValue>(DEFAULT);

/**
 * What the family decided for the child (RF11). The child's screens never wait for it: until it is read, and
 * wherever there is no provider (tests), the defaults apply, which are what Nubo did before the settings.
 */
export function SettingsProvider({ storage, children }: { storage: StorageHandle; children: ReactNode }) {
  const [settings, setSettings] = useState<FamilySettings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const latest = useRef(settings);
  const touched = useRef(false);

  useEffect(() => {
    let alive = true;
    const repository = storage.settings;
    if (!repository) {
      setReady(true);
      return;
    }
    repository.load(LOCAL_LEARNER_ID).then(
      (loaded) => {
        if (!alive) return;
        // A change made before the read finished wins over what was stored.
        if (!touched.current) {
          latest.current = loaded;
          setSettings(loaded);
        }
        setReady(true);
      },
      () => alive && setReady(true),
    );
    return () => {
      alive = false;
    };
  }, [storage]);

  const update = useCallback(
    (change: (current: FamilySettings) => FamilySettings) => {
      const next = normalizeSettings(change(latest.current), latest.current.learnerId);
      touched.current = true;
      latest.current = next;
      setSettings(next);
      setSaveFailed(false);
      storage.settings?.save(next).catch(() => setSaveFailed(true));
    },
    [storage],
  );

  const value = useMemo<SettingsValue>(() => ({ settings, ready, saveFailed, update }), [settings, ready, saveFailed, update]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export const useSettings = (): SettingsValue => useContext(SettingsContext);

/** Whether the family left a child's function open. */
export const useFeature = (id: FeatureId): boolean => useContext(SettingsContext).settings.features[id];
