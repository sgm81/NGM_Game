import { objectiveName } from '@nubo/adaptive-engine';
import type { Subject } from '@nubo/milestones-engine';
import { diplomasPanel as t } from '../diplomas/strings';
import { SubjectPicker } from './SubjectPicker';

/** Written guidance of a subject for the adult (RF16): original text, no links, nothing embedded. */
export function ResourcesView({ subjects, subject }: { subjects: readonly Subject[]; subject: Subject }) {
  return (
    <div className="grid gap-4" data-testid="resources-view">
      <p className="m-0 text-body text-ink-soft">{t.resourcesIntro}</p>
      <SubjectPicker subjects={subjects} current={subject} section="recursos" />
      <h3 className="m-0 text-body font-semibold">{subject.name} · {t.objectiveGuides}</h3>
      <div className="grid gap-3">
        {subject.guides.map((g) => (
          <details key={g.objective} data-testid="guide" data-objective={g.objective} className="rounded-control border-2 border-ink-soft bg-snow p-3">
            <summary className="min-h-11 cursor-pointer text-body font-semibold">
              {g.title} <span className="font-normal text-ink-soft">· {objectiveName(g.objective)}</span>
            </summary>
            <div className="mt-2 grid gap-2 text-body">
              <p className="m-0"><strong>{t.practises}.</strong> {g.practises}</p>
              <div>
                <strong>{t.help}.</strong>
                <ul className="m-0 mt-1 list-disc pl-6">
                  {g.helpAtHome.map((h) => <li key={h}>{h}</li>)}
                </ul>
              </div>
              <p className="m-0"><strong>{t.watch}.</strong> {g.watchFor}</p>
            </div>
          </details>
        ))}
      </div>
      <h3 className="m-0 text-body font-semibold">{t.generalGuides}</h3>
      <div className="grid gap-3">
        {subject.general.map((g) => (
          <details key={g.id} data-testid="general-guide" className="rounded-control border-2 border-ink-soft bg-snow p-3">
            <summary className="min-h-11 cursor-pointer text-body font-semibold">{g.title}</summary>
            <div className="mt-2 grid gap-2 text-body">
              {g.paragraphs.map((p) => <p key={p} className="m-0">{p}</p>)}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
