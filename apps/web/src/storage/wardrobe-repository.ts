import type { Purchase, Wardrobe } from '@nubo/points-engine';
import type { NuboDatabase } from './db';

/** What the stars shop keeps: the purchases (the spending side of the ledger) and what is worn. */
export interface WardrobeRepository {
  loadPurchases(): Promise<Purchase[]>;
  /** Idempotent: a purchase with an id already stored, or for an item already owned, is left as it is. */
  addPurchase(purchase: Purchase): Promise<void>;
  loadWardrobe(learnerId: string): Promise<Wardrobe | null>;
  saveWardrobe(wardrobe: Wardrobe): Promise<void>;
}

export class IndexedDbWardrobeRepository implements WardrobeRepository {
  constructor(private readonly db: NuboDatabase) {}

  loadPurchases(): Promise<Purchase[]> {
    return this.db.getAll('purchases');
  }

  async addPurchase(purchase: Purchase): Promise<void> {
    // One transaction: look first, then add, so a repeated id or an owned item is a no-op and never an aborted write.
    const tx = this.db.transaction('purchases', 'readwrite');
    const known =
      (await tx.store.get(purchase.id)) !== undefined ||
      (await tx.store.index('by-item').get(purchase.itemId)) !== undefined;
    if (!known) await tx.store.add(purchase);
    await tx.done;
  }

  async loadWardrobe(learnerId: string): Promise<Wardrobe | null> {
    return (await this.db.get('wardrobe', learnerId)) ?? null;
  }

  async saveWardrobe(wardrobe: Wardrobe): Promise<void> {
    await this.db.put('wardrobe', wardrobe);
  }
}

/** Used when IndexedDB is unavailable: it lasts for the visit only. */
export class InMemoryWardrobeRepository implements WardrobeRepository {
  private readonly purchases = new Map<string, Purchase>();
  private readonly wardrobes = new Map<string, Wardrobe>();

  async loadPurchases(): Promise<Purchase[]> {
    return [...this.purchases.values()].map((p) => structuredClone(p));
  }

  async addPurchase(purchase: Purchase): Promise<void> {
    const owned = [...this.purchases.values()].some((p) => p.itemId === purchase.itemId);
    if (!this.purchases.has(purchase.id) && !owned) this.purchases.set(purchase.id, structuredClone(purchase));
  }

  async loadWardrobe(learnerId: string): Promise<Wardrobe | null> {
    const stored = this.wardrobes.get(learnerId);
    return stored ? structuredClone(stored) : null;
  }

  async saveWardrobe(wardrobe: Wardrobe): Promise<void> {
    this.wardrobes.set(wardrobe.learnerId, structuredClone(wardrobe));
  }
}
