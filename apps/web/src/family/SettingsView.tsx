import { cn } from '@nubo/ui';
import type { Weekday } from '@nubo/world-engine';
import type { ReactNode } from 'react';
import { clearSoundPreference } from '../audio/sound-preference';
import { useSettings } from '../settings/SettingsProvider';
import { VISIT_MINUTES, type FeatureId, type VisitMinutes } from '../settings/settings';
import { settingsText as t } from './settings-strings';

/** A switch as a checkbox with its state in words, so it never depends on color (RF07). */
function Toggle({ id, label, help, checked, disabled, onChange }: { id: string; label: string; help?: string; checked: boolean; disabled?: boolean; onChange: (on: boolean) => void }) {
  return (
    <div className="grid gap-1">
      <label
        htmlFor={id}
        className={cn(
          'flex min-h-11 cursor-pointer items-center gap-3 rounded-control border-2 px-3 font-semibold',
          checked ? 'border-ink bg-snow' : 'border-dashed border-ink-soft bg-parchment',
          disabled && 'cursor-not-allowed opacity-60',
        )}
      >
        <input
          id={id}
          data-testid={id}
          type="checkbox"
          role="switch"
          className="size-6 shrink-0 cursor-pointer accent-ink"
          checked={checked}
          disabled={disabled}
          aria-describedby={help ? `${id}-help` : undefined}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="flex-1">{label}</span>
        <span aria-hidden="true" data-testid={`${id}-state`}>
          {checked ? `✓ ${t.on}` : `○ ${t.off}`}
        </span>
      </label>
      {help && (
        <span id={`${id}-help`} className="text-base text-ink-soft">
          {help}
        </span>
      )}
    </div>
  );
}

function Group({ title, intro, children, testId }: { title: string; intro?: string; children: ReactNode; testId: string }) {
  return (
    <fieldset className="m-0 grid content-start gap-3 rounded-control border-2 border-ink-soft/40 p-4" data-testid={testId}>
      <legend className="px-2 text-prompt font-semibold">{title}</legend>
      {intro && <p className="m-0 text-base text-ink-soft">{intro}</p>}
      {children}
    </fieldset>
  );
}

const FEATURES: Array<{ id: FeatureId; label: string; help: string }> = [
  { id: 'wardrobe', label: t.wardrobe, help: t.wardrobeHelp },
  { id: 'diplomas', label: t.diplomas, help: t.diplomasHelp },
  { id: 'forYou', label: t.forYou, help: t.forYouHelp },
];

