// @vitest-environment jsdom
import { LETTER_NAMES, WORDS, WORD_IDS, generateExercise } from '@nubo/exercise-generators';
import type { Exercise } from '@nubo/shared-types';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ExerciseScene } from './ExerciseScene';
import { WORD_PICTURE_IDS, WordPicture } from './assets/WordArt';
import type { SceneProps } from './scene';

afterEach(cleanup);

const idle: SceneProps['optionView'] = () => ({ state: 'idle' });
const labels: SceneProps['labels'] = {
  selected: 'Elegida',
  covered: 'tapado',
  keypad: { display: 'Número escrito', empty: 'ninguno', delete: 'Borrar', digit: (n) => `Número ${n}` },
};

function draw(exercise: Exercise, onSelect: (id: string) => void = () => {}, optionView = idle) {
  return render(<ExerciseScene exercise={exercise} disabled={false} optionView={optionView} onSelect={onSelect} labels={labels} />);
}

describe('letters scene', () => {
  it('draws every letter in capitals as a button named «letra eme», and tapping chooses without sending', () => {
    for (const level of [1, 2] as const) {
      const e = generateExercise('letters', level, 'letters-scene', 4);
      if (e.params.template !== 'letters') throw new Error();
      const onSelect = vi.fn();
      draw(e, onSelect);
      const buttons = within(screen.getByTestId('options')).getAllByRole('button');
      expect(buttons).toHaveLength(level === 1 ? 3 : 4);
      e.params.letters.forEach((letter, i) => {
        const button = screen.getByTestId(`option-l${i}`);
        expect(button.textContent).toBe(letter);
        expect(button.getAttribute('aria-label')).toBe(`Letra ${LETTER_NAMES[letter]}`);
        expect(button.getAttribute('data-letter')).toBe(letter);
      });
      fireEvent.click(screen.getByTestId('option-l1'));
      expect(onSelect).toHaveBeenCalledWith('l1');
      cleanup();
    }
  });

  it('does not show the letter asked for apart from the options', () => {
    const e = generateExercise('letters', 1, 'letters-scene', 0);
    const { container } = draw(e);
    expect(container.querySelectorAll('[data-testid="exercise-scene"]')).toHaveLength(1);
    expect(container.textContent!.length).toBeLessThanOrEqual(3);
  });
});

describe('sounds scene', () => {
  it('level 1: shows the model, not tappable, and 3 pictures named by their word', () => {
    const e = generateExercise('sounds', 1, 'sounds-scene', 2);
    if (e.params.template !== 'sounds') throw new Error();
    const onSelect = vi.fn();
    draw(e, onSelect);
    const model = screen.getByTestId('sound-model');
    expect(model.querySelector('button')).toBeNull();
    expect(model.querySelector('svg')!.getAttribute('data-word')).toBe(e.params.target);
    expect(within(screen.getByTestId('options')).getAllByRole('button')).toHaveLength(3);
    e.params.words!.forEach((word, i) => {
      const option = screen.getByTestId(`option-w${i}`);
      expect(option.getAttribute('aria-label')).toBe(WORDS[word].text);
      expect(option.querySelector('svg')!.getAttribute('data-word')).toBe(word);
    });
    fireEvent.click(screen.getByTestId('option-w2'));
    expect(onSelect).toHaveBeenCalledWith('w2');
  });

  it('level 2: shows the picture, its first syllable and a gap, and 3 syllables in capitals', () => {
    const e = generateExercise('sounds', 2, 'sounds-scene', 2);
    if (e.params.template !== 'sounds') throw new Error();
    draw(e);
    const strip = screen.getByTestId('syllable-strip');
    expect(strip.textContent).toBe(`${e.params.first!.toUpperCase()}?`);
    expect(strip.querySelector('button')).toBeNull();
    e.params.syllables!.forEach((s, i) => {
      const option = screen.getByTestId(`option-y${i}`);
      expect(option.textContent).toBe(s.toUpperCase());
      expect(option.getAttribute('aria-label')).toBe(`Sílaba ${s}`);
    });
  });

  it('marks the chosen state like the other scenes', () => {
    const e = generateExercise('sounds', 1, 'sounds-scene', 3);
    draw(e, () => {}, (id) => ({ state: id === e.solutionOptionId ? 'selected' : 'idle' }));
    expect(screen.getByTestId(`option-${e.solutionOptionId}`).getAttribute('data-state')).toBe('selected');
  });
});

describe('word pictures', () => {
  it('there is one picture for every word of the vocabulary, drawn with tokens only', () => {
    expect([...WORD_PICTURE_IDS].sort()).toEqual([...WORD_IDS].sort());
    for (const word of WORD_IDS) {
      const { container, unmount } = render(<WordPicture word={word} />);
      const html = container.innerHTML;
      expect(html, word).not.toMatch(/#[0-9a-f]{3,8}|rgb\(/i);
      expect(container.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
      expect(container.querySelector('text')).toBeNull();
      unmount();
    }
  });
});
