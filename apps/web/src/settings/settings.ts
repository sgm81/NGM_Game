import { LOCAL_LEARNER_ID } from '@nubo/exercise-engine';
import { ALL_WEEKDAYS, DEFAULT_WORLD_ACCESS, type Weekday, type WorldAccessConfig } from '@nubo/world-engine';

/** Visit lengths the adult can choose, in minutes (the day's limit is twice the visit). The default is the current 5. */
export const VISIT_MINUTES = [3, 5, 8] as const;
export type VisitMinutes = (typeof VISIT_MINUTES)[number];

/** The child's functions the adult can close (RF11). */
export type FeatureId = 'wardrobe' | 'diplomas' | 'forYou';

/**
 * What the family decides for the child of this device (RF11). Stored per learner (`learnerId` is the key),
 * though today there is a single one.
 */
export interface FamilySettings {
  learnerId: string;
  world: { enabled: boolean; days: Weekday[]; visitMinutes: VisitMinutes };
  features: Record<FeatureId, boolean>;
  sound: {
    /** Starting value of the child's sound switch while the child has not touched it. */
    defaultOn: boolean;
    /** The voice reads prompts, corrections and «Para ti» by itself. */
    autoVoice: boolean;
  };
  /** «Avisos de resultados»: with no server, a weekly summary in the panel. */
  results: { weeklySummary: boolean };
}

export const DEFAULT_SETTINGS: FamilySettings = {
  learnerId: LOCAL_LEARNER_ID,
  world: { enabled: true, days: [...ALL_WEEKDAYS], visitMinutes: 5 },
  features: { wardrobe: true, diplomas: true, forYou: true },
  sound: { defaultOn: true, autoVoice: true },
  results: { weeklySummary: false },
};

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const bool = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback);

/**
 * Anything that was stored (an old backup, a half-written record, a hand-edited file) becomes valid settings:
 * a missing or ill-typed field takes its default, so reading never fails.
 */
export function normalizeSettings(raw: unknown, learnerId: string = LOCAL_LEARNER_ID): FamilySettings {
  const d = DEFAULT_SETTINGS;
  const r = isObject(raw) ? raw : {};
  const world = isObject(r.world) ? r.world : {};
  const features = isObject(r.features) ? r.features : {};
  const sound = isObject(r.sound) ? r.sound : {};
  const results = isObject(r.results) ? r.results : {};
  const days = Array.isArray(world.days)
    ? ALL_WEEKDAYS.filter((day) => (world.days as unknown[]).includes(day))
    : [...d.world.days];
  const minutes = VISIT_MINUTES.find((m) => m === world.visitMinutes) ?? d.world.visitMinutes;
  return {
    learnerId: typeof r.learnerId === 'string' && r.learnerId ? r.learnerId : learnerId,
    world: { enabled: bool(world.enabled, d.world.enabled), days, visitMinutes: minutes },
    features: {
      wardrobe: bool(features.wardrobe, d.features.wardrobe),
      diplomas: bool(features.diplomas, d.features.diplomas),
      forYou: bool(features.forYou, d.features.forYou),
    },
    sound: { defaultOn: bool(sound.defaultOn, d.sound.defaultOn), autoVoice: bool(sound.autoVoice, d.sound.autoVoice) },
    results: { weeklySummary: bool(results.weeklySummary, d.results.weeklySummary) },
  };
}

/** The rule the circus corner opens by, from the settings. With the defaults it is exactly `DEFAULT_WORLD_ACCESS`. */
export function worldConfigOf(settings: FamilySettings): WorldAccessConfig {
  const { days, visitMinutes } = settings.world;
  const isDefault = visitMinutes === 5;
  return {
    ...DEFAULT_WORLD_ACCESS,
    days,
    ...(isDefault ? {} : { visitMs: visitMinutes * 60_000 }),
  };
}
