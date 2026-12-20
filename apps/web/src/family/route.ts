import { useSyncExternalStore } from 'react';

export type Section = 'progreso' | 'calendario';
export type Route = { kind: 'child' } | { kind: 'family'; section: Section };

/** `#/familia`, `#/familia/progreso` and `#/familia/calendario` belong to the adult panel; anything else is the child's. */
export function parseRoute(hash: string): Route {
  const match = /^#\/familia(?:\/([^/?]*))?\/?$/.exec(hash);
  if (!match) return /^#\/familia(?:\/|$)/.test(hash) ? { kind: 'family', section: 'progreso' } : { kind: 'child' };
  return { kind: 'family', section: match[1] === 'calendario' ? 'calendario' : 'progreso' };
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

/** Leaves the panel for the child's screen without keeping a trace of the panel in the address. */
export function leaveFamily() {
  history.replaceState(null, '', window.location.pathname + window.location.search);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}
