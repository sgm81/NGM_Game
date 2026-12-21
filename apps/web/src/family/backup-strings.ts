import type { BackupErrorCode } from '../storage/backup';

/** Text of the «Copia de seguridad» section of the family panel (add-data-backup). Spanish, plain words. */
export const backupText = {
  title: 'Copia de seguridad',
  intro:
    'Todo lo que ha hecho el niño vive solo en este dispositivo: si se borran los datos del navegador, se pierde. Guarda una copia en un archivo y restáurala aquí o en otro dispositivo. Nada se envía por internet.',
  noStorage: 'Este navegador no guarda datos en el dispositivo, así que no hay nada que copiar ni dónde restaurar.',

  saveTitle: 'Guardar copia',
  saveHelp: 'Crea un archivo con la práctica, las estrellas, el camerino, los retos y los mensajes. Guárdalo en un lugar seguro: no está cifrado.',
  save: 'Guardar copia',
  saving: 'Preparando la copia…',
  saved: (name: string) => `Copia guardada: ${name}.`,
  shared: (name: string) => `Copia compartida: ${name}.`,
  saveFailed: 'No se ha podido preparar la copia. Los datos del dispositivo siguen igual.',

  lastCopy: (day: string) => `Última copia: ${day}.`,
  noCopy: 'Todavía no hay ninguna copia guardada desde este dispositivo.',
  remindNone: 'Hay práctica registrada y ninguna copia. Conviene guardar una.',
  remindOld: (days: number) => `La última copia tiene ${days} días. Conviene guardar una nueva.`,

  restoreTitle: 'Restaurar copia',
  restoreHelp: 'Elige un archivo de copia de Nubo. Antes de cambiar nada verás un resumen y tendrás que confirmar.',
  fileLabel: 'Archivo de copia (.json)',
  reading: 'Comprobando el archivo…',
  blocked: 'Hay una actividad o un diagnóstico a medias. Termínalo antes de restaurar una copia, para no mezclar datos.',

  summaryTitle: 'Resumen de la copia',
  summaryDate: 'Guardada el',
  summaryActivities: 'Actividades completadas',
  summaryStars: 'Estrellas',
  summaryRecords: 'Registros',
  replaceWarning: 'Restaurar REEMPLAZA todos los datos actuales de este dispositivo por los de la copia. No se puede deshacer.',
  confirm: 'Sí, reemplazar los datos de este dispositivo',
  cancel: 'Cancelar',
  restoring: 'Restaurando…',
  restored: 'La copia se ha restaurado.',
  restoreFailed: 'No se ha podido restaurar. Los datos del dispositivo siguen igual.',
  cancelled: 'No se ha cambiado nada.',

  errors: {
    'too-big': 'El archivo es demasiado grande para ser una copia de Nubo.',
    'not-json': 'El archivo no se puede leer: está incompleto o no es una copia de Nubo.',
    format: 'Este archivo no es una copia de Nubo.',
    'format-version': 'Este archivo tiene un formato de copia que esta versión de Nubo no conoce.',
    'db-version-newer': 'Esta copia viene de una versión más nueva de Nubo. Actualiza la aplicación y vuelve a intentarlo.',
    'db-version': 'La versión de los datos de este archivo no es válida.',
    date: 'La fecha del archivo no es válida.',
    structure: 'El archivo está dañado: su estructura no es válida.',
    checksum: 'El archivo está dañado o se ha modificado: no coincide su comprobación.',
    stores: 'El archivo no tiene los datos que esta versión espera.',
    records: 'El archivo contiene registros no válidos o repetidos.',
    'unsupported-store': 'Hay datos de un tipo que la copia todavía no admite.',
    blocked: 'Hay una actividad o un diagnóstico a medias. Termínalo antes de restaurar una copia, para no mezclar datos.',
    failed: 'No se ha podido restaurar. Los datos del dispositivo siguen igual.',
  } satisfies Record<BackupErrorCode, string>,
} as const;
