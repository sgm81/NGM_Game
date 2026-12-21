/** Text of the diplomas for the child (short, fit to be read aloud) and for the adult (sober). RF16. */
export const diplomas = {
  link: 'Mis diplomas',
  linkLabel: (count: number) => `Mis diplomas. Tienes ${count} ${count === 1 ? 'diploma' : 'diplomas'}.`,
  title: 'Mis diplomas',
  back: 'Volver',
  backLabel: 'Volver a la pantalla de antes',
  loading: 'Abriendo tus diplomas…',
  loadFailed: 'No se han podido leer tus diplomas.',
  earnedLabel: (name: string) => `${name}. ¡Lo conseguiste!`,
  pendingLabel: 'Un diploma por conseguir.',
  newTitle: '¡Diploma nuevo!',
  newOne: '¡Tienes un diploma nuevo!',
  newMany: (n: number) => `¡Tienes ${n} diplomas nuevos!`,
  count: (earned: number, total: number) => `${earned} de ${total}`,
} as const;

export const diplomasPanel = {
  titleDiplomas: 'Diplomas',
  titleResources: 'Recursos',
  subjects: 'Materia',
  summary: (earned: number, total: number) => `${earned} de ${total} diplomas`,
  intro:
    'Los diplomas reconocen el esfuerzo: se calculan siempre desde la práctica guardada en este dispositivo y se ganan una sola vez. Los requisitos son una propuesta provisional pendiente de revisión pedagógica. Solo lectura.',
  earned: 'Conseguido',
  pending: 'Pendiente',
  earnedOn: (date: string) => `Conseguido el ${date}`,
  progress: (current: number, target: number) => `Avance: ${current} de ${target}`,
  caption: 'Diplomas de la materia',
  colDiploma: 'Diploma',
  colStatus: 'Estado',
  colRule: 'Cómo se consigue',
  resourcesIntro:
    'Guías breves para acompañar la práctica en casa. Son textos propios de Nubo, sin enlaces externos, y están pendientes de revisión pedagógica.',
  objectiveGuides: 'Por objetivo',
  generalGuides: 'Guías generales',
  practises: 'Qué practica',
  help: 'Cómo ayudar en casa',
  watch: 'Qué observar',
  noSubjects: 'No hay materias disponibles.',
  loading: 'Cargando los datos de este dispositivo…',
} as const;
