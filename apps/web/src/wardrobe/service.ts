import { LOCAL_LEARNER_ID } from '@nubo/exercise-engine';
import {
  buildLedger,
  itemById,
  ownedItemIds,
  purchase,
  sanitizeEquipped,
  toggleEquipped,
  type Equipped,
  type Ledger,
  type Purchase,
  type PurchaseResult,
} from '@nubo/points-engine';
import type { ActivitySession, Attempt } from '@nubo/shared-types';
import { InMemoryWardrobeRepository, type StorageHandle, type WardrobeRepository } from '../storage';
import type { SessionHistory } from '../storage/learner-store';

/** Everything the dressing room and the finish screen need: the ledger, what is owned and what is worn. */
export interface ShopSnapshot {
  ledger: Ledger;
  purchases: Purchase[];
  owned: ReadonlySet<string>;
  equipped: Equipped;
}

export const EMPTY_SNAPSHOT: ShopSnapshot = {
  ledger: { entries: [], balance: 0 },
  purchases: [],
  owned: new Set(),
  equipped: {},
};

const fallbackRepositories = new WeakMap<StorageHandle, WardrobeRepository>();

/** The shop repository of a storage handle (tests without one get a private in-memory one). */
export function wardrobeOf(storage: StorageHandle): WardrobeRepository {
  if (storage.wardrobe) return storage.wardrobe;
  let repository = fallbackRepositories.get(storage);
  if (!repository) {
    repository = new InMemoryWardrobeRepository();
    fallbackRepositories.set(storage, repository);
  }
  return repository;
}

export interface HistoryReads {
  attempts: Attempt[];
  sessions: ActivitySession[];
}

/** Practice attempts and sessions: the earning side, the same data the family panel reads. */
export async function loadHistory(storage: StorageHandle): Promise<HistoryReads> {
  const attempts = (await storage.repository.loadAttempts(LOCAL_LEARNER_ID)).filter((a) => a.skill);
  const history = storage.repository as Partial<SessionHistory>;
  const sessions = history.loadSessions ? await history.loadSessions() : [];
  return { attempts, sessions };
}

export async function loadShop(storage: StorageHandle): Promise<ShopSnapshot> {
  const repository = wardrobeOf(storage);
  const [{ attempts, sessions }, purchases, wardrobe] = await Promise.all([
    loadHistory(storage),
    repository.loadPurchases(),
    repository.loadWardrobe(LOCAL_LEARNER_ID),
  ]);
  const owned = ownedItemIds(purchases);
  return {
    ledger: buildLedger({ attempts, sessions, purchases }, (id) => itemById(id)?.name),
    purchases,
    owned,
    equipped: sanitizeEquipped(wardrobe?.equipped, owned),
  };
}

export type BuyOutcome = { result: PurchaseResult; snapshot: ShopSnapshot };

// Operations of one storage run one after another: a double tap or two quick taps see the state the
// first one left, so nothing is charged twice (RF15).
const queues = new WeakMap<StorageHandle, Promise<unknown>>();
function serial<T>(storage: StorageHandle, task: () => Promise<T>): Promise<T> {
  const run = (queues.get(storage) ?? Promise.resolve()).then(task, task);
  queues.set(storage, run.catch(() => undefined));
  return run;
}

export interface BuyOptions {
  newId?: () => string;
  now?: () => Date;
}

/**
 * Buys an item and puts it on. The decision is made from the stored history, never from the number on
 * screen; with not enough stars (or an item already owned) nothing is recorded.
 */
export function buyItem(storage: StorageHandle, itemId: string, options: BuyOptions = {}): Promise<BuyOutcome> {
  return serial(storage, async () => {
    const repository = wardrobeOf(storage);
    const { attempts, sessions } = await loadHistory(storage);
    const purchases = await repository.loadPurchases();
    const result = purchase(
      { attempts, sessions, purchases },
      {
        itemId,
        purchaseId: (options.newId ?? (() => crypto.randomUUID()))(),
        learnerId: LOCAL_LEARNER_ID,
        at: (options.now ?? (() => new Date()))().toISOString(),
      },
    );
    if (result.ok) {
      await repository.addPurchase(result.purchase);
      const current = await repository.loadWardrobe(LOCAL_LEARNER_ID);
      const owned = new Set([...ownedItemIds(purchases), itemId]);
      const equipped = sanitizeEquipped(current?.equipped, owned);
      const item = itemById(itemId)!;
      await repository.saveWardrobe({ learnerId: LOCAL_LEARNER_ID, equipped: { ...equipped, [item.slot]: item.id } });
    }
    return { result, snapshot: await loadShop(storage) };
  });
}

/** Puts an owned item on, or takes it off if it is already worn. */
export function toggleItem(storage: StorageHandle, itemId: string): Promise<ShopSnapshot> {
  return serial(storage, async () => {
    const repository = wardrobeOf(storage);
    const owned = ownedItemIds(await repository.loadPurchases());
    const current = await repository.loadWardrobe(LOCAL_LEARNER_ID);
    const wardrobe = { learnerId: LOCAL_LEARNER_ID, equipped: sanitizeEquipped(current?.equipped, owned) };
    await repository.saveWardrobe(toggleEquipped(wardrobe, itemId, owned));
    return loadShop(storage);
  });
}