/** «Ajustes» (RF11): what the family opens or closes for the child. Every change is saved and applied at once. */
export function SettingsView({ soundStorage }: { soundStorage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> }) {
  const { settings, ready, saveFailed, update } = useSettings();
  if (!ready) return null;
  const { world, features, sound, results } = settings;

  const toggleDay = (day: Weekday, on: boolean) =>
    update((s) => ({ ...s, world: { ...s.world, days: on ? [...s.world.days, day] : s.world.days.filter((d) => d !== day) } }));

  return (
    <div className="grid gap-4" data-testid="settings">
      <p className="m-0 text-body text-ink-soft">{t.intro}</p>
      {saveFailed && (
        <p role="alert" data-testid="settings-save-failed" className="m-0 text-body font-semibold">
          <span aria-hidden="true">⚠ </span>
          {t.saveFailed}
        </p>
      )}
      <div className="grid gap-4 lg:grid-cols-2">
        <Group title={t.worldTitle} testId="settings-world">
          <Toggle id="setting-world-enabled" label={t.worldEnabled} help={t.worldEnabledHelp} checked={world.enabled} onChange={(on) => update((s) => ({ ...s, world: { ...s.world, enabled: on } }))} />
          <fieldset className="m-0 grid gap-2 border-0 p-0" disabled={!world.enabled} data-testid="settings-days">
            <legend className="p-0 font-semibold">{t.worldDays}</legend>
            <div className="flex flex-wrap gap-2">
              {t.weekdays.map((name, i) => {
                const day = i as Weekday;
                const on = world.days.includes(day);
                return (
                  <label
                    key={name}
                    className={cn(
                      'flex min-h-11 min-w-11 cursor-pointer items-center gap-2 rounded-control border-2 px-3 font-semibold',
                      on ? 'border-ink bg-ink text-snow' : 'border-dashed border-ink-soft bg-parchment',
                      !world.enabled && 'cursor-not-allowed opacity-60',
                    )}
                  >
                    <input
                      type="checkbox"
                      className="size-5 accent-ink"
                      data-testid={`setting-day-${i}`}
                      checked={on}
                      aria-label={name}
                      onChange={(e) => toggleDay(day, e.target.checked)}
                    />
                    <span aria-hidden="true">{t.weekdays[i]!.slice(0, 3)}</span>
                  </label>
                );
              })}
            </div>
            <span className="text-base text-ink-soft">{t.worldDaysHelp}</span>
          </fieldset>
          <fieldset className="m-0 grid gap-2 border-0 p-0" disabled={!world.enabled} data-testid="settings-visit">
            <legend className="p-0 font-semibold">{t.worldVisit}</legend>
            <div className="flex flex-wrap gap-2">
              {VISIT_MINUTES.map((minutes) => (
                <label
                  key={minutes}
                  className={cn(
                    'flex min-h-11 min-w-11 cursor-pointer items-center gap-2 rounded-control border-2 px-3 font-semibold',
                    world.visitMinutes === minutes ? 'border-ink bg-ink text-snow' : 'border-dashed border-ink-soft bg-parchment',
                    !world.enabled && 'cursor-not-allowed opacity-60',
                  )}
                >
                  <input
                    type="radio"
                    name="setting-visit"
                    className="size-5 accent-ink"
                    data-testid={`setting-visit-${minutes}`}
                    checked={world.visitMinutes === minutes}
                    onChange={() => update((s) => ({ ...s, world: { ...s.world, visitMinutes: minutes as VisitMinutes } }))}
                  />
                  {t.visitOption(minutes)}
                </label>
              ))}
            </div>
            <span className="text-base text-ink-soft">{t.worldVisitHelp(world.visitMinutes)}</span>
          </fieldset>
        </Group>

        <Group title={t.featuresTitle} intro={t.featuresIntro} testId="settings-features">
          {FEATURES.map((f) => (
            <Toggle
              key={f.id}
              id={`setting-feature-${f.id}`}
              label={f.label}
              help={f.help}
              checked={features[f.id]}
              onChange={(on) => update((s) => ({ ...s, features: { ...s.features, [f.id]: on } }))}
            />
          ))}
        </Group>

        <Group title={t.soundTitle} testId="settings-sound">
          <Toggle
            id="setting-sound-default"
            label={t.soundDefault}
            help={t.soundDefaultHelp}
            checked={sound.defaultOn}
            onChange={(on) => {
              update((s) => ({ ...s, sound: { ...s.sound, defaultOn: on } }));
              clearSoundPreference(soundStorage as Pick<Storage, 'removeItem'> | undefined);
            }}
          />
          <Toggle id="setting-auto-voice" label={t.autoVoice} help={t.autoVoiceHelp} checked={sound.autoVoice} onChange={(on) => update((s) => ({ ...s, sound: { ...s.sound, autoVoice: on } }))} />
        </Group>

        <Group title={t.resultsTitle} testId="settings-results">
          <Toggle id="setting-weekly-summary" label={t.weeklySummary} help={t.weeklySummaryHelp} checked={results.weeklySummary} onChange={(on) => update((s) => ({ ...s, results: { weeklySummary: on } }))} />
        </Group>

        <Group title={t.languageTitle} testId="settings-language">
          <p className="m-0 text-body font-semibold" data-testid="setting-language">
            {t.language}
          </p>
          <p className="m-0 text-base text-ink-soft">{t.languageHelp}</p>
        </Group>

        <Group title={t.notYetTitle} testId="settings-not-yet">
          <p className="m-0 text-base text-ink-soft">{t.notYet}</p>
        </Group>
      </div>
    </div>
  );
}
