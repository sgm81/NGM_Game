import type { Slot } from '@nubo/points-engine';

/** Text of the dressing room and the stars, for the child. Tone: gentle fairy tale, short, fit to be read aloud. */
export const wardrobe = {
  link: 'Camerino',
  linkLabel: 'Ir al camerino',
  title: 'Camerino',
  back: 'Volver',
  backLabel: 'Volver a la pantalla de antes',
  balance: (n: number) => `${n} ${n === 1 ? 'estrella' : 'estrellas'}`,
  balanceLabel: (n: number) => `Tienes ${n} ${n === 1 ? 'estrella' : 'estrellas'}`,
  intro: 'Elige cómo van vestidos tu bailarina y Nubo.',
  ballerinaTitle: 'Tu bailarina',
  nuboTitle: 'Nubo',
  slotTitle: {
    tutu: 'Tutús',
    hair: 'Para el pelo',
    slippers: 'Zapatillas',
    bow: 'Lazos',
    crown: 'Adornos',
  } satisfies Record<Slot, string>,
  worn: 'Puesto',
  owned: 'Tuyo',
  price: (n: number) => `${n}`,
  cardLabel: (name: string, state: 'worn' | 'owned' | 'buy', price: number) =>
    state === 'worn'
      ? `${name}. Lo llevas puesto. Pulsa para quitarlo.`
      : state === 'owned'
        ? `${name}. Es tuyo. Pulsa para ponértelo.`
        : `${name}. Cuesta ${price} ${price === 1 ? 'estrella' : 'estrellas'}. Pulsa para conseguirlo.`,
  bought: (name: string) => `¡Conseguido! Ahora llevas: ${name}.`,
  puton: (name: string) => `¡Qué guapa! Te has puesto: ${name}.`,
  takenoff: (name: string) => `Has guardado: ${name}.`,
  /** Not enough stars. Never an error: a kind nudge that also says how many are missing (RF15). */
  missing: (missing: number) =>
    `Aún te faltan ${missing} ${missing === 1 ? 'estrella' : 'estrellas'}. ¡Con otra actividad lo consigues!`,
  alreadyOwned: 'Ya lo tienes. ¡Está en tu camerino!',
  trouble: 'La magia se ha despistado un momento. Prueba otra vez.',
  loading: 'Abriendo el camerino…',

  earned: (n: number) => `Has ganado ${n} ${n === 1 ? 'estrella' : 'estrellas'}.`,
  haveNow: (n: number) => `Ahora tienes ${n} ${n === 1 ? 'estrella' : 'estrellas'}.`,
  loadFailed: 'No se han podido leer tus estrellas.',
} as const;

/** Text of the «Estrellas» section of the family panel (adult variant). */
export const starsPanel = {
  title: 'Estrellas',
  balance: 'Saldo actual',
  balanceValue: (n: number) => `${n} ${n === 1 ? 'estrella' : 'estrellas'}`,
  intro: 'Las estrellas se ganan al practicar (nunca se pierden por fallar) y se gastan en el camerino. Solo lectura.',
  caption: 'Movimientos de estrellas, del más reciente al más antiguo',
  colDay: 'Día',
  colConcept: 'Concepto',
  colChange: 'Variación',
  colBalance: 'Saldo',
  empty: 'Todavía no hay movimientos: aparecerán cuando se practique una actividad.',
  rule:
    'Regla de ganancia (pendiente de revisión pedagógica): 1 estrella por ejercicio respondido, 1 más por acierto a la primera y 5 por completar una actividad de 10 minutos. El diagnóstico no da estrellas.',
  gain: (n: number) => `+${n}`,
  spend: (n: number) => `−${Math.abs(n)}`,
  gainText: 'ganada',
  spendText: 'gastada',
} as const;
