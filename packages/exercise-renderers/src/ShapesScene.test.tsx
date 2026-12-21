// @vitest-environment jsdom
import { SHAPE_COLORS, SHAPE_KINDS, SHAPE_NAMES, generateExercise } from '@nubo/exercise-generators';
import type { Exercise } from '@nubo/shared-types';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ExerciseScene } from './ExerciseScene';
import { SHAPE_COLOR_NAMES, SHAPE_COLOR_TOKEN } from './assets/ShapeArt';
import { SHAPE_KIND_NAMES } from './shape-names';
import type { SceneProps } from './scene';

const idle: SceneProps['optionView'] = () => ({ state: 'idle' });
const labels: SceneProps['labels'] = {
  selected: 'Elegida',
  covered: 'tapado',
  keypad: { display: 'Número escrito', empty: 'ninguno', delete: 'Borrar', digit: (n) => `Número ${n}` },
};

function draw(exercise: Exercise, onSelect: (id: string) => void = () => {}, optionView = idle) {
  return render(<ExerciseScene exercise={exercise} disabled={false} optionView={optionView} onSelect={onSelect} labels={labels} />);
}

function find(level: 1 | 2, task: 'name' | 'match' | 'odd'): Exercise {
  for (let i = 0; i < 500; i++) {
    const e = generateExercise('shapes', level, 'shapes-scene', i);
    if (e.params.template === 'shapes' && e.params.task === task) return e;
  }
  throw new Error(task);
}

describe('shapes scene', () => {
  it('names match the generators and every colour has a token and a name', () => {
    expect(SHAPE_KIND_NAMES).toEqual(SHAPE_NAMES);
    for (const color of SHAPE_COLORS) {
      expect(SHAPE_COLOR_TOKEN[color]).toBeTruthy();
      expect(SHAPE_COLOR_NAMES[color]).toBeTruthy();
    }
  });

  it('draws one flag per option, each one a button named by shape and colour', () => {
    const e = find(1, 'name');
    if (e.params.template !== 'shapes') throw new Error();
    const { container } = draw(e);
    const options = screen.getByTestId('options');
    expect(within(options).getAllByRole('button')).toHaveLength(e.params.shapes.length);
    e.params.shapes.forEach((shape, i) => {
      const button = screen.getByTestId(`option-f${i}`);
      expect(button.getAttribute('aria-label')).toBe(`${SHAPE_NAMES[shape.kind]} ${SHAPE_COLOR_NAMES[shape.color]}`);
      const svg = button.querySelector('svg')!;
      expect(svg.getAttribute('data-shape')).toBe(shape.kind);
      expect(svg.getAttribute('data-shape-turn')).toBe(String(shape.rotation));
    });
    expect(container.querySelector('[data-testid="shape-model"]')).toBeNull();
  });

  it('draws only the shapes of the parameters, with their turn', () => {
    const e = find(2, 'odd');
    if (e.params.template !== 'shapes') throw new Error();
    const { container } = draw(e);
    const drawn = [...container.querySelectorAll('svg[data-shape]')].map((s) => s.getAttribute('data-shape'));
    expect(drawn).toEqual(e.params.shapes.map((s) => s.kind));
    expect(SHAPE_KINDS).toEqual(expect.arrayContaining(drawn as never[]));
    const group = container.querySelector('svg[data-shape] g[transform*="rotate"]');
    expect(group).toBeTruthy();
  });

  it('shows a model that is not a button when matching', () => {
    const e = find(2, 'match');
    if (e.params.template !== 'shapes') throw new Error();
    draw(e);
    const model = screen.getByTestId('shape-model');
    expect(model.getAttribute('aria-label')).toBe(`Modelo: ${SHAPE_NAMES[e.params.model!.kind]} ${SHAPE_COLOR_NAMES[e.params.model!.color]}`);
    expect(model.querySelector('button')).toBeNull();
    expect(model.closest('button')).toBeNull();
    expect(within(screen.getByTestId('options')).getAllByRole('button')).toHaveLength(4);
  });

  it('tapping a shape selects it and sends nothing else', () => {
    const e = find(2, 'odd');
    const onSelect = vi.fn();
    draw(e, onSelect);
    fireEvent.click(screen.getByTestId('option-f2'));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith('f2');
  });

  it('marks the chosen shape, the right one and the wrong one by state, not by colour alone', () => {
    const e = find(1, 'name');
    const wrong = e.options.find((o) => o.id !== e.solutionOptionId)!.id;
    draw(e, () => {}, (id) => ({
      state: id === wrong ? 'chosen-wrong' : id === e.solutionOptionId ? 'solution' : 'idle',
      statusLabel: id === wrong ? 'no era' : id === e.solutionOptionId ? 'era esta' : undefined,
    }));
    expect(screen.getByTestId(`option-${wrong}`).getAttribute('data-state')).toBe('chosen-wrong');
    expect(screen.getByTestId(`option-${e.solutionOptionId}`).getAttribute('data-state')).toBe('solution');
  });

  it('every shape draws with design tokens only (no hard-coded colour)', () => {
    const e = find(2, 'match');
    const { container } = draw(e);
    expect(container.innerHTML).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgb\(|hsl\(/);
  });
});
