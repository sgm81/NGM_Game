import { OutfitProvider } from '@nubo/ui';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { StorageHandle } from '../storage';
import { EMPTY_SNAPSHOT, buyItem, loadShop, toggleItem, type BuyOutcome, type ShopSnapshot } from './service';

export interface WardrobeValue extends ShopSnapshot {
  /** The first read of the stored stars and purchases has finished. */
  ready: boolean;
  /** The stars could not be read (the child's screen keeps working without them). */
  failed: boolean;
  balance: number;
  refresh: () => void;
  buy: (itemId: string) => Promise<BuyOutcome>;
  toggle: (itemId: string) => Promise<void>;
}

const noop = () => undefined;
const DEFAULT: WardrobeValue = {
  ...EMPTY_SNAPSHOT,
  ready: false,
  failed: false,
  balance: 0,
  refresh: noop,
  buy: async () => ({ result: { ok: false, reason: 'unknown' }, snapshot: EMPTY_SNAPSHOT }),
  toggle: async () => undefined,
};

const WardrobeContext = createContext<WardrobeValue>(DEFAULT);

/** Stars, purchases and what is worn, for the child's screens; the costume reaches the drawings through `OutfitProvider`. */
export function WardrobeProvider({ storage, children }: { storage: StorageHandle; children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<ShopSnapshot>(EMPTY_SNAPSHOT);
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
    loadShop(storage).then(
      (next) => {
        if (!alive.current) return;
        setSnapshot(next);
        setFailed(false);
        setReady(true);
      },
      () => {
        if (!alive.current) return;
        setFailed(true);
        setReady(true);
      },
    );
  }, [storage]);

  useEffect(refresh, [refresh]);

  const buy = useCallback(
    async (itemId: string) => {
      const outcome = await buyItem(storage, itemId);
      if (alive.current) setSnapshot(outcome.snapshot);
      return outcome;
    },
    [storage],
  );

  const toggle = useCallback(
    async (itemId: string) => {
      const next = await toggleItem(storage, itemId);
      if (alive.current) setSnapshot(next);
    },
    [storage],
  );

  const value = useMemo<WardrobeValue>(
    () => ({ ...snapshot, ready, failed, balance: snapshot.ledger.balance, refresh, buy, toggle }),
    [snapshot, ready, failed, refresh, buy, toggle],
  );

  return (
    <WardrobeContext.Provider value={value}>
      <OutfitProvider outfit={snapshot.equipped}>{children}</OutfitProvider>
    </WardrobeContext.Provider>
  );
}

export const useWardrobe = (): WardrobeValue => useContext(WardrobeContext);
