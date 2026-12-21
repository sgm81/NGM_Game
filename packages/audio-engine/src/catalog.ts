import { LETTERS, LETTER_NAMES, SECOND_SYLLABLES, SERIES_COLOR_NAMES, SERIES_KINDS, SERIES_KIND_NAMES, SHAPE_KINDS, SHAPE_NAMES, THEME_OBJECTS, WORDS, WORD_IDS } from '@nubo/exercise-generators';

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

/** Prefixes: q- questions and connectors, obj- objects (plural), num- numbers in words, fb- corrections, dx- initial assessment, ch- challenges, wd- virtual world, msg- free text written by the adult, dp- diplomas, sh- shapes, sr- series (figures and colours), lt- letters (the name of the letter), wr- words of the sounds skill, sy- syllables. */
export const KEY_PATTERN = /^(q|obj|num|fb|dx|ch|wd|msg|dp|sh|sr|lt|wr|sy)(-[a-z0-9]+)+$/;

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

const UNITS = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'] as const;
const TEENS = ['diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve'] as const;
const TWENTIES = ['veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'] as const;
const TENS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'] as const;

/** A whole number from 0 to 99 in Spanish words, as the voice says it (the keypad accepts up to two digits). */
export function numberWord(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 99) throw new Error(`No word for ${n}`);
  if (n === 0) return 'cero';
  if (n < 10) return UNITS[n]!;
  if (n < 20) return TEENS[n - 10]!;
  if (n < 30) return TWENTIES[n - 20]!;
  const unit = n % 10;
  return unit === 0 ? TENS[n / 10]! : `${TENS[Math.floor(n / 10)]!} y ${UNITS[unit]!}`;
}

const STATIC_ENTRIES = {
  'q-toca-listo': 'Toca ¡Listo!',
  'q-cuantas-f': '¿Cuántas',
  'q-cuantos-m': '¿Cuántos',
  'q-hay': 'hay?',
  'q-mira-las': 'Mira las',
  'q-mira-los': 'Mira los',
  'q-cuantas-habia-f': '¿Cuántas había?',
  'q-cuantos-habia-m': '¿Cuántos había?',
  'q-hay-en-total': 'hay en total?',
  'q-donde-hay-mas': '¿Dónde hay más',
  'q-toca-el-grupo': 'Toca el grupo.',
  'q-juntamos-las': 'Juntamos las',
  'q-juntamos-los': 'Juntamos los',
  'q-donde-esta-el': '¿Dónde está el',
  'q-misma-forma': '¿Cuál tiene la misma forma que el modelo?',
  'q-forma-distinta': '¿Cuál tiene una forma distinta?',
  'q-toca-la-figura': 'Toca la figura.',
  'q-que-va-despues': '¿Qué va después?',
  'q-que-falta': '¿Qué falta?',
  'q-busca-la-letra': 'Busca la letra',
  'q-toca-la-letra': 'Toca la letra.',
  'q-cual-empieza-como': '¿Cuál empieza como',
  'q-toca-el-dibujo': 'Toca el dibujo.',
  'q-que-silaba-falta': '¿Qué sílaba falta en',
  'q-toca-la-silaba': 'Toca la sílaba.',
  'fb-magia': '¡Magia!',
  'fb-casi-era-el': '¡Casi! Era el',
  'fb-casi-era-la': '¡Casi! Era la',
  'fb-casi-era': '¡Casi! Era',
  'fb-grupo-izquierda': 'grupo de la izquierda',
  'fb-grupo-derecha': 'grupo de la derecha',
  'fb-vamos-con-otro': '¡Vamos con otro!',
  'fb-gracias': '¡Gracias!',
  'dx-vamos-a-conocernos': '¡Vamos a conocernos!',
  'dx-te-ensenare': 'Te voy a enseñar unos dibujos.',
  'dx-me-dices': 'Tú me dices cuántos hay.',
  'dx-ya-nos-conocemos': '¡Ya nos conocemos!',
  'dx-a-jugar': 'Ahora vamos a jugar.',
  'dp-diploma-nuevo': '¡Tienes un diploma nuevo!',
  'ch-lo-conseguiste': '¡Lo conseguiste!',
  'ch-te-falta-un-dia': 'Te falta un día.',
  'ch-te-falta-una-estrella': 'Te falta una estrella.',
  'ch-te-faltan': 'Te faltan',
  'ch-dias': 'días.',
  'ch-estrellas': 'estrellas.',
  'wd-este-es': 'Este es tu rincón del circo.',
  'wd-toca-lo-que': '¡Toca lo que quieras!',
  'wd-vuelta': '¡Una vuelta!',
  'wd-brazos-arriba': '¡Brazos arriba!',
  'wd-hola-hola': '¡Hola, hola!',
  'wd-reverencia': '¡Una reverencia!',
  'wd-nubo-flota': '¡Nubo flota!',
  'wd-tambor': '¡Pum, pum!',
  'wd-campana': '¡Din, don!',
  'wd-globos': '¡Pop, pop!',
  'wd-nubo-sueno': 'Nubo tiene un poquito de sueño.',
  'wd-que-rato': '¡Qué rato tan bonito!',
  'wd-hasta-pronto': 'Hasta pronto.',
  'wd-abre-al-terminar': 'El circo abre cuando terminas tu actividad.',
  'wd-hoy-descansa': 'Hoy el circo descansa.',
  'wd-ya-jugaste': 'Hoy ya has jugado mucho. ¡Mañana más!',
} as const;

const objectEntries = Object.values(THEME_OBJECTS)
  .flat()
  .map((o) => [`obj-${o.id}`, o.plural] as const);

const shapeEntries = SHAPE_KINDS.map((kind) => [`sh-${kind}`, SHAPE_NAMES[kind]] as const);

const seriesEntries = [
  ...SERIES_KINDS.map((kind) => [`sr-${kind}`, SERIES_KIND_NAMES[kind]] as const),
  ...Object.entries(SERIES_COLOR_NAMES).map(([color, name]) => [`sr-${color}`, name] as const),
];

/**
 * Reading (D7): the voice only says whole words, syllables and the NAME of a letter («eme»); never an isolated
 * phoneme. Each of these is one key a recording can replace.
 */
const readingEntries = [
  ...LETTERS.map((l) => [`lt-${l.toLowerCase()}`, LETTER_NAMES[l]] as const),
  ...WORD_IDS.map((w) => [`wr-${w}`, WORDS[w].text] as const),
  ...SECOND_SYLLABLES.map((s) => [`sy-${s}`, s] as const),
];

const numberEntries = Array.from({ length: 100 }, (_, i) => [`num-${i}`, numberWord(i)] as const);

/** The only place that says what is said. Objects come from the generators' themes (one source for plural and gender). */
export const CATALOG: Readonly<Record<SegmentKey, string>> = Object.freeze({
  ...STATIC_ENTRIES,
  ...Object.fromEntries(objectEntries),
  ...Object.fromEntries(shapeEntries),
  ...Object.fromEntries(seriesEntries),
  ...Object.fromEntries(readingEntries),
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
