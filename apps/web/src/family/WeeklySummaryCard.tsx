import { useMemo } from 'react';
import { useSettings } from '../settings/SettingsProvider';
import { parseDayKey, dayKey } from './calendar';
import type { PanelData } from './panel-data';
import { settingsText as t } from './settings-strings';
import { weeklySummary } from './weekly-summary';

const short = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long' });

/** «Avisos de resultados» (RF11) with no server: the week's results shown when the panel opens, if the family asked for it. */
export function WeeklySummaryCard({ data, now = () => new Date() }: { data: PanelData; now?: () => Date }) {
  const { settings } = useSettings();
  const summary = useMemo(() => weeklySummary(data.sessions, data.attempts, dayKey(now())), [data, now]);
  if (!settings.results.weeklySummary) return null;
  return (
    <section aria-labelledby="weekly-summary-title" data-testid="weekly-summary" className="grid gap-2 rounded-control border-2 border-ink bg-snow p-4">
      <h2 id="weekly-summary-title" className="m-0 text-prompt font-semibold">
        {t.summaryTitle}
      </h2>
      <p className="m-0 text-base text-ink-soft">{t.summaryRange(short.format(parseDayKey(summary.from)), short.format(parseDayKey(summary.to)))}</p>
      <ul className="m-0 grid list-none gap-1 p-0 text-body">
        <li data-testid="summary-week-activities">{t.summaryActivities(summary.activities)}</li>
        <li data-testid="summary-week-days">{t.summaryDays(summary.practiceDays)}</li>
        <li data-testid="summary-week-answers">{t.summaryAnswers(summary.answers, summary.hits)}</li>
      </ul>
      <p className="m-0 text-base text-ink-soft">{t.summaryNote}</p>
    </section>
  );
}
