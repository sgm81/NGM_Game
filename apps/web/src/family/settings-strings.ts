import { VISIT_MINUTES } from '../settings/settings';

/** Text of the «Ajustes» section of the family panel (RF11). */
export const settingsText = {
  title: 'Ajustes',
  intro: 'Lo que cambies aquí se guarda al momento y vale para el niño de este dispositivo. Nada sale del dispositivo.',
  saveFailed: 'No se ha podido guardar el último cambio. Se mantiene hasta que cierres esta página.',
  on: 'Activado',
  off: 'Desactivado',

  worldTitle: 'Rincón del circo',
  worldEnabled: 'Rincón del circo disponible',
  worldEnabledHelp: 'Un rato de juego tranquilo después de practicar. Desactivado, el niño no ve el botón del circo.',
  worldDays: 'Días en que se abre',
  worldDaysHelp: 'Los demás días el circo descansa y se explica al niño.',
  worldVisit: 'Duración de la visita',
  worldVisitHelp: (minutes: number) => `Cada visita dura como máximo ${minutes} minutos y el circo ofrece el doble al día.`,
  visitOption: (minutes: number) => `${minutes} minutos`,
  visitMinutes: VISIT_MINUTES,
  weekdays: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'],
  weekdaysShort: ['L', 'M', 'X', 'J', 'V', 'S', 'D'],

  featuresTitle: 'Funciones del niño',
  featuresIntro: 'Cerrar una función no borra nada: lo que el niño ya tiene se conserva y se sigue viendo en este panel.',
  wardrobe: 'Camerino',
  wardrobeHelp: 'Comprar y ponerse objetos con las estrellas.',
  diplomas: 'Mis diplomas',
  diplomasHelp: 'La galería de diplomas y el aviso de diploma nuevo.',
  forYou: '«Para ti»',
  forYouHelp: 'La tarjeta de retos y mensajes de la bienvenida.',

  soundTitle: 'Sonido y voz',
  soundDefault: 'Sonido al empezar',
  soundDefaultHelp:
    'Cómo está el sonido hasta que el niño toque su interruptor. Al cambiarlo se aplica desde ya, aunque el niño lo hubiera cambiado antes.',
  autoVoice: 'Lectura automática',
  autoVoiceHelp: 'La voz lee sola los enunciados, las correcciones y la tarjeta «Para ti». Los altavoces siguen leyendo al pulsarlos.',

  resultsTitle: 'Avisos de resultados',
  weeklySummary: 'Mostrar un resumen semanal al abrir el panel',
  weeklySummaryHelp:
    'Sin servidor no se pueden enviar avisos: el resumen aparece aquí, en este dispositivo. Los avisos al móvil o al correo llegarán con la sincronización en la nube.',

  languageTitle: 'Idioma',
  language: 'Español',
  languageHelp: 'Nubo solo está en castellano por ahora.',

  notYetTitle: 'Todavía no disponible',
  notYet:
    'El Pozo, el Club Social y el acceso libre a programas no existen en Nubo. Los programas llegarán más adelante; no hay nada que configurar todavía.',

  summaryTitle: 'Resumen de la semana',
  summaryRange: (from: string, to: string) => `Del ${from} al ${to}`,
  summaryActivities: (n: number) => (n === 1 ? '1 actividad completada' : `${n} actividades completadas`),
  summaryDays: (n: number) => (n === 1 ? '1 día con práctica' : `${n} días con práctica`),
  summaryAnswers: (answers: number, hits: number) =>
    answers === 0 ? 'Todavía no hay respuestas esta semana' : `${hits} de ${answers} respuestas acertadas a la primera`,
  summaryNote: 'Este resumen se calcula en el dispositivo; no se envía a ninguna parte.',
};
