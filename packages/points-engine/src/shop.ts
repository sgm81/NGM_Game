import { itemById, SLOTS, type Slot } from './catalog';
import { balanceOf, type LedgerInput, type Purchase } from './ledger';

export type PurchaseResult =
  | { ok: true; purchase: Purchase }
  | { ok: false; reason: 'insufficient'; missing: number }
  | { ok: false; reason: 'owned' | 'unknown' };

export const ownedItemIds = (purchases: readonly Purchase[]): Set<string> => new Set(purchases.map((p) => p.itemId));

/**
 * Decides a purchase from the stored history, never from a number on screen (RF15). A purchase
 * without enough balance is not a purchase: nothing is returned to record. An item already owned
 * is never charged again.
 */
export function purchase(
  input: LedgerInput,
  request: { itemId: string; purchaseId: string; learnerId: string; at: string },
): PurchaseResult {
  const item = itemById(request.itemId);
  if (!item) return { ok: false, reason: 'unknown' };
  if (ownedItemIds(input.purchases).has(item.id)) return { ok: false, reason: 'owned' };
  const balance = balanceOf(input);
  if (balance < item.price) return { ok: false, reason: 'insufficient', missing: item.price - balance };
  return {
    ok: true,
    purchase: { id: request.purchaseId, learnerId: request.learnerId, itemId: item.id, price: item.price, at: request.at },
  };
}

/** What each slot wears: an item id, or nothing (the base look). */
export type Equipped = Partial<Record<Slot, string>>;

export interface Wardrobe {
  learnerId: string;
  equipped: Equipped;
}

/**
 * Puts an owned item on (replacing the one in its slot) or, with the item already worn, takes it
 * off. Items not owned are ignored. Returns a new wardrobe.
 */
export function toggleEquipped(wardrobe: Wardrobe, itemId: string, owned: ReadonlySet<string>): Wardrobe {
  const item = itemById(itemId);
  if (!item || !owned.has(item.id)) return wardrobe;
  const equipped: Equipped = { ...wardrobe.equipped };
  if (equipped[item.slot] === item.id) delete equipped[item.slot];
  else equipped[item.slot] = item.id;
  return { ...wardrobe, equipped };
}

/** Keeps only valid, owned items, one per slot (defensive, for data read from storage). */
export function sanitizeEquipped(equipped: Equipped | undefined, owned: ReadonlySet<string>): Equipped {
  const clean: Equipped = {};
  for (const slot of SLOTS) {
    const id = equipped?.[slot];
    const item = id ? itemById(id) : undefined;
    if (item && item.slot === slot && owned.has(item.id)) clean[slot] = item.id;
  }
  return clean;
}
