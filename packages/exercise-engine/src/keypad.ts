/** Longest number that can be typed on the on-screen keypad. */
export const KEYPAD_MAX_DIGITS = 2;

/** Appends a digit. With the maximum already typed it is ignored; a lone `0` is replaced. */
export function pressDigit(typed: string, digit: number): string {
  if (!Number.isInteger(digit) || digit < 0 || digit > 9) return typed;
  if (typed === '0') return String(digit);
  if (typed.length >= KEYPAD_MAX_DIGITS) return typed;
  return typed + String(digit);
}

/** Removes the last digit. Nothing typed stays nothing. */
export function deleteDigit(typed: string): string {
  return typed.slice(0, -1);
}

/** Answer id for a typed number, e.g. `12` → `n12`. Nothing typed means no selection (null). */
export function selectionOf(typed: string): string | null {
  return typed === '' ? null : `n${typed}`;
}

/** The typed number held by a selection id (`n12` → `12`); `''` for none or a non-numeric selection. */
export function typedOf(selection: string | null | undefined): string {
  const match = selection ? /^n(0|[1-9]\d?)$/.exec(selection) : null;
  return match?.[1] ?? '';
}

/** A keypad answer: `n` and a whole number of up to {@link KEYPAD_MAX_DIGITS} digits, no leading zero. */
export function isKeypadAnswer(id: string): boolean {
  return /^n(0|[1-9]\d?)$/.test(id) && id.length - 1 <= KEYPAD_MAX_DIGITS;
}
