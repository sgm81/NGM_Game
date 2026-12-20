import {
  activeChallenge,
  currentMessage,
  pendingCelebrations,
  type Message,
} from '@nubo/challenges-engine';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { dayKey } from '../family/calendar';
import type { StorageHandle } from '../storage';
import { EMPTY_DATA, loadChallengesData, markCelebrated, withState, type ChallengeItem, type ChallengesData } from './service';

export interface ChallengesValue {
  ready: boolean;
  /** Reached and not yet seen by the child. */
  celebrations: ChallengeItem[];
  /** The message valid today, if any. */
  message: Message | null;
  /** The active challenge closest to done, if any. */
  active: ChallengeItem | null;
  refresh: () => void;
  /** The child moved on: celebrations that were on screen are not shown again. */
  acknowledge: () => void;
}

const noop = () => undefined;
const DEFAULT: ChallengesValue = { ready: false, celebrations: [], message: null, active: null, refresh: noop, acknowledge: noop };
const ChallengesContext = createContext<ChallengesValue>(DEFAULT);

/**
 * What the adult set, as the child's screens see it (RF13, RF14). The day comes from an injected clock
 * and is read again every time the data is, so a message that expires at midnight is gone the next time
 * the welcome is shown. A failed read shows nothing: the child's screens never depend on it.
 */
export function ChallengesProvider({ storage, now, children }: { storage: StorageHandle; now?: () => Date; children: ReactNode }) {
  const [data, setData] = useState<ChallengesData>(EMPTY_DATA);
  const [today, setToday] = useState(() => dayKey((now ?? (() => new Date()))()));
  const [ready, setReady] = useState(false);
  const alive = useRef(true);
  const clock = useRef(now);
  clock.current = now;

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const refresh = useCallback(() => {
    loadChallengesData(storage).then(
      (next) => {
        if (!alive.current) return;
        setData(next);
        setToday(dayKey((clock.current ?? (() => new Date()))()));
        setReady(true);
      },
      () => alive.current && setReady(true),
    );
  }, [storage]);
  useEffect(refresh, [refresh]);
  // The adult's panel and the child's screen share one page: coming back from the panel (or anywhere
  // the address changes) reads what was set there, since the child's screen stayed mounted underneath.
  useEffect(() => {
    window.addEventListener('hashchange', refresh);
    return () => window.removeEventListener('hashchange', refresh);
  }, [refresh]);

  const items = useMemo(() => withState(data, today), [data, today]);
  const celebrations = useMemo(() => pendingCelebrations(items), [items]);
  const message = useMemo(() => currentMessage(data.messages, today), [data, today]);
  const active = useMemo(() => activeChallenge(items), [items]);

  const shown = useRef<string[]>([]);
  // Only the celebration on screen (the first) is marked as seen; another waits for its turn.
  shown.current = celebrations.slice(0, 1).map((c) => c.challenge.id);
  const acknowledge = useCallback(() => {
    const ids = shown.current;
    if (ids.length === 0) return;
    void markCelebrated(storage, ids, { now: clock.current }).then(refresh);
  }, [storage, refresh]);

  const value = useMemo<ChallengesValue>(
    () => ({ ready, celebrations, message, active, refresh, acknowledge }),
    [ready, celebrations, message, active, refresh, acknowledge],
  );
  return <ChallengesContext.Provider value={value}>{children}</ChallengesContext.Provider>;
}

export const useChallenges = (): ChallengesValue => useContext(ChallengesContext);
