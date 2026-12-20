import { useSyncExternalStore } from 'react';

export type Section = 'progreso' | 'calendario' | 'estrellas';
export type Route = { kind: 'child' } | { kind: 'wardrobe' } | { kind: 'family'; section: Section };

/** The dressing room (RF15), a screen of the child's, reached from the welcome and the finish screens only. */
export const WARDROBE_HASH = '#/camerino';

/** `#/familia`, `#/familia/progreso` and `#/familia/calendario` belong to the adult panel; anything else is the child's. */
export function parseRoute(hash: string): Route {
  if (/^#\/camerino\/?$/.test(hash)) return { kind: 'wardrobe' };
  const match = /^#\/familia(?:\/([^/?]*))?\/?$/.exec(hash);
  if (!match) return /^#\/familia(?:\/|$)/.test(hash) ? { kind: 'family', section: 'progreso' } : { kind: 'child' };
  return { kind: 'family', section: match[1] === 'calendario' || match[1] === 'estrellas' ? match[1] : 'progreso' };
}

export const familyHref = (section: Section = 'progreso') => `#/familia/${section}`;

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

const getHash = () => window.location.hash;

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, getHash, () => '');
  return parseRoute(hash);
}

/** Leaves the panel (or the dressing room) for the child's screen without keeping a trace of the panel in the address. */
export function leaveFamily() {
  history.replaceState(null, '', window.location.pathname + window.location.search);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}
