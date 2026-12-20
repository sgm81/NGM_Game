// @vitest-environment jsdom
import { COMPARISON_OBJECT_RADIUS, OBJECT_RADIUS, THEME_IDS, THEME_OBJECTS, generateExercise } from '@nubo/exercise-generators';
import type { Exercise, Skill, ThemeId } from '@nubo/shared-types';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ExerciseScene } from './ExerciseScene';
import { OBJECT_KINDS } from './assets/ObjectArt';
import { RADIUS, type SceneProps } from './scene';

const idle: SceneProps['optionView'] = () => ({ state: 'idle' });

function draw(exercise: Exercise, onSubmit: (id: string) => void = () => {}) {
  return render(<ExerciseScene exercise={exercise} disabled={false} optionView={idle} onSubmit={onSubmit} />);
}

/** First exercise of a skill with a given property, found by scanning positions. */
function find(skill: Skill, test: (e: Exercise) => boolean): Exercise {
  for (let i = 0; i < 500; i++) {
    const e = generateExercise(skill, 2, 'scene-test', i);
    if (test(e)) return e;
  }
  throw new Error('no exercise found');
}

const count = (container: HTMLElement) => container.querySelectorAll('[data-object]').length;

describe('every object of the themes has art', () => {
  it('OBJECT_KINDS covers all the generators objects', () => {
    const kinds = THEME_IDS.flatMap((t) => THEME_OBJECTS[t].map((o) => o.id)).sort();
    expect([...OBJECT_KINDS].sort()).toEqual(kinds);
  });
});

describe('object size', () => {
  it('the renderer draws objects with the radius the generators lay them out with', () => {
    expect(RADIUS.counting).toBe(OBJECT_RADIUS);
    expect(RADIUS.addition).toBe(OBJECT_RADIUS);
    expect(RADIUS.comparison).toBe(COMPARISON_OBJECT_RADIUS);
  });

  it('each object is scaled so its art (10 units to the edge) fills the radius of its circle', () => {
    for (const skill of ['counting', 'comparison', 'addition'] as const) {
      const e = generateExercise(skill, 2, 'scale', 3);
      const { container, unmount } = draw(e);
      const scale = Number(/scale\(([\d.]+)\)/.exec(container.querySelector('[data-object]')!.getAttribute('transform')!)![1]);
      expect(scale * 10).toBeCloseTo(RADIUS[skill] * 100, 3);
      unmount();
    }
  });
});

describe('the theatre of the stars', () => {
  it('Contar bailarinas: the stage with exactly 4 dancers and the prompt «¿Cuántas bailarinas hay?»', () => {
    let found: Exercise | undefined;
    for (let i = 0; i < 2000 && !found; i++) {
      const e = generateExercise('counting', 1, 'dancers', i);
      if (e.theme === 'ballet-stage' && e.objectKind === 'dancer' && e.params.template === 'counting' && e.params.count === 4) found = e;
    }
    expect(found).toBeDefined();
    const { container } = draw(found!);
    expect(found!.prompt).toBe('¿Cuántas bailarinas hay?');
    expect(container.querySelector('[data-scene="ballet-stage"]')).not.toBeNull();
    expect(container.querySelectorAll('[data-object="dancer"]')).toHaveLength(4);
  });

  it('draws every ballet object in every template, and the little dancers vary their tutu color', () => {
    for (const object of THEME_OBJECTS['ballet-stage']) {
      for (const skill of ['counting', 'comparison', 'addition'] as const) {
        const e = { ...generateExercise(skill, 2, 'ballet', 1), theme: 'ballet-stage' as const, objectKind: object.id };
        const { container, unmount } = draw(e);
        expect(container.querySelectorAll(`[data-object="${object.id}"]`).length).toBeGreaterThan(0);
        unmount();
      }
    }
    const e = { ...find('counting', (x) => x.params.template === 'counting' && x.params.count >= 6), theme: 'ballet-stage' as const, objectKind: 'dancer' };
    const { container } = draw(e);
    const tutus = new Set(
      Array.from(container.querySelectorAll('[data-object="dancer"]')).map((g) => g.innerHTML),
    );
    expect(tutus.size).toBeGreaterThanOrEqual(3);
  });
});

