import { useSyncExternalStore } from 'react';

export type Section = 'progreso' | 'calendario' | 'estrellas' | 'retos' | 'mensajes';
const SECTIONS: readonly Section[] = ['calendario', 'estrellas', 'retos', 'mensajes'];
export type Route = { kind: 'child' } | { kind: 'wardrobe' } | { kind: 'world' } | { kind: 'family'; section: Section };

/** The dressing room (RF15), a screen of the child's, reached from the welcome and the finish screens only. */
export const WARDROBE_HASH = '#/camerino';

/** The circus corner (RF17), a screen of the child's reached from the welcome and finish screens once the day's activity is done. */
export const WORLD_HASH = '#/mundo';

/** `#/familia` and `#/familia/<section>` belong to the adult panel; anything else is the child's. */
export function parseRoute(hash: string): Route {
  if (/^#\/camerino\/?$/.test(hash)) return { kind: 'wardrobe' };
  if (/^#\/mundo\/?$/.test(hash)) return { kind: 'world' };
  const match = /^#\/familia(?:\/([^/?]*))?\/?$/.exec(hash);
  if (!match) return /^#\/familia(?:\/|$)/.test(hash) ? { kind: 'family', section: 'progreso' } : { kind: 'child' };
  return { kind: 'family', section: SECTIONS.includes(match[1] as Section) ? (match[1] as Section) : 'progreso' };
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

/** Leaves the panel (the dressing room or the circus corner) for the child's screen without keeping a trace of the panel in the address. */
export function leaveFamily() {
  history.replaceState(null, '', window.location.pathname + window.location.search);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}
