import { EFFECT_SPECS } from './assets/effect-specs';
import type { Effects } from './ports';

/** The parts of the Web Audio API that the effects use, so tests can inject a fake. */
export interface ParamLike {
  value: number;
  setValueAtTime(value: number, at: number): unknown;
  linearRampToValueAtTime(value: number, at: number): unknown;
  exponentialRampToValueAtTime(value: number, at: number): unknown;
}
export interface AudioNodeLike {
  connect(destination: unknown): unknown;
  disconnect(): void;
}
export interface OscillatorLike extends AudioNodeLike {
  type: string;
  frequency: ParamLike;
  start(at: number): void;
  stop(at: number): void;
}
export interface GainLike extends AudioNodeLike {
  gain: ParamLike;
}
export interface AudioContextLike {
  readonly currentTime: number;
  readonly destination: unknown;
  readonly state: string;
  createOscillator(): OscillatorLike;
  createGain(): GainLike;
  resume(): Promise<void>;
}

/** Effects synthesized with oscillators and envelopes. Silent when Web Audio is not available. */
export function createWebAudioEffects(createContext: () => AudioContextLike | null): Effects {
  let context: AudioContextLike | null | undefined;
  let active: OscillatorLike[] = [];

  const get = (): AudioContextLike | null => {
    if (context === undefined) {
      try {
        context = createContext();
      } catch {
        context = null;
      }
    }
    return context;
  };
  const resume = (ctx: AudioContextLike) => {
    if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
  };

  return {
    unlock() {
      const ctx = get();
      if (!ctx) return;
      resume(ctx);
      // A silent blip inside the gesture opens the output on Safari.
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.01);
    },
    play(name) {
      const ctx = get();
      if (!ctx) return;
      resume(ctx);
      const spec = EFFECT_SPECS[name];
      const base = ctx.currentTime + 0.02;
      for (const note of spec.notes) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = base + note.at;
        const end = start + note.length;
        osc.type = spec.wave;
        osc.frequency.setValueAtTime(note.hz, start);
        // Soft attack and a long fade: no clicks, nothing sharp.
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(spec.peak, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, end);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(end + 0.02);
        active.push(osc);
        if (active.length > 32) active = active.slice(-16);
      }
    },
    stop() {
      for (const osc of active) {
        try {
          osc.stop(0);
          osc.disconnect();
        } catch {
          /* already stopped */
        }
      }
      active = [];
    },
  };
}
