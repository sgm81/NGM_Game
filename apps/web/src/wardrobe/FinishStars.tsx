import { StarShape } from '@nubo/ui';
import { useEffect } from 'react';
import { useWardrobe } from './WardrobeProvider';
import { wardrobe } from './strings';

/** On the finish screen: the stars this activity gave and the ones the child has now. */
export function FinishStars({ sessionId }: { sessionId: string }) {
  const { ledger, balance, ready, refresh } = useWardrobe();
  useEffect(refresh, [refresh]);
  if (!ready) return null;
  const earned = ledger.entries
    .filter((e) => e.delta > 0 && (e.id === `ex:${sessionId}` || e.id === `done:${sessionId}`))
    .reduce((total, e) => total + e.delta, 0);
  return (
    <p data-testid="finish-stars" className="m-0 flex items-center gap-3 text-body">
      <StarShape className="size-8 shrink-0" />
      <span>
        <strong data-testid="stars-earned">{wardrobe.earned(earned)}</strong>{' '}
        <span data-testid="stars-balance">{wardrobe.haveNow(balance)}</span>
      </span>
    </p>
  );
}
