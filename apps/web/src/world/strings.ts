import type { WorldClosedReason } from '@nubo/world-engine';
import type { WorldPropId } from '@nubo/ui';

/**
 * Text of the circus corner, for the child. Short, gentle and the same as what is said aloud
 * (`worldPhrase` in the audio engine; a test keeps them equal).
 */
export const world = {
  link: 'Circo',
  linkLabel: 'Ir al rincón del circo',
  linkClosedLabel: 'El circo está cerrado. Toca para saber por qué.',
  title: 'Rincón del circo',
  loading: 'Abriendo el circo…',
  timeLabel: 'Tiempo en el circo',
  back: 'Volver',
  backLabel: 'Salir del circo y volver',
  ballerina: 'Bailarina. Tócala para que baile.',
  nubo: 'Nubo. Tócalo para que flote.',
  prop: {
    drum: 'Tambor. Tócalo para que suene.',
    bell: 'Campana. Tócala para que suene.',
    balloons: 'Globos. Tócalos para que suenen.',
  } satisfies Record<WorldPropId, string>,
  windingDown: 'Nubo tiene un poquito de sueño.',
  goodbyeTitle: '¡Qué rato tan bonito!',
  goodbyeText: 'Hasta pronto.',
  closed: {
    'needs-activity': 'El circo abre cuando terminas tu actividad.',
    'day-closed': 'Hoy el circo descansa.',
    rested: 'Hoy ya has jugado mucho. ¡Mañana más!',
  } satisfies Record<WorldClosedReason, string>,
} as const;
