import { cn } from '@nubo/ui';
import type { Decision, ObjectiveStatus } from '@nubo/shared-types';
import { STATUS_LABELS, type ProgressView as View } from './progress-view';
import type { SupportReport } from './support-report';
import { family } from './strings';

const STATUS_STYLE: Record<ObjectiveStatus, string> = {
  // Each status has its own border shape and icon, so none depends on colour alone.
  unassessed: 'border-2 border-dashed border-ink-soft bg-mist text-ink-soft',
  practicing: 'border-2 border-solid border-magic bg-snow text-ink',
  low: 'border-4 border-double border-encourage bg-snow text-encourage',
  consolidated: 'border-2 border-solid border-success bg-snow text-success',
};

export function StatusBadge({ status }: { status: ObjectiveStatus }) {
  const label = STATUS_LABELS[status];
  return (
    <span
      data-testid="status"
      data-status={status}
      title={label.hint}
      className={cn('inline-flex items-center gap-2 rounded-pill px-3 py-1 font-semibold whitespace-nowrap', STATUS_STYLE[status])}
    >
      <span aria-hidden="true">{label.icon}</span>
      {label.text}
    </span>
  );
}

const dateFormat = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium' });
const formatDate = (iso: string) => dateFormat.format(new Date(iso));

function SupportTable({ report }: { report: SupportReport }) {
  const rows = [
    { key: 'with', label: family.withSupport, row: report.withSupport },
    { key: 'without', label: family.withoutSupport, row: report.withoutSupport },
  ] as const;
  return (
    <section aria-labelledby="support-title" className="grid gap-2" data-testid="support-report">
      <h3 id="support-title" className="m-0 text-prompt font-semibold">
        {family.supportTitle}
      </h3>
      <p className="m-0 text-body text-ink-soft">{family.supportIntro}</p>
      <table className="w-full table-fixed border-collapse text-base">
        <caption className="sr-only">{family.supportCaption}</caption>
        <colgroup>
          <col className="w-[40%]" />
          <col className="w-[18%]" />
          <col className="w-[22%]" />
          <col className="w-[20%]" />
        </colgroup>
        <thead>
          <tr className="border-b-2 border-ink-soft text-left">
            <th scope="col" className="py-2 pr-3">{family.colGroup}</th>
            <th scope="col" className="py-2 pr-3">{family.colAnswers}</th>
            <th scope="col" className="py-2 pr-3">{family.colHits}</th>
            <th scope="col" className="py-2">{family.colHelps}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ key, label, row }) => (
            <tr key={key} data-testid={`support-${key}`} className="border-b border-ink-soft/40 align-top">
              <th scope="row" className="py-2 pr-3 text-left font-semibold">{label}</th>
              <td className="py-2 pr-3" data-testid="support-answered">{row.answered}</td>
              <td className="py-2 pr-3" data-testid="support-hits">{row.hits}</td>
              <td className="py-2" data-testid="support-helps">{row.helps}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {report.withoutSupport.answered === 0 && (
        <p className="m-0 text-body" data-testid="support-empty">{family.noMemoryYet}</p>
      )}
    </section>
  );
}

function Placement({ decisions }: { decisions: Decision[] }) {
  return (
    <section aria-labelledby="placement-title" className="grid gap-2" data-testid="placement">
      <h3 id="placement-title" className="m-0 text-prompt font-semibold">
        {family.placementTitle}
      </h3>
      {decisions.length === 0 ? (
        <p className="m-0 text-body">{family.noPlacement}</p>
      ) : (
        <>
          <p className="m-0 text-body text-ink-soft">{family.placementIntro}</p>
          <ul className="m-0 grid gap-2 pl-6">
            {decisions.map((d) => (
              <li key={d.next} className="text-body">
                {d.reason}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export function ProgressView({ view, hasPractice, support }: { view: View; hasPractice: boolean; support: SupportReport }) {
  return (
    <div className="grid gap-6" data-testid="progress-view">
      <section aria-labelledby="summary-title" className="grid gap-3">
        <h3 id="summary-title" className="sr-only">
          {family.summaryLabel}
        </h3>
        <p className="m-0 text-prompt font-semibold" data-testid="summary">
          {family.summary(view.consolidated, view.total, view.percent)}
        </p>
        <div
          role="presentation"
          aria-hidden="true"
          className="h-3 w-full max-w-md overflow-hidden rounded-pill border-2 border-ink-soft bg-snow"
        >
          <div className="h-full bg-success" style={{ width: `${view.percent}%` }} />
        </div>
        {!hasPractice && <p className="m-0 text-body text-ink-soft">{family.noPractice}</p>}
        <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-2 p-0" aria-label={family.legend}>
          {(Object.keys(STATUS_LABELS) as ObjectiveStatus[]).map((status) => (
            <li key={status} className="flex items-center gap-2 text-base text-ink-soft">
              <StatusBadge status={status} />
              <span>{STATUS_LABELS[status].hint}</span>
            </li>
          ))}
        </ul>
      </section>

      {view.groups.map((group) => (
        <section key={group.skill} aria-label={group.title} data-testid={`skill-${group.skill}`}>
          <table className="w-full table-fixed border-collapse text-base">
            <caption className="pb-2 text-left text-prompt font-semibold">{family.skillCaption(group.title)}</caption>
            <colgroup>
              <col className="w-[22%]" />
              <col className="w-[26%]" />
              <col className="w-[14%]" />
              <col className="w-[19%]" />
              <col className="w-[19%]" />
            </colgroup>
            <thead>
              <tr className="border-b-2 border-ink-soft text-left">
                <th scope="col" className="py-2 pr-3">{family.colObjective}</th>
                <th scope="col" className="py-2 pr-3">{family.colStatus}</th>
                <th scope="col" className="py-2 pr-3">{family.colAnswers}</th>
                <th scope="col" className="py-2 pr-3">{family.colHits}</th>
                <th scope="col" className="py-2">{family.colLast}</th>
              </tr>
            </thead>
            {group.objectives.map((o) => (
              <tbody key={o.objective} data-testid={`objective-${o.objective}`} className="border-b border-ink-soft/40">
                <tr className="align-top">
                  <th scope="row" className="pt-3 pr-3 text-left font-semibold whitespace-nowrap first-letter:uppercase">{o.name}</th>
                  <td className="pt-3 pr-3"><StatusBadge status={o.status} /></td>
                  <td className="pt-3 pr-3" data-testid="answered">{o.answered}</td>
                  <td className="pt-3 pr-3" data-testid="hits">{o.correctFirstTry}</td>
                  <td className="pt-3">{o.lastPracticedAt ? formatDate(o.lastPracticedAt) : family.neverPracticed}</td>
                </tr>
                <tr>
                  <td colSpan={5} className="pt-1 pb-3" data-testid="decision">
                    <span className="font-semibold">{family.colDecision}: </span>
                    {o.lastDecision ? o.lastDecision.reason : family.noDecision}
                  </td>
                </tr>
              </tbody>
            ))}
          </table>
        </section>
      ))}

      <SupportTable report={support} />
      <Placement decisions={view.placements} />
      <p className="m-0 text-base text-ink-soft">{family.specialistNote}</p>
    </div>
  );
}
