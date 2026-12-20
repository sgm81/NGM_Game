import type { Exercise } from '@nubo/shared-types';
import { fireEvent, screen } from '@testing-library/react';

/** Answers like a child would: taps the option, or types the number on the keypad, then taps «¡Listo!». */
export function answerOnScreen(exercise: Exercise, answerId: string, confirm = true) {
  if (exercise.answerMode === 'keypad') {
    for (const digit of answerId.slice(1)) fireEvent.click(screen.getByTestId(`key-${digit}`));
  } else {
    fireEvent.click(screen.getByTestId(`option-${answerId}`));
  }
  if (confirm) fireEvent.click(screen.getByTestId('confirm'));
}
