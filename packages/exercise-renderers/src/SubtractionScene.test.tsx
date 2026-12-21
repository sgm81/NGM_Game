// @vitest-environment jsdom
import { generateExercise } from '@nubo/exercise-generators';
import type { Exercise } from '@nubo/shared-types';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ExerciseScene } from './ExerciseScene';
import type { SceneProps } from './scene';

afterEach(cleanup);

const idle: SceneProps['optionView'] = () => ({ state: 'idle' });
const labels: SceneProps['labels'] = {
  selected: 'Elegida',
  covered: 'tapado',
  keypad: { display: 'Número escrito', empty: 'ninguno', delete: 'Borrar', digit: (n) => `Número ${n}` },
};

function find(level: 1 | 2, mode?: 'options' | 'keypad'): Exercise {
  for (let i = 0; i < 300; i++) {
    const e = generateExercise('subtraction', level, 'sub-scene', i);
    if (!mode || e.answerMode === mode) return e;
  }
  throw new Error('no exercise');
}

const draw = (e: Exercise, onSelect: (id: string) => void = () => {}) =>
  render(<ExerciseScene exercise={e} disabled={false} optionView={idle} onSelect={onSelect} labels={labels} />);

describe('subtraction scene', () => {
  it('level 1 draws every object, strikes out the removed ones and leaves a − b untouched', () => {
    const e = find(1);
    if (e.params.template !== 'subtraction') throw new Error();
    const { container } = draw(e);
    expect(container.querySelectorAll('[data-object]')).toHaveLength(e.params.a);
    const removed = container.querySelectorAll('[data-removed]');
    expect(removed).toHaveLength(e.params.b);
    removed.forEach((r) => expect(r.getAttribute('data-removed')).toBe('crossed'));
    expect(container.querySelectorAll('[data-cross]')).toHaveLength(e.params.b);
    expect(screen.getByTestId('scene').getAttribute('data-left')).toBe(String(e.params.a - e.params.b));
    // The removed ones are exactly the indexes of the parameters.
    const gone = [...container.querySelectorAll('[data-object]')].flatMap((g, i) => (g.querySelector('[data-removed]') ? [i] : []));
    expect(gone).toEqual(e.params.removed);
  });

  it('level 2 only fades them: no cross', () => {
    const e = find(2, 'options');
    if (e.params.template !== 'subtraction') throw new Error();
    const { container } = draw(e);
    const removed = container.querySelectorAll('[data-removed]');
    expect(removed).toHaveLength(e.params.b);
    removed.forEach((r) => expect(r.getAttribute('data-removed')).toBe('faded'));
    expect(container.querySelectorAll('[data-cross]')).toHaveLength(0);
  });

  it('the stylesheet animates only without reduced motion and keeps the end state', async () => {
    const { readFileSync } = await import('node:fs');
    const css = readFileSync('src/scene.css', 'utf8');
    expect(css).toMatch(/\.nubo-removed \{ opacity: 0\.4; \}/);
    const animated = css.slice(css.indexOf('@media (prefers-reduced-motion: no-preference)'));
    expect(animated).toMatch(/\.nubo-removed \{ animation:/);
    // Outside that media query no rule animates the removed objects.
    expect(css.slice(0, css.indexOf('@media (prefers-reduced-motion: no-preference)'))).not.toMatch(/\.nubo-removed[^{]*\{[^}]*animation/);
  });

  it('answers with four option cards that only select, or with the keypad', () => {
    const onSelect = vi.fn();
    const e = find(1);
    draw(e, onSelect);
    expect(screen.getAllByRole('button')).toHaveLength(4);
    fireEvent.click(screen.getByTestId(`option-${e.solutionOptionId}`));
    expect(onSelect).toHaveBeenCalledWith(e.solutionOptionId);
    cleanup();
    draw(find(2, 'keypad'));
    expect(screen.getByTestId('key-1')).toBeTruthy();
    expect(screen.queryByTestId('options')).toBeNull();
  });
});
