import { useSyncExternalStore } from 'react';

export type Section = 'progreso' | 'calendario' | 'estrellas' | 'retos' | 'mensajes' | 'diplomas' | 'recursos' | 'copia';
const SECTIONS: readonly Section[] = ['calendario', 'estrellas', 'retos', 'mensajes', 'diplomas', 'recursos', 'copia'];
export type Route =
  | { kind: 'child' }
  | { kind: 'wardrobe' }
  | { kind: 'diplomas' }
  | { kind: 'family'; section: Section; subject?: string };

/** The dressing room (RF15), a screen of the child's, reached from the welcome and the finish screens only. */
export const WARDROBE_HASH = '#/camerino';
/** «Mis diplomas» (RF16), the gallery of the child, reached from the same two screens. */
export const DIPLOMAS_HASH = '#/diplomas';

/**
 * `#/familia`, `#/familia/<sección>` and `#/familia/<diplomas|recursos>/<materia>` belong to the adult panel;
 * `#/camerino` and `#/diplomas` are the child's own layers; anything else is the child's activity screen.
 */
export function parseRoute(hash: string): Route {
  if (/^#\/camerino\/?$/.test(hash)) return { kind: 'wardrobe' };
  if (/^#\/diplomas\/?$/.test(hash)) return { kind: 'diplomas' };
  const match = /^#\/familia(?:\/([^/?]*)(?:\/([a-z0-9-]+))?)?\/?$/.exec(hash);
  if (!match) return /^#\/familia(?:\/|$)/.test(hash) ? { kind: 'family', section: 'progreso' } : { kind: 'child' };
  const section = SECTIONS.find((s) => s === match[1]) ?? 'progreso';
  const subject = match[2];
  return subject && (section === 'diplomas' || section === 'recursos') ? { kind: 'family', section, subject } : { kind: 'family', section };
}

export const familyHref = (section: Section = 'progreso', subject?: string) =>
  `#/familia/${section}${subject && (section === 'diplomas' || section === 'recursos') ? `/${subject}` : ''}`;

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
