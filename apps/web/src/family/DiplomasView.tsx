import { milestoneStatuses, type Subject } from '@nubo/milestones-engine';
import { DiplomaArt } from '@nubo/ui';
import { useMemo } from 'react';
import { artOf } from '../diplomas/art';
import { diplomasPanel as t } from '../diplomas/strings';
import { formatDay } from './StarsView';
import { SubjectPicker } from './SubjectPicker';
import type { PanelData } from './panel-data';

/** Milestones and diplomas of a subject (RF16): earned with their date, pending with their rule and progress. Read only. */
export function DiplomasView({ data, subjects, subject, now }: { data: PanelData; subjects: readonly Subject[]; subject: Subject; now?: () => Date }) {
  const statuses = useMemo(
    () => milestoneStatuses(subject, { attempts: data.attempts, sessions: data.sessions, assessment: data.assessment }, (now ?? (() => new Date()))()),
    [data, subject, now],
  );
  const earned = statuses.filter((s) => s.diploma).length;
  return (
    <div className="grid gap-4" data-testid="diplomas-view">
      <p className="m-0 text-body text-ink-soft">{t.intro}</p>
      <SubjectPicker subjects={subjects} current={subject} section="diplomas" />
      <p className="m-0 text-prompt font-semibold" data-testid="diplomas-summary">
        {subject.name}: {t.summary(earned, statuses.length)}
      </p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-body" data-testid="diplomas-table">
          <caption className="sr-only">{t.caption}</caption>
          <thead>
            <tr>
              <th scope="col" className="border-b-2 border-ink-soft p-2">{t.colDiploma}</th>
              <th scope="col" className="border-b-2 border-ink-soft p-2">{t.colStatus}</th>
              <th scope="col" className="border-b-2 border-ink-soft p-2">{t.colRule}</th>
            </tr>
          </thead>
          <tbody>
            {statuses.map(({ def, diploma, progress }) => {
              const { motif, tier } = artOf(def);
              return (
                <tr key={def.id} data-testid="diploma-row" data-milestone={def.id} data-state={diploma ? 'earned' : 'pending'}>
                  <td className="border-b border-ink-soft/40 p-2">
                    <span className="flex items-center gap-3">
                      <DiplomaArt motif={motif} tier={tier} locked={!diploma} className="size-12 shrink-0" />
                      <span className="font-semibold" data-testid="diploma-name">{def.name}</span>
                    </span>
                  </td>
                  <td className="border-b border-ink-soft/40 p-2" data-testid="diploma-status">
                    {diploma ? (
                      <span><span aria-hidden="true">✓ </span>{t.earnedOn(formatDay(diploma.day))}</span>
                    ) : (
                      <span>
                        {t.pending}
                        {progress && <span className="block text-ink-soft" data-testid="diploma-progress">{t.progress(progress.current, progress.target)}</span>}
                      </span>
                    )}
                  </td>
                  <td className="border-b border-ink-soft/40 p-2 text-ink-soft">{def.rule}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
