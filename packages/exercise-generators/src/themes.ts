import type { ThemeId } from '@nubo/shared-types';

export interface ObjectKindInfo {
  id: string;
  /** Plural noun phrase used in prompts. */
  plural: string;
  gender: 'f' | 'm';
}

export const THEME_IDS: readonly ThemeId[] = [
  'enchanted-forest',
  'floating-islands',
  'magic-sea',
  'ballet-stage',
];

/** Objects of each theme (D8). */
export const THEME_OBJECTS: Record<ThemeId, readonly ObjectKindInfo[]> = {
  'enchanted-forest': [
    { id: 'mushroom', plural: 'setas mágicas', gender: 'f' },
    { id: 'firefly', plural: 'luciérnagas', gender: 'f' },
    { id: 'golden-leaf', plural: 'hojas doradas', gender: 'f' },
  ],
  'floating-islands': [
    { id: 'crystal', plural: 'cristales', gender: 'm' },
    { id: 'star', plural: 'estrellas', gender: 'f' },
    { id: 'lantern', plural: 'faroles de luz', gender: 'm' },
  ],
  'magic-sea': [
    { id: 'shell', plural: 'conchas', gender: 'f' },
    { id: 'pearl', plural: 'perlas', gender: 'f' },
    { id: 'moonfish', plural: 'peces luna', gender: 'm' },
  ],
  'ballet-stage': [
    { id: 'dancer', plural: 'bailarinas', gender: 'f' },
    { id: 'ballet-shoe', plural: 'zapatillas de ballet', gender: 'f' },
    { id: 'tutu', plural: 'tutús', gender: 'm' },
  ],
};

export function objectInfo(theme: ThemeId, kind: string): ObjectKindInfo {
  const info = THEME_OBJECTS[theme].find((o) => o.id === kind);
  if (!info) throw new Error(`Unknown object ${kind} for theme ${theme}`);
  return info;
}
