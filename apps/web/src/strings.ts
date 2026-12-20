/** All visible text, in one place so the language can be switched later (RF11). Tone: gentle fairy tale. */
export const strings = {
  appName: 'Nubo',
  loadingApp: 'Despertando la magia…',
  // Gender-neutral on purpose, and it must not contain "Nubo": the smoke test looks up the
  // heading named "Nubo" by substring, and a second match would break it.
  welcomeTitle: '¡Hola!',
  welcomeText: 'Vamos a jugar con las estrellas del cielo.',
  start: 'Empezar',
  loadingExercise: 'Preparando la magia…',
  loadFailed: 'La magia se ha despistado un momento.',
  retry: 'Probar otra vez',
  pause: 'Pausa',
  paused: 'Descansamos un ratito',
  resume: 'Continuar',
  welcomeBack: '¡Hola de nuevo! Tu aventura te espera.',
  pageHidden: 'Las estrellas esperan. Vuelve a esta pestaña para seguir.',
  timeLabel: 'Camino de estrellas',
  remaining: 'Quedan',
  correct: '¡Magia!',
  /** Gentle encouragement that also tells the right answer (RF07: never punishment). */
  incorrect: (answer: string) => `¡Casi! Era el ${answer}. ¡Vamos con otro!`,
  /** The two sentences of `incorrect`, so the screen can put each on its own line. */
  incorrectParts: (answer: string) => [`¡Casi! Era el ${answer}.`, '¡Vamos con otro!'] as const,
  groupName: { left: 'grupo de la izquierda', right: 'grupo de la derecha' },
  listenAgain: 'Escuchar otra vez',
  soundOn: 'Sonido: sí',
  soundOff: 'Sonido: no',
  optionCorrect: 'Respuesta correcta',
  optionSolution: 'Esta era la respuesta',
  optionWrong: 'Lo intentamos otra vez',
  finished: '¡Actividad completada!',
  finishedText: 'Las estrellas brillan gracias a ti.',
  answered: 'Ejercicios contestados',
  startAnother: 'Empezar otra',
  unsaved: 'Guardando tu aventura… Lo intentamos de nuevo.',
  notPersistent: 'Este navegador no puede guardar tu aventura: si recargas, empezaremos de nuevo.',
} as const;
