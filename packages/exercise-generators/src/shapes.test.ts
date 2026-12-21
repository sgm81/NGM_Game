import type { Exercise, ShapeKind, ShapeSpec } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import { generateExercise } from './generate';
import { MIN_RECT_ASPECT, MIN_TURN_DIFFERENCE, SHAPE_KINDS, SHAPE_NAMES, turnDifference } from './shapes';
import { isSquareRectanglePair, sizeBetraysOdd } from './templates/shapes';
import { variants } from './test-helpers';
import { validateExercise } from './validate';

type ShapesParams = Extract<Exercise['params'], { template: 'shapes' }>;
const shapesOf = (e: Exercise): ShapesParams => {
  if (e.params.template !== 'shapes') throw new Error('template');
  return e.params;
};

/** 100 variants of one level and task (found by scanning positions). */
function byTask(level: 1 | 2, task: ShapesParams['task'], n = 100): Exercise[] {
  const found: Exercise[] = [];
  for (let i = 0; found.length < n && i < 5000; i++) {
    const e = generateExercise('shapes', level, `shapes-${level}-${task}`, i);
    if (shapesOf(e).task === task) found.push(e);
  }
  expect(found).toHaveLength(n);
  return found;
}

describe('shapes: 100 variantes por nivel y tarea (D3)', () => {
  const groups: Array<[1 | 2, ShapesParams['task']]> = [[1, 'name'], [2, 'match'], [2, 'odd']];
  for (const [level, task] of groups) {
    it(`Cien variantes válidas: nivel ${level}, ${task}`, () => {
      for (const e of byTask(level, task)) {
        expect(validateExercise(e), e.id).toEqual([]);
        expect(e.skill).toBe('shapes');
        expect(e.template).toBe('shapes');
        expect(e.answerMode).toBe('options');
        expect(e.exposure).toEqual({ mode: 'visible' });
        expect(e.options.filter((o) => o.id === e.solutionOptionId)).toHaveLength(1);
        expect(new Set(e.options.map((o) => o.id)).size).toBe(e.options.length);
        expect(e.options.every((o) => o.kind === 'shape')).toBe(true);
      }
    });
  }

  it('el nivel 1 solo pide reconocer (3 o 4 formas distintas, derechas), con todas las formas como objetivo', () => {
    const targets = new Set<ShapeKind>();
    const counts = new Set<number>();
    for (const e of variants('shapes', 1, 200)) {
      const p = shapesOf(e);
      expect(p.task).toBe('name');
      counts.add(p.shapes.length);
      expect(new Set(p.shapes.map((s) => s.kind)).size).toBe(p.shapes.length);
      expect(p.shapes.every((s) => s.rotation === 0)).toBe(true);
      expect(p.shapes.find((s) => s.kind === p.target)).toBeTruthy();
      expect(e.options.find((o) => o.id === e.solutionOptionId)!.label).toBe(SHAPE_NAMES[p.target!]);
      expect(e.prompt).toBe(`¿Dónde está el ${SHAPE_NAMES[p.target!]}? Toca la figura.`);
      targets.add(p.target!);
    }
    expect([...counts].sort()).toEqual([3, 4]);
    expect(targets.size).toBe(4);
  });

  it('el nivel 2 reparte modelo y forma distinta a partes parecidas', () => {
    const tasks = variants('shapes', 2, 200).map((e) => shapesOf(e).task);
    const match = tasks.filter((t) => t === 'match').length;
    expect(match).toBeGreaterThan(60);
    expect(match).toBeLessThan(140);
  });

  it('la solución cae en varias posiciones (no hay una posición favorita)', () => {
    for (const level of [1, 2] as const) {
      const positions = new Set(variants('shapes', level, 200).map((e) => e.solutionOptionId));
      expect(positions.size).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('shapes: sin ambigüedades ni pistas ajenas a la forma (D2)', () => {
  const all = [...variants('shapes', 1, 300), ...variants('shapes', 2, 600)];

  it('Rectángulo claramente alargado: nunca un casi cuadrado', () => {
    let rectangles = 0;
    for (const e of all) {
      const p = shapesOf(e);
      for (const s of [...p.shapes, ...(p.model ? [p.model] : [])]) {
        if (s.kind === 'rectangle') {
          rectangles++;
          expect(s.aspect).toBeGreaterThanOrEqual(MIN_RECT_ASPECT);
        } else expect(s.aspect).toBeUndefined();
      }
    }
    expect(rectangles).toBeGreaterThan(100);
  });

  it('en «forma distinta» nunca se mezcla cuadrado con rectángulo y el tamaño no delata', () => {
    const odds = all.filter((e) => shapesOf(e).task === 'odd');
    expect(odds.length).toBeGreaterThan(100);
    for (const e of odds) {
      const p = shapesOf(e);
      const kinds = p.shapes.map((s) => s.kind);
      const solution = Number(e.solutionOptionId.slice(1));
      const other = kinds.find((k) => k !== kinds[solution])!;
      expect(isSquareRectanglePair(kinds[solution]!, other)).toBe(false);
      expect(kinds.filter((k) => k === kinds[solution])).toHaveLength(1);
      expect(kinds.filter((k) => k === other)).toHaveLength(3);
      expect(sizeBetraysOdd(p.shapes.map((s) => s.size), solution)).toBe(false);
      expect(new Set(p.shapes.map((s) => s.color)).size).toBe(4);
    }
  });

  it('con modelo, la correcta cambia color, tamaño y giro, y hay trampas de color y de tamaño', () => {
    const matches = all.filter((e) => shapesOf(e).task === 'match');
    expect(matches.length).toBeGreaterThan(100);
    for (const e of matches) {
      const p = shapesOf(e);
      const model = p.model!;
      const right = p.shapes[Number(e.solutionOptionId.slice(1))]!;
      expect(right.kind).toBe(model.kind);
      expect(right.color).not.toBe(model.color);
      expect(right.size).not.toBe(model.size);
      if (right.kind !== 'circle') {
        expect(turnDifference(right.kind, right.rotation, model.rotation)).toBeGreaterThanOrEqual(MIN_TURN_DIFFERENCE);
      }
      expect(new Set(p.shapes.map((s) => s.kind)).size).toBe(4);
      expect(p.shapes.filter((s) => s.color === model.color)).toHaveLength(1);
      expect(p.shapes.some((s) => s !== right && s.size === model.size)).toBe(true);
    }
  });

  it('el nivel 2 gira las figuras (un cuadrado girado sigue siendo un cuadrado)', () => {
    const turned = all
      .filter((e) => e.level === 2)
      .flatMap((e) => shapesOf(e).shapes)
      .filter((s) => s.kind === 'square' && turnDifference('square', s.rotation, 0) >= 20);
    expect(turned.length).toBeGreaterThan(30);
  });

  it('el color y el tamaño varían con libertad', () => {
    const colors = new Set(all.flatMap((e) => shapesOf(e).shapes.map((s) => s.color)));
    const sizes = new Set(all.flatMap((e) => shapesOf(e).shapes.map((s) => s.size)));
    expect(colors.size).toBe(6);
    expect(sizes.size).toBe(3);
  });
});

describe('shapes: reproducibilidad', () => {
  it('la misma semilla da el mismo ejercicio y la versión de plantilla viaja con él', () => {
    for (const level of [1, 2] as const) {
      const a = generateExercise('shapes', level, 'repro', 7);
      expect(generateExercise('shapes', level, 'repro', 7)).toEqual(a);
      expect(a.version).toBe(1);
      expect(JSON.parse(JSON.stringify(a))).toEqual(a);
    }
  });
});

describe('shapes: el validador rechaza lo ambiguo', () => {
  const base = (level: 1 | 2, task: ShapesParams['task']) => structuredClone(byTask(level, task, 1)[0]!);

  it('un rectángulo casi cuadrado', () => {
    const e = base(1, 'name');
    const p = shapesOf(e);
    p.shapes[0] = { kind: 'rectangle', color: p.shapes[0]!.color, size: 'medium', rotation: 0, aspect: 1.2 };
    e.options[0] = { ...e.options[0]!, label: SHAPE_NAMES.rectangle };
    expect(validateExercise(e).join()).toContain('rectangle proportion');
  });

  it('dos formas de la misma clase en el nivel 1', () => {
    const e = base(1, 'name');
    const p = shapesOf(e);
    const first: ShapeSpec = p.shapes[0]!;
    const copy: ShapeSpec = { ...p.shapes[1]!, kind: first.kind };
    if (first.aspect !== undefined) copy.aspect = first.aspect;
    else delete copy.aspect;
    p.shapes[1] = copy;
    e.options[1] = { ...e.options[1]!, label: SHAPE_NAMES[first.kind] };
    expect(validateExercise(e).length).toBeGreaterThan(0);
  });

  it('cuadrado con rectángulo en «forma distinta»', () => {
    const e = base(2, 'odd');
    const p = shapesOf(e);
    const solution = Number(e.solutionOptionId.slice(1));
    p.shapes = p.shapes.map((s, i): ShapeSpec => {
      const spec: ShapeSpec = { kind: i === solution ? 'rectangle' : 'square', color: s.color, size: s.size, rotation: s.rotation };
      if (spec.kind === 'rectangle') spec.aspect = 2;
      return spec;
    });
    p.shapes.forEach((s, i) => {
      e.options[i] = { ...e.options[i]!, label: SHAPE_NAMES[s.kind] };
    });
    expect(validateExercise(e).join()).toContain('square with rectangle');
  });

  it('un nivel 1 con una figura girada y una solución que no coincide', () => {
    const e = base(1, 'name');
    shapesOf(e).shapes[0]!.rotation = 40;
    expect(validateExercise(e).join()).toContain('upright');
    const f = base(1, 'name');
    f.solutionOptionId = f.options.find((o) => o.id !== f.solutionOptionId)!.id;
    expect(validateExercise(f).join()).toContain('solution does not match');
  });

  it('la correcta con el color del modelo', () => {
    const e = base(2, 'match');
    const p = shapesOf(e);
    p.shapes[Number(e.solutionOptionId.slice(1))]!.color = p.model!.color;
    expect(validateExercise(e).length).toBeGreaterThan(0);
  });

  it('el teclado no se admite en formas', () => {
    const e = base(2, 'odd');
    e.answerMode = 'keypad';
    expect(validateExercise(e).join()).toContain('keypad');
  });

  it('todas las formas tienen nombre', () => {
    for (const kind of SHAPE_KINDS) expect(SHAPE_NAMES[kind].length).toBeGreaterThan(3);
  });
});
