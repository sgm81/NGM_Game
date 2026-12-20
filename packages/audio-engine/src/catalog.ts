import { THEME_OBJECTS, maxValue } from '@nubo/exercise-generators';

/** Stable key of a piece of speech. A recorded clip will be one audio per key. */
export type SegmentKey = string;

/**
 * One piece of speech: its catalog key and what the device voice says.
 * `punct` is the closing punctuation of the sentence, glued to the text when written
 * and spoken; it is not part of the clip a future recording would hold.
 */
export interface Segment {
  key: SegmentKey;
  text: string;
  punct?: '.' | '?' | '!';
}

/** A sentence is a sequence of segments. */
export type Phrase = readonly Segment[];

/** Prefixes: q- questions and connectors, obj- objects (plural), num- numbers in words, fb- corrections, dx- initial assessment. */
export const KEY_PATTERN = /^(q|obj|num|fb|dx)(-[a-z0-9]+)+$/;

export const NUMBER_WORDS = [
  'cero',
  'uno',
  'dos',
  'tres',
  'cuatro',
  'cinco',
  'seis',
  'siete',
  'ocho',
  'nueve',
  'diez',
] as const;

const STATIC_ENTRIES = {
  'q-cuantas-f': '¿Cuántas',
  'q-cuantos-m': '¿Cuántos',
  'q-hay': 'hay?',
  'q-hay-en-total': 'hay en total?',
  'q-donde-hay-mas': '¿Dónde hay más',
  'q-toca-el-grupo': 'Toca el grupo.',
  'q-juntamos-las': 'Juntamos las',
  'q-juntamos-los': 'Juntamos los',
  'fb-magia': '¡Magia!',
  'fb-casi-era-el': '¡Casi! Era el',
  'fb-grupo-izquierda': 'grupo de la izquierda',
  'fb-grupo-derecha': 'grupo de la derecha',
  'fb-vamos-con-otro': '¡Vamos con otro!',
  'fb-gracias': '¡Gracias!',
  'dx-vamos-a-conocernos': '¡Vamos a conocernos!',
  'dx-te-ensenare': 'Te voy a enseñar unos dibujos.',
  'dx-me-dices': 'Tú me dices cuántos hay.',
  'dx-ya-nos-conocemos': '¡Ya nos conocemos!',
  'dx-a-jugar': 'Ahora vamos a jugar.',
} as const;

const objectEntries = Object.values(THEME_OBJECTS)
  .flat()
  .map((o) => [`obj-${o.id}`, o.plural] as const);

const numberEntries = Array.from({ length: maxValue(2) }, (_, i) => [`num-${i + 1}`, NUMBER_WORDS[i + 1]!] as const);

/** The only place that says what is said. Objects come from the generators' themes (one source for plural and gender). */
export const CATALOG: Readonly<Record<SegmentKey, string>> = Object.freeze({
  ...STATIC_ENTRIES,
  ...Object.fromEntries(objectEntries),
  ...Object.fromEntries(numberEntries),
});

/** A segment whose text comes from the catalog. Throws when the key is unknown. */
export function segment(key: SegmentKey, punct?: Segment['punct']): Segment {
  const text = CATALOG[key];
  if (text === undefined) throw new Error(`Unknown catalog key ${key}`);
  return punct ? { key, text, punct } : { key, text };
}

/** The written/spoken form of a phrase: texts joined by spaces, closing punctuation glued on. */
export function phraseText(phrase: Phrase): string {
  return phrase.map((s) => s.text + (s.punct ?? '')).join(' ');
}
