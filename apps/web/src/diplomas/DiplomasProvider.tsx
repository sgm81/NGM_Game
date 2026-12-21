import { earnedDiplomas, type Diploma } from '@nubo/milestones-engine';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { loadCompletedAssessment } from '../activity/adaptive-runtime';
import type { StorageHandle } from '../storage';
import { loadHistory } from '../wardrobe/service';

export interface DiplomasValue {
  ready: boolean;
  failed: boolean;
  diplomas: Diploma[];
  refresh: () => void;
}

const DEFAULT: DiplomasValue = { ready: false, failed: false, diplomas: [], refresh: () => undefined };
const DiplomasContext = createContext<DiplomasValue>(DEFAULT);

/** Diplomas for the child's screens, derived from the stored practice (RF16). Nothing is stored. */
export function DiplomasProvider({ storage, children }: { storage: StorageHandle; children: ReactNode }) {
  const [diplomas, setDiplomas] = useState<Diploma[]>([]);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const refresh = useCallback(() => {
    void (async () => {
      try {
        const { attempts, sessions } = await loadHistory(storage);
        const assessment = await loadCompletedAssessment(storage.assessment);
        const next = earnedDiplomas({ attempts, sessions, assessment });
        if (!alive.current) return;
        setDiplomas(next);
        setFailed(false);
      } catch {
        if (alive.current) setFailed(true);
      } finally {
        if (alive.current) setReady(true);
      }
    })();
  }, [storage]);

  useEffect(refresh, [refresh]);

  const value = useMemo(() => ({ ready, failed, diplomas, refresh }), [ready, failed, diplomas, refresh]);
  return <DiplomasContext.Provider value={value}>{children}</DiplomasContext.Provider>;
}

export const useDiplomas = (): DiplomasValue => useContext(DiplomasContext);