describe('object count matches the parameters', () => {
  for (const level of [1, 2] as const) {
    it(`counting level ${level}`, () => {
      for (let i = 0; i < 30; i++) {
        const e = generateExercise('counting', level, 'count', i);
        const { container, unmount } = draw(e);
        if (e.params.template !== 'counting') throw new Error();
        expect(count(container)).toBe(e.params.count);
        unmount();
      }
    });
    it(`addition level ${level} shows two separated groups`, () => {
      for (let i = 0; i < 30; i++) {
        const e = generateExercise('addition', level, 'add', i);
        const { container, unmount } = draw(e);
        if (e.params.template !== 'addition') throw new Error();
        expect(count(container)).toBe(e.params.a + e.params.b);
        // One svg with a divider; the groups sit in opposite halves.
        const xs = Array.from(container.querySelectorAll('[data-object]')).map((g) =>
          Number(/translate\(([\d.]+)/.exec(g.getAttribute('transform')!)![1]),
        );
        expect(xs.filter((x) => x < 100)).toHaveLength(e.params.a);
        expect(xs.filter((x) => x > 100)).toHaveLength(e.params.b);
        expect(container.querySelector('line')).not.toBeNull();
        unmount();
      }
    });
  }

  it('addition with 2 and 3 pearls shows a group of 2 and a group of 3', () => {
    const e = find('addition', (x) => x.params.template === 'addition' && x.params.a === 2 && x.params.b === 3);
    const { container } = draw({ ...e, objectKind: 'pearl', theme: 'magic-sea' });
    expect(container.querySelectorAll('[data-object="pearl"]')).toHaveLength(5);
  });

  it('comparison shows both groups as buttons with their objects', () => {
    const e = generateExercise('comparison', 2, 'cmp', 3);
    const { container } = draw(e);
    if (e.params.template !== 'comparison') throw new Error();
    expect(container.querySelectorAll('[data-testid="option-left"] [data-object]')).toHaveLength(e.params.left);
    expect(container.querySelectorAll('[data-testid="option-right"] [data-object]')).toHaveLength(e.params.right);
  });
});

describe('options', () => {
  it('counting offers the digits as buttons', () => {
    const e = generateExercise('counting', 2, 'digits', 0);
    draw(e);
    for (const option of e.options) expect(screen.getByTestId(`option-${option.id}`).textContent).toBe(option.label);
  });

  it('tapping a comparison group submits its id', () => {
    const onSubmit = vi.fn();
    draw(generateExercise('comparison', 1, 'tap', 1), onSubmit);
    fireEvent.click(screen.getByTestId('option-right'));
    expect(onSubmit).toHaveBeenCalledWith('right');
    fireEvent.click(screen.getByTestId('option-left'));
    expect(onSubmit).toHaveBeenLastCalledWith('left');
  });

  it('tapping a digit submits its id', () => {
    const onSubmit = vi.fn();
    const e = generateExercise('addition', 1, 'tap', 2);
    draw(e, onSubmit);
    fireEvent.click(screen.getByTestId(`option-${e.options[0]!.id}`));
    expect(onSubmit).toHaveBeenCalledWith(e.options[0]!.id);
  });

  it('disabled options do not submit', () => {
    const onSubmit = vi.fn();
    render(<ExerciseScene exercise={generateExercise('comparison', 1, 'x', 0)} disabled optionView={idle} onSubmit={onSubmit} />);
    fireEvent.click(screen.getByTestId('option-left'));
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe('the theme does not change the math', () => {
  const other = (t: ThemeId) => THEME_IDS.find((x) => x !== t)!;
  for (const skill of ['counting', 'comparison', 'addition'] as const) {
    it(skill, () => {
      const e = generateExercise(skill, 2, 'theme', 4);
      const alt: Exercise = { ...e, theme: other(e.theme), objectKind: THEME_OBJECTS[other(e.theme)][0]!.id };
      const a = draw(e);
      const first = {
        n: count(a.container),
        options: Array.from(a.container.querySelectorAll('button')).map((b) => b.getAttribute('data-testid')),
      };
      a.unmount();
      const b = draw(alt);
      expect(count(b.container)).toBe(first.n);
      expect(Array.from(b.container.querySelectorAll('button')).map((x) => x.getAttribute('data-testid'))).toEqual(first.options);
      expect(alt.solutionOptionId).toBe(e.solutionOptionId);
      expect(b.container.querySelector('[data-scene]')!.getAttribute('data-scene')).toBe(alt.theme);
    });
  }
});

describe('the same exercise draws the same scene', () => {
  it('is deterministic', () => {
    const e = generateExercise('comparison', 2, 'same', 7);
    const a = draw(e);
    const html = a.container.innerHTML;
    a.unmount();
    expect(draw(e).container.innerHTML).toBe(html);
  });
});
