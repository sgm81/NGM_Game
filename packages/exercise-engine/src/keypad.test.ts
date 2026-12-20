import { describe, expect, it } from 'vitest';
import { KEYPAD_MAX_DIGITS, deleteDigit, isKeypadAnswer, pressDigit, selectionOf, typedOf } from './keypad';

describe('keypad', () => {
  it('types and deletes digits', () => {
    let typed = '';
    typed = pressDigit(typed, 1);
    typed = pressDigit(typed, 2);
    expect(typed).toBe('12');
    typed = deleteDigit(typed);
    expect(typed).toBe('1');
    expect(deleteDigit(deleteDigit(typed))).toBe('');
  });

  it('caps the number at two digits', () => {
    expect(KEYPAD_MAX_DIGITS).toBe(2);
    expect(pressDigit('12', 3)).toBe('12');
  });

  it('a lone zero is replaced by the next digit, and does not stack', () => {
    expect(pressDigit('', 0)).toBe('0');
    expect(pressDigit('0', 0)).toBe('0');
    expect(pressDigit('0', 7)).toBe('7');
  });

  it('ignores things that are not a digit', () => {
    expect(pressDigit('1', 10)).toBe('1');
    expect(pressDigit('1', -1)).toBe('1');
    expect(pressDigit('1', 1.5)).toBe('1');
  });

  it('converts between typed text and the selection id', () => {
    expect(selectionOf('')).toBeNull();
    expect(selectionOf('12')).toBe('n12');
    expect(typedOf('n12')).toBe('12');
    expect(typedOf('n0')).toBe('0');
    expect(typedOf(null)).toBe('');
    expect(typedOf('left')).toBe('');
  });

  it('accepts only whole numbers of up to two digits, without leading zeros', () => {
    for (const ok of ['n0', 'n7', 'n10', 'n99']) expect(isKeypadAnswer(ok)).toBe(true);
    for (const bad of ['n', 'n007', 'n100', 'n05', 'left', 'n-1', 'n1.5']) expect(isKeypadAnswer(bad)).toBe(false);
  });
});
