/** Where an item is worn. The first three are for the companion ballerina, the last two for Nubo. */
export type Slot = 'tutu' | 'hair' | 'slippers' | 'bow' | 'crown';

export const SLOTS: readonly Slot[] = ['tutu', 'hair', 'slippers', 'bow', 'crown'];

export const SLOT_OWNER: Record<Slot, 'ballerina' | 'nubo'> = {
  tutu: 'ballerina',
  hair: 'ballerina',
  slippers: 'ballerina',
  bow: 'nubo',
  crown: 'nubo',
};

export interface CatalogItem {
  id: string;
  slot: Slot;
  /** Name shown to the child, in Spanish. */
  name: string;
  /** Price in stars. */
  price: number;
}

/**
 * Original, virtual costume items. Prices are provisional (see rules.ts): a normal activity gives
 * 20 to 45 stars, so one activity always buys something. Ids are what is stored; never rename them.
 */
export const CATALOG: readonly CatalogItem[] = [
  { id: 'tutu-violet', slot: 'tutu', name: 'Tutú violeta', price: 10 },
  { id: 'tutu-mint', slot: 'tutu', name: 'Tutú menta', price: 10 },
  { id: 'tutu-sky', slot: 'tutu', name: 'Tutú cielo', price: 12 },
  { id: 'tutu-gold', slot: 'tutu', name: 'Tutú dorado', price: 20 },
  { id: 'tutu-berry', slot: 'tutu', name: 'Tutú frambuesa', price: 16 },
  { id: 'hair-bow', slot: 'hair', name: 'Lacito en el moño', price: 10 },
  { id: 'hair-star', slot: 'hair', name: 'Pasador de estrella', price: 15 },
  { id: 'hair-flowers', slot: 'hair', name: 'Corona de flores', price: 25 },
  { id: 'slippers-violet', slot: 'slippers', name: 'Zapatillas violeta', price: 8 },
  { id: 'slippers-mint', slot: 'slippers', name: 'Zapatillas menta', price: 8 },
  { id: 'slippers-sky', slot: 'slippers', name: 'Zapatillas cielo', price: 10 },
  { id: 'slippers-gold', slot: 'slippers', name: 'Zapatillas doradas', price: 12 },
  { id: 'slippers-berry', slot: 'slippers', name: 'Zapatillas frambuesa', price: 10 },
  { id: 'bow-violet', slot: 'bow', name: 'Lazo violeta', price: 8 },
  { id: 'bow-gold', slot: 'bow', name: 'Lazo dorado', price: 10 },
  { id: 'bow-mint', slot: 'bow', name: 'Lazo menta', price: 8 },
  { id: 'bow-sky', slot: 'bow', name: 'Lazo cielo', price: 8 },
  { id: 'crown-star', slot: 'crown', name: 'Estrellita brillante', price: 20 },
  { id: 'crown-tiara', slot: 'crown', name: 'Tiara dorada', price: 30 },
];

export function itemById(id: string): CatalogItem | undefined {
  return CATALOG.find((item) => item.id === id);
}

export const itemsOfSlot = (slot: Slot): CatalogItem[] => CATALOG.filter((item) => item.slot === slot);
