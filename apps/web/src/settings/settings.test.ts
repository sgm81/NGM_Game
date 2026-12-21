import { DEFAULT_WORLD_ACCESS } from '@nubo/world-engine';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, normalizeSettings, worldConfigOf } from './settings';

describe('family settings (RF11)', () => {
  it('the defaults change nothing: everything on, every day, 5 minutes, sound and voice on, no summary', () => {
    expect(DEFAULT_SETTINGS).toMatchObject({
      world: { enabled: true, days: [0, 1, 2, 3, 4, 5, 6], visitMinutes: 5 },
      features: { wardrobe: true, diplomas: true, forYou: true },
      sound: { defaultOn: true, autoVoice: true },
      results: { weeklySummary: false },
    });
    expect(worldConfigOf(DEFAULT_SETTINGS)).toEqual(DEFAULT_WORLD_ACCESS);
  });

  it.each([undefined, null, 'x', 7, [], {}])('reads %j as the defaults', (raw) => {
    expect(normalizeSettings(raw)).toEqual(DEFAULT_SETTINGS);
  });

  it('keeps what is valid and defaults what is not', () => {
    const settings = normalizeSettings({
      learnerId: 'kid',
      world: { enabled: false, days: [4, 1, 1, 9, 'x', -1], visitMinutes: 7 },
      features: { wardrobe: false, diplomas: 'no' },
      sound: { defaultOn: false },
      results: { weeklySummary: true },
    });
    expect(settings.learnerId).toBe('kid');
    expect(settings.world).toEqual({ enabled: false, days: [1, 4], visitMinutes: 5 });
    expect(settings.features).toEqual({ wardrobe: false, diplomas: true, forYou: true });
    expect(settings.sound).toEqual({ defaultOn: false, autoVoice: true });
    expect(settings.results.weeklySummary).toBe(true);
  });

  it('turns the world settings into the rule: days and visit length', () => {
    const base = normalizeSettings({ world: { days: [0, 1], visitMinutes: 3 } });
    expect(worldConfigOf(base)).toEqual({ requireActivity: true, days: [0, 1], visitMs: 180_000 });
    expect(worldConfigOf(normalizeSettings({ world: { visitMinutes: 8 } })).visitMs).toBe(480_000);
    expect(worldConfigOf(normalizeSettings({ world: { days: [] } })).days).toEqual([]);
  });
});
