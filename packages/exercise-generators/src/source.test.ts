import { describe, expect, it } from 'vitest';
import { combinationKey } from './generate';
import { createGeneratedExerciseSource } from './source';
import { validateExercise } from './validate';

async function run(sessionId: string, n: number, source = createGeneratedExerciseSource()) {
  const list = [];
  for (let index = 0; index < n; index++) list.push(await source.next({ sessionId, index }));
  return list;
}

describe('createGeneratedExerciseSource (D6, D7)', () => {
  it('Rotación de habilidades', async () => {
    const ten = await run('rot', 14);
    expect(ten.map((e) => e.skill)).toEqual([
      'counting', 'comparison', 'addition', 'shapes', 'series', 'letters', 'sounds',
      'counting', 'comparison', 'addition', 'shapes', 'series', 'letters', 'sounds',
    ]);
    expect(ten.every((e) => e.level === 1)).toBe(true);
  });

  it('el diagnóstico alterna solo tres habilidades (sin formas, series ni lectura)', async () => {
    const source = createGeneratedExerciseSource({ rotation: ['counting', 'comparison', 'addition'] });
    const six = await run('dx', 6, source);
    expect(six.map((e) => e.skill)).toEqual(['counting', 'comparison', 'addition', 'counting', 'comparison', 'addition']);
  });

  it('uses the configured start level of each skill', async () => {
    const source = createGeneratedExerciseSource({ startLevel: { addition: 2 } });
    const ten = await run('lvl', 10, source);
    expect(ten.map((e) => e.level)).toEqual([1, 1, 2, 1, 1, 1, 1, 1, 1, 2]);
  });

  it('Cinco ejercicios seguidos distintos sobre 300 ejercicios', async () => {
    for (const sessionId of ['w1', 'w2', 'w3']) {
      const list = await run(sessionId, 300);
      expect(list.every((e) => validateExercise(e).length === 0)).toBe(true);
      const keys = list.map(combinationKey);
      for (let i = 0; i < keys.length; i++) {
        for (let j = Math.max(0, i - 4); j < i; j++) {
          expect(keys[i], `${sessionId}: ${i} repeats ${j}`).not.toBe(keys[j]);
        }
      }
    }
  });

  it('gives the same exercise after a reload (fresh source, no history)', async () => {
    const before = await run('reload', 40);
    const fresh = createGeneratedExerciseSource();
    // A reload asks directly for a later index with an empty cache.
    expect(await fresh.next({ sessionId: 'reload', index: 39 })).toEqual(before[39]);
    expect(await fresh.next({ sessionId: 'reload', index: 12 })).toEqual(before[12]);
  });

  it('different sessions differ', async () => {
    const a = await run('sA', 3);
    const b = await run('sB', 3);
    expect(a.map((e) => e.seed)).not.toEqual(b.map((e) => e.seed));
  });

  it('never fails to generate over many sessions', async () => {
    for (let s = 0; s < 40; s++) {
      const list = await run(`stress-${s}`, 60, createGeneratedExerciseSource({ startLevel: { counting: 2, comparison: 2, addition: 2, shapes: 2, series: 2, letters: 2, sounds: 2 } }));
      expect(list).toHaveLength(60);
    }
  });
});

describe('adaptive options (D5)', () => {
  it('uses the level given by selectLevel', async () => {
    const source = createGeneratedExerciseSource({ selectLevel: (skill) => (skill === 'counting' ? 2 : 1) });
    const ten = await run('sel', 14, source);
    expect(ten.map((e) => `${e.skill}-${e.level}`)).toEqual([
      'counting-2', 'comparison-1', 'addition-1', 'shapes-1', 'series-1', 'letters-1', 'sounds-1',
      'counting-2', 'comparison-1', 'addition-1', 'shapes-1', 'series-1', 'letters-1', 'sounds-1',
    ]);
  });

  it('selectObjective may name another skill (recovering a prerequisite)', async () => {
    const source = createGeneratedExerciseSource({
      selectObjective: (turn) => (turn === 'addition' ? { skill: 'counting', level: 1 } : { skill: turn, level: 1 }),
    });
    const three = await run('rec', 3, source);
    expect(three.map((e) => e.skill)).toEqual(['counting', 'comparison', 'counting']);
  });

  it('avoids the combinations returned by recentComboKeys', async () => {
    const free = (await run('rk', 1))[0]!;
    const source = createGeneratedExerciseSource({ recentComboKeys: () => [combinationKey(free)] });
    const [again] = await run('rk', 1, source);
    expect(combinationKey(again!)).not.toBe(combinationKey(free));
  });

  it('is deterministic for the same session, index and options', async () => {
    const make = () => createGeneratedExerciseSource({ selectLevel: () => 2, recentComboKeys: () => ['counting:2:5'] });
    expect(await run('det', 8, make())).toEqual(await run('det', 8, make()));
  });

  it('without options keeps the previous behaviour', async () => {
    expect(await run('same', 10)).toEqual(await run('same', 10, createGeneratedExerciseSource({})));
  });
});
