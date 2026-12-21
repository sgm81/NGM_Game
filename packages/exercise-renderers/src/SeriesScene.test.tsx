// @vitest-environment jsdom
import { SERIES_KIND_NAMES, SHAPE_COLORS, generateExercise } from '@nubo/exercise-generators';
import type { Exercise } from '@nubo/shared-types';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ExerciseScene } from './ExerciseScene';
import { SHAPE_COLOR_NAMES, SHAPE_COLOR_TOKEN } from './assets/ShapeArt';
import { SERIES_KIND_LABELS } from './shape-names';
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

function find(level: 1 | 2, task: 'next' | 'missing', attribute?: 'shape' | 'color'): Exercise {
  for (let i = 0; i < 500; i++) {
    const e = generateExercise('series', level, 'series-scene', i);
    if (e.params.template === 'series' && e.params.task === task && (!attribute || e.params.attribute === attribute)) return e;
  }
  throw new Error(task);
}

describe('series scene', () => {
  it('names match the generators and every colour has a token and a name', () => {
    expect(SERIES_KIND_LABELS).toEqual(SERIES_KIND_NAMES);
    for (const color of SHAPE_COLORS) {
      expect(SHAPE_COLOR_TOKEN[color]).toBeTruthy();
      expect(SHAPE_COLOR_NAMES[color]).toBeTruthy();
    }
  });

  it('draws the whole series in one row with the gap, not tappable, and 3 options named by their figure', () => {
    const e = find(2, 'missing', 'shape');
    if (e.params.template !== 'series') throw new Error();
    const { container } = draw(e);
    const series = screen.getByTestId('series');
    expect(series.getAttribute('role')).toBe('img');
    expect(series.children).toHaveLength(e.params.sequence.length);
    expect(series.querySelector('button')).toBeNull();
    expect(screen.getAllByTestId('series-gap')).toHaveLength(1);
    expect(series.querySelector('[data-gap="true"] svg')!.getAttribute('data-series-kind')).toBe('gap');
    const gap = e.params.gap;
    const names = e.params.sequence.map((f, i) => (i === gap ? 'hueco' : SERIES_KIND_NAMES[f.kind]));
    expect(series.getAttribute('aria-label')).toBe(`Serie: ${names.join(', ')}`);
    const options = within(screen.getByTestId('options')).getAllByRole('button');
    expect(options).toHaveLength(3);
    e.params.choices.forEach((c, i) => {
      expect(screen.getByTestId(`option-s${i}`).getAttribute('aria-label')).toBe(SERIES_KIND_NAMES[c.kind]);
      expect(screen.getByTestId(`option-s${i}`).querySelector('svg')!.getAttribute('data-series-kind')).toBe(c.kind);
    });
    expect(container.querySelectorAll('[data-testid="exercise-scene"]')).toHaveLength(1);
  });

  it('a colour series names figure and colour, so colour is never the only signal', () => {
    const e = find(1, 'next', 'color');
    if (e.params.template !== 'series') throw new Error();
    draw(e);
    e.params.choices.forEach((c, i) => {
      expect(screen.getByTestId(`option-s${i}`).getAttribute('aria-label')).toBe(`${SERIES_KIND_NAMES[c.kind]} ${SHAPE_COLOR_NAMES[c.color]}`);
    });
    expect(screen.getByTestId('series').getAttribute('aria-label')).toMatch(/^Serie: .*hueco$/);
  });

  it('tapping an option selects it and sends nothing else', () => {
    const e = find(1, 'next');
    const onSelect = vi.fn();
    draw(e, onSelect);
    fireEvent.click(screen.getByTestId('option-s1'));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith('s1');
    // The series is not interactive.
    fireEvent.click(screen.getByTestId('series-gap'));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('marks the chosen, the right and the wrong option by state, and shows the right figure in the gap afterwards', () => {
    const e = find(2, 'next');
    const wrong = e.options.find((o) => o.id !== e.solutionOptionId)!.id;
    draw(e, () => {}, (id) => ({
      state: id === wrong ? 'chosen-wrong' : id === e.solutionOptionId ? 'solution' : 'idle',
      statusLabel: id === wrong ? 'no era' : id === e.solutionOptionId ? 'era esta' : undefined,
    }));
    expect(screen.getByTestId(`option-${wrong}`).getAttribute('data-state')).toBe('chosen-wrong');
    expect(screen.getByTestId(`option-${e.solutionOptionId}`).getAttribute('data-state')).toBe('solution');
    expect(screen.getByTestId('series-gap').querySelector('svg')!.getAttribute('data-series-kind')).not.toBe('gap');
  });

  it('draws with design tokens only (no hard-coded colour)', () => {
    const { container } = draw(find(2, 'missing', 'color'));
    expect(container.innerHTML).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgb\(|hsl\(/);
  });
});
