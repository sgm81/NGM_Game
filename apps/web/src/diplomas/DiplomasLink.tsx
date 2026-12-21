import { DiplomaArt } from '@nubo/ui';
import { useEffect } from 'react';
import { useFeature } from '../settings/SettingsProvider';
import { DIPLOMAS_HASH } from '../family/route';
import { useDiplomas } from './DiplomasProvider';
import { diplomas as text } from './strings';

/**
 * Small round entry to «Mis diplomas», next to the dressing room. Welcome and finish screens only,
 * never during an exercise, a pause or the assessment. It does not compete with the main button.
 */
export function DiplomasLink() {
  const { diplomas, refresh, ready } = useDiplomas();
  useEffect(refresh, [refresh]);
  // Closed by the family (RF11): no button, the data stays.
  if (!useFeature('diplomas')) return null;
  return (
    <a
      href={DIPLOMAS_HASH}
      data-testid="diplomas-link"
      aria-label={text.linkLabel(ready ? diplomas.length : 0)}
      className="relative inline-flex size-14 items-center justify-center rounded-full border-4 border-ink bg-parchment text-ink no-underline shadow-soft"
    >
      <DiplomaArt motif="activities" tier={1} className="size-9" />
      {ready && diplomas.length > 0 && (
        <span
          data-testid="diplomas-link-count"
          className="absolute -top-2 -right-2 grid min-w-6 place-items-center rounded-pill border-2 border-ink bg-star px-1 text-body font-semibold leading-none"
        >
          {diplomas.length}
        </span>
      )}
    </a>
  );
}
