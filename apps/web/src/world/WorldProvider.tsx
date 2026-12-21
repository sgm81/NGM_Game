import {
  DEFAULT_WORLD_ACCESS,
  usedToday,
  worldAccess,
  type DayKey,
  type WorldAccess,
  type WorldAccessConfig,
} from '@nubo/world-engine';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { progressInputOf } from '../challenges/inputs';
import { dayKey } from '../family/calendar';
import type { StorageHandle } from '../storage';
import { loadHistory } from '../wardrobe/service';
import { createWorldUsageStore, type WorldUsageStore } from './usage-store';

/** What the rule says right now, read from the clock and the usage at this very moment. */
export interface WorldEvaluation {
  access: WorldAccess;
  today: DayKey;
  usedMs: number;
}

export interface WorldValue {
  /** The days with a completed activity have been read. */
  ready: boolean;
  /** The rule's answer as of the last read (what the links show). */
  access: WorldAccess;
  config: WorldAccessConfig;
  usage: WorldUsageStore;
  now: () => Date;
  /** Reads the days with practice again. */
  refresh: () => void;
  /** Applies the rule to the clock and the stored usage at this moment. */
  evaluate: () => WorldEvaluation;
}

const CLOSED: WorldAccess = { open: false, reason: 'needs-activity' };
const noop = () => undefined;
const DEFAULT: WorldValue = {
  ready: false,
  access: CLOSED,
  config: DEFAULT_WORLD_ACCESS,
  usage: createWorldUsageStore(null),
  now: () => new Date(),
  refresh: noop,
  evaluate: () => ({ access: CLOSED, today: dayKey(new Date()), usedMs: 0 }),
};
const WorldContext = createContext<WorldValue>(DEFAULT);

export interface WorldProviderProps {
  storage: StorageHandle;
  children: ReactNode;
  /** The device's clock, injected in tests. */
  now?: () => Date;
  /** How the world opens (RF17, RF11). The default opens every day once the day's activity is done. */
  config?: WorldAccessConfig;
  /** Where the time used today is kept. */
  usage?: WorldUsageStore;
}

/**
 * Whether the circus corner is open (RF17): the days with a completed activity come from the same
 * data as the family calendar, the rule from `@nubo/world-engine`. The day and the usage are read
 * again every time the rule is applied, so a day that turns over closes the world again.
 */
export function WorldProvider({ storage, children, now, config = DEFAULT_WORLD_ACCESS, usage: injectedUsage }: WorldProviderProps) {
  const [practiceDays, setPracticeDays] = useState<ReadonlySet<DayKey>>(() => new Set());
  const [ready, setReady] = useState(false);
  const [stamp, setStamp] = useState(0);
  const alive = useRef(true);
  const clock = useRef(now);
  clock.current = now;
  const [ownUsage] = useState(() => createWorldUsageStore());
  const usage = injectedUsage ?? ownUsage;
  const days = useRef(practiceDays);
  days.current = practiceDays;
  const cfg = useRef(config);
  cfg.current = config;

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const read = useCallback(() => (clock.current ?? (() => new Date()))(), []);

  const refresh = useCallback(() => {
    loadHistory(storage).then(
      ({ attempts, sessions }) => {
        if (!alive.current) return;
        setPracticeDays(progressInputOf(sessions, attempts).practiceDays);
        setReady(true);
        setStamp((n) => n + 1);
      },
      // A failed read shows the world closed: the child's screens never depend on it.
      () => alive.current && setReady(true),
    );
  }, [storage]);
  useEffect(refresh, [refresh]);
  // Coming back from the world (or anywhere the address changes) reads the day and the usage again.
  useEffect(() => {
    const again = () => setStamp((n) => n + 1);
    window.addEventListener('hashchange', refresh);
    window.addEventListener('hashchange', again);
    return () => {
      window.removeEventListener('hashchange', refresh);
      window.removeEventListener('hashchange', again);
    };
  }, [refresh]);

  const evaluate = useCallback((): WorldEvaluation => {
    const today = dayKey(read());
    const usedMs = usedToday(usage.load(), today);
    return { access: worldAccess({ config: cfg.current, today, practiceDays: days.current, usedMs }), today, usedMs };
  }, [read, usage]);

  const value = useMemo<WorldValue>(
    () => ({ ready, access: evaluate().access, config, usage, now: read, refresh, evaluate }),
    // `stamp` makes the rule be applied again after each read of the days or the address
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ready, config, usage, read, refresh, evaluate, practiceDays, stamp],
  );
  return <WorldContext.Provider value={value}>{children}</WorldContext.Provider>;
}

export const useWorld = (): WorldValue => useContext(WorldContext);
