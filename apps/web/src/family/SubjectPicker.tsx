import type { Subject } from '@nubo/milestones-engine';
import { familyHref, type Section } from './route';
import { diplomasPanel } from '../diplomas/strings';

/** Chooses the subject whose diplomas or resources are shown (RF16). Links, so the choice lives in the address. */
export function SubjectPicker({ subjects, current, section }: { subjects: readonly Subject[]; current: Subject; section: Section }) {
  return (
    <nav aria-label={diplomasPanel.subjects} className="flex flex-wrap items-center gap-2" data-testid="subject-picker">
      <span className="text-body font-semibold text-ink-soft">{diplomasPanel.subjects}:</span>
      {subjects.map((s) => (
        <a
          key={s.id}
          href={familyHref(section, s.id)}
          aria-current={s.id === current.id ? 'page' : undefined}
          data-testid={`subject-${s.id}`}
          className={
            'inline-flex min-h-11 min-w-11 items-center rounded-control border-2 border-ink-soft px-4 font-semibold no-underline ' +
            (s.id === current.id ? 'bg-ink text-snow' : 'bg-snow text-ink')
          }
        >
          {s.name}
        </a>
      ))}
    </nav>
  );
}
