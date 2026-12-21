import { useSyncExternalStore } from 'react';

export type Section = 'progreso' | 'calendario' | 'estrellas' | 'retos' | 'mensajes' | 'diplomas' | 'recursos' | 'copia' | 'ajustes';
const SECTIONS: readonly Section[] = ['calendario', 'estrellas', 'retos', 'mensajes', 'diplomas', 'recursos', 'copia', 'ajustes'];
export type Route =
  | { kind: 'child' }
  | { kind: 'wardrobe' }
  | { kind: 'diplomas' }
  | { kind: 'world' }
  | { kind: 'family'; section: Section; subject?: string };

/** The dressing room (RF15), a screen of the child's, reached from the welcome and the finish screens only. */
export const WARDROBE_HASH = '#/camerino';
/** «Mis diplomas» (RF16), the gallery of the child, reached from the same two screens. */
export const DIPLOMAS_HASH = '#/diplomas';

/** The circus corner (RF17), a screen of the child's reached from the welcome and finish screens once the day's activity is done. */
export const WORLD_HASH = '#/mundo';

/**
 * `#/familia`, `#/familia/<sección>` and `#/familia/<diplomas|recursos>/<materia>` belong to the adult panel;
 * `#/camerino`, `#/diplomas` and `#/mundo` are the child's own layers; anything else is the child's activity screen.
 */
export function parseRoute(hash: string): Route {
  if (/^#\/camerino\/?$/.test(hash)) return { kind: 'wardrobe' };
  if (/^#\/diplomas\/?$/.test(hash)) return { kind: 'diplomas' };
  if (/^#\/mundo\/?$/.test(hash)) return { kind: 'world' };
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

/** Leaves the panel (the dressing room or the circus corner) for the child's screen without keeping a trace of the panel in the address. */
export function leaveFamily() {
  history.replaceState(null, '', window.location.pathname + window.location.search);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}
