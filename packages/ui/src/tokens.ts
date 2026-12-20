/**
 * Design tokens of Nubo. tokens.css declares the same values for Tailwind (@theme);
 * tokens.test.ts fails if the two files drift apart.
 */
export const colors = {
  ink: '#2A2350',
  'ink-soft': '#4B4380',
  parchment: '#FFF8EC',
  mist: '#EEE9FF',
  snow: '#FFFFFF',
  'dusk-1': '#3B2C85',
  'dusk-2': '#7A5AE0',
  'dusk-3': '#F7B4C6',
  gold: '#F6C343',
  'gold-deep': '#8A6000',
  magic: '#6C4AD8',
  star: '#FFE27A',
  success: '#1E7F55',
  encourage: '#B5471F',
  focus: '#FF9F1C',
  'circus-berry': '#A01E5A',
  'circus-cream': '#F3E3C3',
  mint: '#9BE3C8',
  sky: '#9CCBF7',
} as const;

export const radii = {
  control: '1rem',
  card: '1.5rem',
  pill: '999px',
} as const;

export const shadows = {
  soft: '0 4px 14px rgb(42 35 80 / 0.22)',
  glow: '0 0 18px rgb(255 226 122 / 0.85)',
} as const;

export const fonts = {
  sans: "'Fredoka Variable', 'Fredoka', ui-rounded, system-ui, sans-serif",
} as const;

export const textSizes = {
  option: '3.5rem',
  prompt: '1.75rem',
  button: '1.375rem',
  body: '1.125rem',
} as const;

export const spacing = {
  unit: '0.25rem',
} as const;

export const durations = {
  fast: '150ms',
  base: '300ms',
  celebration: '1200ms',
} as const;

/** Flat map `--name: value` exactly as declared in tokens.css. */
export const tokens: Record<string, string> = {
  ...Object.fromEntries(Object.entries(colors).map(([k, v]) => [`color-${k}`, v])),
  ...Object.fromEntries(Object.entries(radii).map(([k, v]) => [`radius-${k}`, v])),
  ...Object.fromEntries(Object.entries(shadows).map(([k, v]) => [`shadow-${k}`, v])),
  ...Object.fromEntries(Object.entries(fonts).map(([k, v]) => [`font-${k}`, v])),
  ...Object.fromEntries(Object.entries(textSizes).map(([k, v]) => [`text-${k}`, v])),
  spacing: spacing.unit,
  ...Object.fromEntries(Object.entries(durations).map(([k, v]) => [`duration-${k}`, v])),
};

/** Maximum duration of any feedback animation, in ms (D8). */
export const CELEBRATION_MS = 1200;

/**
 * Foreground/background pairs that must keep their contrast (D9).
 * `text`: 4.5:1. `mark`: icons, control borders, state marks and focus ring: 3:1.
 */
export interface ContrastPair {
  fg: keyof typeof colors;
  bg: keyof typeof colors;
  kind: 'text' | 'mark';
  use: string;
}

export const contrastPairs: readonly ContrastPair[] = [
  { fg: 'ink', bg: 'parchment', kind: 'text', use: 'texto principal sobre tarjeta' },
  { fg: 'ink-soft', bg: 'parchment', kind: 'text', use: 'texto secundario sobre tarjeta' },
  { fg: 'ink', bg: 'mist', kind: 'text', use: 'texto principal sobre superficie alternativa' },
  { fg: 'ink-soft', bg: 'mist', kind: 'text', use: 'texto secundario sobre superficie alternativa' },
  { fg: 'ink', bg: 'gold', kind: 'text', use: 'texto del botón principal' },
  { fg: 'snow', bg: 'magic', kind: 'text', use: 'texto del botón secundario' },
  { fg: 'ink', bg: 'star', kind: 'text', use: 'texto sobre estrellas encendidas' },
  { fg: 'success', bg: 'parchment', kind: 'text', use: 'mensaje de acierto' },
  { fg: 'encourage', bg: 'parchment', kind: 'text', use: 'mensaje de ánimo' },
  { fg: 'gold-deep', bg: 'parchment', kind: 'mark', use: 'borde del botón principal' },
  { fg: 'gold-deep', bg: 'gold', kind: 'mark', use: 'borde del botón principal sobre su relleno' },
  { fg: 'magic', bg: 'parchment', kind: 'mark', use: 'borde de opciones y botón secundario' },
  { fg: 'success', bg: 'parchment', kind: 'mark', use: 'marca de acierto' },
  { fg: 'encourage', bg: 'parchment', kind: 'mark', use: 'marca de ánimo' },
  { fg: 'ink', bg: 'parchment', kind: 'mark', use: 'anillo de foco (capa exterior) sobre tarjeta' },
  { fg: 'ink', bg: 'mist', kind: 'mark', use: 'anillo de foco (capa exterior) sobre superficie alternativa' },
  { fg: 'focus', bg: 'ink', kind: 'mark', use: 'anillo de foco (capa interior) contra la capa exterior' },
  { fg: 'focus', bg: 'dusk-1', kind: 'mark', use: 'anillo de foco sobre el cielo' },
  { fg: 'star', bg: 'dusk-1', kind: 'mark', use: 'estrellas encendidas del camino sobre el cielo' },
  { fg: 'focus', bg: 'circus-berry', kind: 'mark', use: 'anillo de foco (capa interior) sobre las rayas frambuesa de la lona' },
  { fg: 'ink', bg: 'circus-cream', kind: 'mark', use: 'anillo de foco (capa exterior) sobre las rayas crema de la lona' },
];

export const MIN_CONTRAST = { text: 4.5, mark: 3 } as const;
