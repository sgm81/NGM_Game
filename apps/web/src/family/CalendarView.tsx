import { cn } from '@nubo/ui';
import { useMemo, useState } from 'react';
import type { PanelData } from './panel-data';
import {
  addDays,
  dayKey,
  dayStatus,
  firstDayOfUse,
  formatDuration,
  monthGrid,
  parseDayKey,
  shiftMonth,
  summarizeDays,
  weekOf,
  type DayKey,
  type DayStatus,
  type DaySummary,
} from './calendar';
import { family } from './strings';

type View = 'month' | 'week';

const longDate = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const shortDate = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
const monthTitle = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' });

const STATUS_TEXT: Partial<Record<DayStatus, { icon: string; text: string; long: string; style: string }>> = {
  completed: { icon: '✓', text: family.done, long: family.doneLong, style: 'border-2 border-solid border-success bg-snow' },
  pending: { icon: '○', text: family.pending, long: family.pendingLong, style: 'border-2 border-dashed border-gold-deep bg-parchment' },
};

function Mark({ status }: { status: DayStatus }) {
  const info = STATUS_TEXT[status];
  if (!info) return null;
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-pill px-2 text-sm font-semibold', info.style)}>
      <span aria-hidden="true">{info.icon}</span>
      {info.text}
    </span>
  );
}

