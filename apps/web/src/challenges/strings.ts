import type { ChallengeKind, ChallengeStatus, ErrorCode, MessageStatus } from '@nubo/challenges-engine';
import { MAX_DAYS_TARGET, MAX_MESSAGE_SPAN_DAYS, MAX_STARS_TARGET, MAX_TEXT } from '@nubo/challenges-engine';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Text of the «Retos» and «Mensajes» sections of the family panel (adult variant, RF13, RF14). */
export const adult = {
  challengesTitle: 'Retos',
  messagesTitle: 'Mensajes',
  challengesIntro:
    'Un reto anima a practicar durante unos días o a ganar estrellas. Cuenta desde el día en que se crea. Al conseguirlo, la niña ve y oye una celebración (no da estrellas extra: criterio pendiente de revisión pedagógica).',
  messagesIntro: 'Un mensaje se muestra a la niña en la bienvenida, y se lee en voz alta, mientras está vigente.',
  newChallenge: 'Nuevo reto',
  newMessage: 'Nuevo mensaje',
  editChallenge: 'Editar reto',
  newChallengeTitle: 'Nuevo reto',
  newMessageTitle: 'Nuevo mensaje',
  editMessageTitle: 'Editar mensaje',
  kind: 'Tipo de reto',
  kindLabel: { days: 'Días de práctica', stars: 'Estrellas ganadas' } satisfies Record<ChallengeKind, string>,
  kindHelp: {
    days: `Un día cuenta cuando se completa una actividad ese día (aunque sean dos). Entre 1 y ${MAX_DAYS_TARGET} días.`,
    stars: `Cuentan las estrellas ganadas desde hoy; gastarlas no resta. Entre 1 y ${MAX_STARS_TARGET}.`,
  } satisfies Record<ChallengeKind, string>,
  target: { days: 'Número de días', stars: 'Número de estrellas' } satisfies Record<ChallengeKind, string>,
  message: 'Mensaje para la niña',
  messageHelp: (n: number) => `${n} de ${MAX_TEXT} letras`,
  deadline: 'Fecha límite (opcional)',
  deadlineHelp: 'Último día en que cuenta. Sin fecha, el reto no vence.',
  messageStart: 'Se muestra desde',
  messageEnd: 'Se muestra hasta (inclusive)',
  messageEndHelp: `Obligatoria. Como mucho ${MAX_MESSAGE_SPAN_DAYS} días en total.`,
  preview: 'Vista previa: así lo verá la niña',
  previewAfter: 'Y al conseguirlo verá esto:',
  save: 'Guardar',
  cancelForm: 'Descartar',
  edit: 'Editar',
  cancel: 'Cancelar',
  cancelAsk: '¿Cancelar este reto?',
  cancelAskMessage: '¿Cancelar este mensaje?',
  cancelYes: 'Sí, cancelar',
  cancelNo: 'No',
  emptyChallenges: 'Todavía no hay retos. Crea el primero con «Nuevo reto».',
  emptyMessages: 'Todavía no hay mensajes. Programa el primero con «Nuevo mensaje».',
  listChallenges: 'Lista de retos',
  listMessages: 'Lista de mensajes',
  saveFailed: 'No se ha podido guardar. Prueba otra vez.',
  notOpen: 'Ese elemento ya no se puede cambiar.',
  from: 'Desde',
  until: 'Hasta',
  noDeadline: 'Sin fecha límite',
  reachedOn: 'Conseguido el',
  expiredOn: 'Venció el',
  validFrom: 'Desde',
  validUntil: 'vigente hasta el',
  challengeProgress: (kind: ChallengeKind, progress: number, target: number) =>
    kind === 'days'
      ? `${progress} de ${plural(target, 'día', 'días')}`
      : `${progress} de ${plural(target, 'estrella', 'estrellas')}`,
  challengeStatus: {
    active: { icon: '○', text: 'Activo' },
    completed: { icon: '✓', text: 'Conseguido' },
    expired: { icon: '⌛', text: 'Vencido' },
    cancelled: { icon: '✕', text: 'Cancelado' },
  } satisfies Record<ChallengeStatus, { icon: string; text: string }>,
  messageStatus: {
    upcoming: { icon: '◷', text: 'Programado' },
    active: { icon: '✓', text: 'Vigente' },
    expired: { icon: '⌛', text: 'Vencido' },
    cancelled: { icon: '✕', text: 'Cancelado' },
  } satisfies Record<MessageStatus, { icon: string; text: string }>,
  errors: {
    'text-empty': 'Escribe un mensaje.',
    'text-long': `El mensaje es demasiado largo: como mucho ${MAX_TEXT} letras.`,
    'target-invalid': 'Escribe un número entero.',
    'target-range': 'Ese número está fuera del rango permitido.',
    'day-invalid': 'La fecha no es válida.',
    'day-past': 'La fecha no puede ser anterior a hoy.',
    'end-required': 'Elige hasta qué día se muestra.',
    'end-before-start': 'La fecha de fin no puede ser anterior a la de inicio.',
    'span-long': `Como mucho ${MAX_MESSAGE_SPAN_DAYS} días en total.`,
  } satisfies Record<ErrorCode, string>,
} as const;

/** Text of the child's «Para ti» card. Short, warm, fit to be read aloud (the voice reads the same). */
export const child = {
  cardLabel: 'Para ti',
  listen: 'Escuchar',
  listenCelebration: 'Escuchar el mensaje del reto',
  listenMessage: 'Escuchar el mensaje',
  listenChallenge: 'Escuchar el reto',
  celebrationTitle: '¡Lo conseguiste!',
  progressLabel: (kind: ChallengeKind, progress: number, target: number) =>
    kind === 'days' ? `${progress} de ${plural(target, 'día', 'días')}` : `${progress} de ${plural(target, 'estrella', 'estrellas')}`,
} as const;
