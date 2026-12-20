import { describe, expect, it, vi } from 'vitest';
import { EFFECT_SPECS } from './assets/effect-specs';
import type { AudioContextLike, GainLike, OscillatorLike } from './web-effects';
import { createWebAudioEffects } from './web-effects';

function fakeContext(state = 'running') {
  const oscillators: Array<OscillatorLike & { hz: number[]; started: number[]; stopped: number[] }> = [];
  const gains: Array<GainLike & { peaks: number[] }> = [];
  const param = (peaks?: number[]) => ({
    value: 0,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn((v: number) => void peaks?.push(v)),
    exponentialRampToValueAtTime: vi.fn(),
  });
  const ctx: AudioContextLike = {
    currentTime: 0,
    destination: {},
    state,
    resume: vi.fn(async () => undefined),
    createOscillator: () => {
      const hz: number[] = [];
      const frequency = param();
      frequency.setValueAtTime = vi.fn((v: number) => void hz.push(v));
      const osc = {
        type: '',
        frequency,
        hz,
        started: [] as number[],
        stopped: [] as number[],
        connect: vi.fn(),
        disconnect: vi.fn(),
        start(at: number) {
          osc.started.push(at);
        },
        stop(at: number) {
          osc.stopped.push(at);
        },
      };
      oscillators.push(osc);
      return osc;
    },
    createGain: () => {
      const peaks: number[] = [];
      const gain = { gain: param(peaks), peaks, connect: vi.fn(), disconnect: vi.fn() };
      gains.push(gain);
      return gain;
    },
  };
  return { ctx, oscillators, gains };
}

const peak = (gains: Array<{ peaks: number[] }>) => Math.max(...gains.flatMap((g) => g.peaks));

describe('createWebAudioEffects', () => {
  it('each effect schedules one oscillator per note', () => {
    for (const name of ['correct', 'incorrect', 'done'] as const) {
      const { ctx, oscillators } = fakeContext();
      createWebAudioEffects(() => ctx).play(name);
      expect(oscillators).toHaveLength(EFFECT_SPECS[name].notes.length);
      expect(oscillators.every((o) => o.started.length === 1 && o.stopped.length === 1)).toBe(true);
      expect(oscillators.map((o) => o.hz[0])).toEqual(EFFECT_SPECS[name].notes.map((n) => n.hz));
    }
  });

  it('the error effect is quieter than the success, gentler (sine) and falls', () => {
    const ok = fakeContext();
    createWebAudioEffects(() => ok.ctx).play('correct');
    const bad = fakeContext();
    createWebAudioEffects(() => bad.ctx).play('incorrect');
    expect(peak(bad.gains)).toBeLessThan(peak(ok.gains));
    expect(bad.oscillators.every((o) => o.type === 'sine')).toBe(true);
    expect(bad.oscillators[1]!.hz[0]!).toBeLessThan(bad.oscillators[0]!.hz[0]!);
    expect(EFFECT_SPECS.incorrect.peak).toBeLessThanOrEqual(0.15);
  });

  it('effects last about 0.4 s, 0.35 s and 1 s', () => {
    const end = (name: keyof typeof EFFECT_SPECS) => Math.max(...EFFECT_SPECS[name].notes.map((n) => n.at + n.length));
    expect(end('correct')).toBeGreaterThan(0.3);
    expect(end('correct')).toBeLessThan(0.5);
    expect(end('incorrect')).toBeLessThan(0.4);
    expect(end('done')).toBeGreaterThan(0.8);
    expect(end('done')).toBeLessThan(1.2);
  });

  it('creates the context lazily and resumes a suspended one', () => {
    const { ctx } = fakeContext('suspended');
    const create = vi.fn(() => ctx);
    const effects = createWebAudioEffects(create);
    expect(create).not.toHaveBeenCalled();
    effects.unlock();
    effects.play('correct');
    expect(create).toHaveBeenCalledTimes(1);
    expect(ctx.resume).toHaveBeenCalled();
  });

  it('is silent when Web Audio is missing or throws', () => {
    expect(() => createWebAudioEffects(() => null).play('correct')).not.toThrow();
    const throwing = createWebAudioEffects(() => {
      throw new Error('no audio');
    });
    expect(() => throwing.play('done')).not.toThrow();
    expect(() => throwing.unlock()).not.toThrow();
    expect(() => throwing.stop()).not.toThrow();
  });

  it('stop silences the notes that are scheduled', () => {
    const { ctx, oscillators } = fakeContext();
    const effects = createWebAudioEffects(() => ctx);
    effects.play('done');
    effects.stop();
    expect(oscillators.every((o) => o.stopped.at(-1) === 0)).toBe(true);
  });
});