export function CalendarView({ data, now = () => new Date() }: { data: PanelData; now?: () => Date }) {
  const today = useMemo(() => dayKey(now()), [now]);
  const days = useMemo(() => summarizeDays(data.sessions, data.attempts), [data]);
  const firstDay = useMemo(() => firstDayOfUse(days, today), [days, today]);
  const [view, setView] = useState<View>('month');
  const [anchor, setAnchor] = useState<DayKey>(today);
  const [selected, setSelected] = useState<DayKey>(today);

  const statusOf = (key: DayKey) => dayStatus(key, today, firstDay, days.get(key));
  const anchorDate = parseDayKey(anchor);
  const week = weekOf(anchor);
  const title =
    view === 'month'
      ? monthTitle.format(anchorDate)
      : `${shortDate.format(parseDayKey(week[0]!))} – ${shortDate.format(parseDayKey(week[6]!))}`;

  const move = (delta: number) => setAnchor(view === 'month' ? shiftMonth(anchor, delta) : addDays(anchor, 7 * delta));
  const choose = (key: DayKey) => {
    setSelected(key);
    if (view === 'month' && key.slice(0, 7) !== anchor.slice(0, 7)) setAnchor(key);
  };

  const dayButton = (key: DayKey, extra: string, children: React.ReactNode) => {
    const status = statusOf(key);
    const info = STATUS_TEXT[status];
    return (
      <button
        type="button"
        data-testid={`day-${key}`}
        data-status={status}
        aria-pressed={selected === key}
        aria-current={key === today ? 'date' : undefined}
        aria-label={`${longDate.format(parseDayKey(key))}${info ? `, ${info.long}` : ''}${key === today ? ', hoy' : ''}`}
        onClick={() => choose(key)}
        className={cn(
          'min-h-14 min-w-11 cursor-pointer rounded-control border-2 border-transparent bg-snow p-1 text-left text-ink',
          selected === key && 'border-ink bg-star/40',
          key === today && selected !== key && 'border-ink-soft',
          extra,
        )}
      >
        {children}
      </button>
    );
  };

  return (
    <div className="grid gap-4" data-testid="calendar-view">
      <div className="flex flex-wrap items-center gap-3">
        <div role="group" aria-label={family.views} className="flex gap-2">
          {(['month', 'week'] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              data-testid={`view-${v}`}
              onClick={() => setView(v)}
              className={cn(
                'min-h-11 min-w-11 cursor-pointer rounded-control border-2 border-ink-soft px-4 font-semibold',
                view === v ? 'bg-ink text-snow' : 'bg-snow text-ink',
              )}
            >
              {v === 'month' ? family.calendarMonth : family.calendarWeek}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" data-testid="cal-prev" onClick={() => move(-1)} className="min-h-11 min-w-11 cursor-pointer rounded-control border-2 border-ink-soft bg-snow px-3 font-semibold">
            <span aria-hidden="true">‹ </span>
            {family.previous}
          </button>
          <button type="button" data-testid="cal-today" onClick={() => { setAnchor(today); setSelected(today); }} className="min-h-11 min-w-11 cursor-pointer rounded-control border-2 border-ink-soft bg-snow px-3 font-semibold">
            {family.today}
          </button>
          <button type="button" data-testid="cal-next" onClick={() => move(1)} className="min-h-11 min-w-11 cursor-pointer rounded-control border-2 border-ink-soft bg-snow px-3 font-semibold">
            {family.next}
            <span aria-hidden="true"> ›</span>
          </button>
        </div>
      </div>

      <h3 className="m-0 text-prompt font-semibold first-letter:uppercase" data-testid="cal-title" aria-live="polite">
        {title}
      </h3>

      {view === 'month' ? (
        <table className="w-full table-fixed border-separate border-spacing-1" data-testid="month-grid">
          <caption className="sr-only">{title}</caption>
          <thead>
            <tr>
              {family.weekdaysShort.map((d, i) => (
                <th key={d} scope="col" abbr={family.weekdays[i]} className="pb-1 text-center text-base font-semibold">
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {monthGrid(anchorDate.getFullYear(), anchorDate.getMonth()).map((row) => (
              <tr key={row[0]!.day}>
                {row.map((cell) => (
                  <td key={cell.day} className="p-0 align-top">
                    {dayButton(
                      cell.day,
                      cn('block w-full', cell.outside && 'opacity-60'),
                      <>
                        <span className="block text-base font-semibold">{parseDayKey(cell.day).getDate()}</span>
                        <span className="block min-h-6">
                          <Mark status={statusOf(cell.day)} />
                        </span>
                      </>,
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <ol className="m-0 grid list-none gap-2 p-0" data-testid="week-list">
          {week.map((key) => {
            const summary = days.get(key);
            return (
              <li key={key}>
                {dayButton(
                  key,
                  'flex w-full flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2',
                  <>
                    <span className="min-w-48 text-base font-semibold first-letter:uppercase">{shortDate.format(parseDayKey(key))}</span>
                    <span className="min-w-28"><Mark status={statusOf(key)} /></span>
                    <span className="text-base text-ink-soft">
                      {summary && summary.attempts > 0 ? family.attemptsHits(summary.attempts, summary.hits) : family.noSessions}
                    </span>
                  </>,
                )}
              </li>
            );
          })}
        </ol>
      )}

      <ul className="m-0 flex list-none flex-wrap gap-x-6 gap-y-1 p-0 text-base text-ink-soft">
        <li>{family.legendDone}</li>
        <li>{family.legendPending}</li>
      </ul>

      <DayDetail day={selected} status={statusOf(selected)} summary={days.get(selected)} />
    </div>
  );
}

function DayDetail(props: { day: DayKey; status: DayStatus; summary: DaySummary | undefined }) {
  const { day, status, summary } = props;
  const worked = summary !== undefined && (summary.attempts > 0 || summary.activeMs > 0 || summary.completedSessions > 0);
  const empty =
    status === 'future' ? family.emptyFuture : status === 'before-start' ? family.emptyBefore : family.emptyDay;
  return (
    <section
      aria-labelledby="day-title"
      aria-live="polite"
      data-testid="day-detail"
      data-day={day}
      className="grid gap-2 rounded-card border-2 border-ink-soft bg-parchment p-4"
    >
      <h4 id="day-title" className="m-0 text-prompt font-semibold first-letter:uppercase">
        {longDate.format(parseDayKey(day))}
      </h4>
      <p className="m-0 flex items-center gap-2 text-base"><Mark status={status} /></p>
      {worked ? (
        <>
          {status === 'pending' && <p className="m-0 text-base text-ink-soft">{family.partialDay}</p>}
          <dl className="m-0 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-1 text-body">
            <dt className="font-semibold">{family.program}</dt>
            <dd className="m-0" data-testid="detail-program">{family.programName}</dd>
            <dt className="font-semibold">{family.duration}</dt>
            <dd className="m-0" data-testid="detail-duration">{formatDuration(summary.activeMs)}</dd>
            <dt className="font-semibold">{family.attempts}</dt>
            <dd className="m-0" data-testid="detail-attempts">{summary.attempts}</dd>
            <dt className="font-semibold">{family.hits}</dt>
            <dd className="m-0" data-testid="detail-hits">{summary.hits}</dd>
            <dt className="font-semibold">{family.completedActivities}</dt>
            <dd className="m-0">{summary.completedSessions}</dd>
          </dl>
        </>
      ) : (
        <div data-testid="day-empty">
          <p className="m-0 text-body font-semibold">{empty}</p>
          {status === 'pending' && <p className="m-0 text-base text-ink-soft">{family.emptyPending}</p>}
        </div>
      )}
    </section>
  );
}
