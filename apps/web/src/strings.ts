/** All visible text, in one place so the language can be switched later (RF11). Tone: gentle fairy tale. */
/** Article of the answer in a correction: «el», «la», or none (`null`) for a word or a syllable of the reading skills. */
const article = (feminine: boolean | null): string => (feminine === null ? '' : feminine ? 'la ' : 'el ');

export const strings = {
  appName: 'Nubo',
  loadingApp: 'Despertando la magia…',
  // Gender-neutral on purpose, and it must not contain "Nubo": the smoke test looks up the
  // heading named "Nubo" by substring, and a second match would break it.
  welcomeTitle: '¡Hola!',
  welcomeText: '¡Empieza la función! Vamos a jugar en el circo.',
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
  incorrect: (answer: string, feminine: boolean | null = false) => `¡Casi! Era ${article(feminine)}${answer}. ¡Vamos con otro!`,
  /** The two sentences of `incorrect`, so the screen can put each on its own line. */
  incorrectParts: (answer: string, feminine: boolean | null = false) => [`¡Casi! Era ${article(feminine)}${answer}.`, '¡Vamos con otro!'] as const,
  groupName: { left: 'grupo de la izquierda', right: 'grupo de la derecha' },
  listenAgain: 'Escuchar otra vez',
  soundOn: 'Sonido: sí',
  soundOff: 'Sonido: no',
  /** Answering: choose, then confirm (RF20), and the on-screen keypad (RF07). */
  confirm: '¡Listo!',
  optionSelected: 'Elegida',
  /** A stimulus shown only briefly (RF21): the veil, and the button that shows it again as help (RF22). */
  stimulusCovered: 'Los objetos están tapados',
  replay: 'Volver a ver',
  keypadDisplay: 'Número escrito',
  keypadEmpty: 'ninguno',
  keypadDelete: 'Borrar',
  keypadDigit: (digit: number) => `Número ${digit}`,
  optionCorrect: 'Respuesta correcta',
  optionSolution: 'Esta era la respuesta',
  optionWrong: 'Lo intentamos otra vez',
  finished: '¡Actividad completada!',
  finishedText: 'Las estrellas brillan gracias a ti.',
  answered: 'Ejercicios contestados',
  startAnother: 'Empezar otra',
  unsaved: 'Guardando tu aventura… Lo intentamos de nuevo.',
  /** Initial assessment (RF04). The title and text read together say the same as the spoken welcome. */
  assessmentTitle: '¡Vamos a conocernos!',
  assessmentText: 'Te voy a enseñar unos dibujos. Tú me dices cuántos hay.',
  assessmentStart: 'Empezar',
  assessmentListen: 'Escuchar',
  /** Neutral thanks after every answer, right or wrong: the same text in both cases. */
  assessmentThanks: '¡Gracias!',
  assessmentNext: '¡Vamos con otro!',
  assessmentProgress: (answered: number, total: number) => `Ejercicio ${Math.min(answered + 1, total)} de ${total}`,
  assessmentDoneTitle: '¡Ya nos conocemos!',
  assessmentDoneText: 'Ahora vamos a jugar.',
  assessmentContinue: 'Jugar',
  notPersistent: 'Este navegador no puede guardar tu aventura: si recargas, empezaremos de nuevo.',
} as const;
