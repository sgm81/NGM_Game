import { StarShape } from '@nubo/ui';
import { useEffect } from 'react';
import { useFeature } from '../settings/SettingsProvider';
import { WARDROBE_HASH } from '../family/route';
import { useWardrobe } from './WardrobeProvider';
import { wardrobe } from './strings';

/**
 * Entry to the dressing room. It exists on the welcome and finish screens only, never during an
 * exercise, a pause or the assessment (RF15). Reads the stars again when it appears.
 */
export function WardrobeLink() {
  const { refresh, balance, ready } = useWardrobe();
  useEffect(refresh, [refresh]);
  // Closed by the family (RF11): no button, the data stays.
  if (!useFeature('wardrobe')) return null;
  return (
    <a
      href={WARDROBE_HASH}
      data-testid="wardrobe-link"
      aria-label={ready ? `${wardrobe.linkLabel}. ${wardrobe.balanceLabel(balance)}` : wardrobe.linkLabel}
      className="inline-flex min-h-14 min-w-14 items-center justify-center gap-3 rounded-control border-4 border-ink bg-magic px-6 py-2 text-button font-semibold text-snow no-underline shadow-soft"
    >
      <StarShape className="size-7 shrink-0" />
      <span>{wardrobe.link}</span>
      {ready && (
        <span data-testid="wardrobe-link-balance" className="rounded-pill bg-parchment px-3 text-body font-semibold text-ink">
          {balance}
        </span>
      )}
    </a>
  );
}
