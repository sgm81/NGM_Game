export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

/** Inline style that paints with a design token, so art follows the tokens (D2). */
export const fill = (name: string) => ({ fill: `var(--color-${name})` });
export const stroke = (name: string) => ({ stroke: `var(--color-${name})` });
