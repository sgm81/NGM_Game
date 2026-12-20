import { familyHref } from './route';
import { family } from './strings';

/** Small, quiet entry to the adult panel: on the welcome and pause screens only (RF01). */
export function FamilyLink() {
  return (
    <a
      href={familyHref()}
      data-testid="family-link"
      className="-ml-3 inline-flex min-h-11 min-w-11 items-center justify-center rounded-control px-3 text-base text-ink-soft underline"
    >
      {family.link}
    </a>
  );
}
