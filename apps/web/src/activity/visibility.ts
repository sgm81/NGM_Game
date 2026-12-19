import type { ActivityEvent } from '@nubo/exercise-engine';

type VisibilityTarget = Pick<Document, 'addEventListener' | 'removeEventListener' | 'visibilityState'>;

/**
 * Tells the engine when the page is hidden or shown again, so the active-time
 * clock stops while the child is not looking at the activity.
 */
export function bindVisibility(
  doc: VisibilityTarget,
  send: (event: Extract<ActivityEvent, { type: 'PAGE_HIDDEN' | 'PAGE_VISIBLE' }>) => void,
): () => void {
  const onChange = () => send({ type: doc.visibilityState === 'hidden' ? 'PAGE_HIDDEN' : 'PAGE_VISIBLE' });
  doc.addEventListener('visibilitychange', onChange);
  if (doc.visibilityState === 'hidden') onChange();
  return () => doc.removeEventListener('visibilitychange', onChange);
}
