import type { GeneralGuide, ObjectiveGuide } from './types';

/** Written guidance for the adult (RF16). Original text; no links and no third-party content. */
export const MATHS_GUIDES: readonly ObjectiveGuide[] = [
  {
    objective: 'counting-1',
    title: 'Contar hasta 5',
    practises: 'Contar objetos uno a uno, tocando cada uno una sola vez, y decir cuántos hay en total. Es la base de todo lo demás.',
    helpAtHome: [
      'Contad juntos cosas del día a día: cubiertos en la mesa, zapatos en la puerta, dedos de una mano.',
      'Pedidle que señale cada objeto al contarlo. Si se salta uno, empezad de nuevo sin regañar.',
      'Después de contar, preguntad «¿cuántos hay?»: el último número que dice es el total.',
    ],
    watchFor: 'Si cuenta bien pero responde con el último número que ha tocado sin pensar, o si cambia el total al recolocar los objetos, conviene repetir con cantidades pequeñas.',
  },
  {
    objective: 'counting-2',
    title: 'Contar hasta 10',
    practises: 'Contar grupos algo mayores sin perder la cuenta, organizando lo que ya ha contado.',
    helpAtHome: [
      'Colocad los objetos en fila o en grupos de cinco: es más fácil no repetir ni saltarse ninguno.',
      'Contad cosas que se pueden mover y apartad cada una al contarla.',
      'Cantad o recitad la serie del uno al diez antes de empezar a contar objetos.',
    ],
    watchFor: 'Es normal que se confunda a partir del siete u ocho. Si ocurre a menudo, practicad con hasta seis y subid poco a poco.',
  },
  {
    objective: 'comparison-1',
    title: 'Comparar cantidades pequeñas',
    practises: 'Decidir en qué grupo hay más cuando las cantidades son pequeñas y muy distintas.',
    helpAtHome: [
      'Repartid dos montones de piezas y preguntad «¿dónde hay más?». Después contadlos para comprobarlo.',
      'Emparejad los objetos de uno en uno entre los dos grupos: el que sobra es el que tiene más.',
      'Usad palabras como «más», «menos» e «igual» al hablar de la merienda o los juguetes.',
    ],
    watchFor: 'Si elige el grupo que ocupa más espacio aunque tenga menos elementos, animadle a contar en vez de fijarse en el tamaño.',
  },
  {
    objective: 'comparison-2',
    title: 'Comparar cantidades parecidas',
    practises: 'Comparar grupos con poca diferencia, donde ya no basta con mirar: hay que contar.',
    helpAtHome: [
      'Haced dos filas con una diferencia de uno o dos objetos y dejad que averigüe cuál tiene más.',
      'Variad la colocación: juntos, separados, en filas o esparcidos, y comprobad que el resultado no cambia.',
      'Si duda, proponedle contar cada grupo en voz alta.',
    ],
    watchFor: 'Si falla solo cuando la diferencia es de uno, es una señal normal de que está aprendiendo a contar con más cuidado.',
  },
  {
    objective: 'addition-1',
    title: 'Sumas con apoyo visual (hasta 5)',
    practises: 'Juntar dos grupos pequeños y averiguar cuántos hay en total, viendo los objetos.',
    helpAtHome: [
      'Con piezas o dedos, formad un grupo, añadid otro y contad todo desde el principio.',
      'Contad en voz alta: «dos y tres… uno, dos, tres, cuatro, cinco».',
      'Inventad historias breves: «Tienes dos globos y te regalan uno más, ¿cuántos tienes?».',
    ],
    watchFor: 'Al principio es normal contar todo desde el uno. No hace falta adelantarle trucos: llegará a seguir contando desde el primer grupo por sí misma.',
  },
  {
    objective: 'addition-2',
    title: 'Sumas con apoyo visual (hasta 10)',
    practises: 'Sumar grupos mayores, con totales de hasta diez, apoyándose en lo que ve.',
    helpAtHome: [
      'Usad las dos manos: cada dedo es una unidad y el total se ve al momento.',
      'Probad a tapar uno de los grupos y preguntad cuántos había en cada parte.',
      'Jugad a «formar el diez»: dado un grupo, cuántos faltan para llegar a diez.',
    ],
    watchFor: 'Si el total le sale bien con objetos a la vista y mal de memoria, es lo esperado: mantened el apoyo visual un tiempo más.',
  },
  {
    objective: 'shapes-1',
    title: 'Reconocer formas: círculo, cuadrado, triángulo y rectángulo',
    practises: 'Saber cómo se llama cada forma básica y encontrarla entre otras, aunque cambie de tamaño o de color.',
    helpAtHome: [
      'Buscad formas por casa y por la calle: una pizza es un círculo, una ventana puede ser un rectángulo, un pañuelo doblado es un triángulo.',
      'Dibujad las cuatro formas juntas y pedidle que señale la que nombráis. Después cambiad los papeles: señaláis vosotros y ella dice el nombre.',
      'Recortad formas de papel de distintos colores y tamaños, y jugad a agruparlas por forma, no por color.',
    ],
    watchFor: 'Es muy común confundir el cuadrado con el rectángulo. Ayuda contar los lados juntos: el cuadrado tiene todos iguales y el rectángulo tiene dos largos y dos cortos.',
  },
  {
    objective: 'shapes-2',
    title: 'Formas aunque estén giradas o cambien de color',
    practises: 'Reconocer que una forma sigue siendo la misma aunque esté girada, sea grande o pequeña o tenga otro color, y encontrar la que es distinta entre varias.',
    helpAtHome: [
      'Girad una pieza cuadrada y preguntad «¿sigue siendo un cuadrado?». Dejad que la gire ella con las manos y compruebe que no cambia.',
      'Jugad a «la intrusa»: poned tres piezas de la misma forma y una distinta, de colores variados, y que encuentre la distinta.',
      'Buscad una forma en objetos distintos: un círculo en un plato, en una moneda y en una rueda.',
    ],
    watchFor: 'Un cuadrado muy girado se parece a un rombo y puede despistar. No es un error de comprensión: enseñadle a girar la pieza para verlo derecho.',
  },
  {
    objective: 'series-1',
    title: 'Series: ¿qué va después?',
    practises: 'Descubrir qué se repite en una fila de figuras que alternan (estrella, corazón, estrella, corazón…) y decir cuál viene a continuación.',
    helpAtHome: [
      'Montad filas con lo que tengáis a mano (garbanzos y lentejas, calcetines de dos colores, cubos) y dejad que ella adivine qué pieza sigue.',
      'Cread ritmos con el cuerpo: palmada, golpe en la rodilla, palmada, golpe en la rodilla… y que continúe la serie sin dejar de moverse.',
      'Pedidle que invente una serie para vosotros. Inventarla con una regla propia vale más que adivinar la nuestra.',
    ],
    watchFor: 'Si repite siempre la última pieza en vez de alternar, mirad la serie en voz alta con ella («una roja, una azul, una roja…») hasta que oiga el ritmo.',
  },
  {
    objective: 'series-2',
    title: 'Series más largas y piezas que faltan',
    practises: 'Reconocer patrones de tres piezas (dos iguales y una distinta, o tres distintas) y encontrar la pieza que falta en medio de la fila.',
    helpAtHome: [
      'Jugad a «la pieza escondida»: tapad una pieza de la fila con la mano y que adivine cuál hay debajo.',
      'Cantad el patrón al leerlo («rojo, azul, azul, rojo, azul, azul…»): oírlo ayuda a ver dónde empieza cada vuelta.',
      'Buscad patrones en la vida diaria: baldosas, rayas de una camiseta, collares, el orden de los días de la semana.',
    ],
    watchFor: 'Si falla al completar un hueco en medio pero acierta al continuar la fila, es normal: tiene que mirar a los dos lados. Animadla a leer la serie de izquierda a derecha, de principio a fin.',
  },
];

export const READING_GUIDES: readonly ObjectiveGuide[] = [
  {
    objective: 'letters-1',
    title: 'Las vocales: A, E, I, O, U',
    practises: 'Oír el nombre de una vocal y encontrarla entre otras letras mayúsculas. Es el primer paso para leer: saber qué letra es cuál.',
    helpAtHome: [
      'Buscad vocales en cosas de casa: la inicial de su nombre, un cartel, la portada de un cuento. Dejad que señale y diga cuál es.',
      'Cantad las cinco vocales despacio, «a, e, i, o, u», y haced un gesto distinto para cada una con la boca o con las manos.',
      'Formad letras con plastilina, cuerda o arena; tocar la forma ayuda a recordarla.',
    ],
    watchFor: 'Es muy habitual confundir la E con la U o la A con la O al principio. Si pasa, dejad solo dos letras a la vista y añadid la tercera cuando acierte con seguridad.',
  },
  {
    objective: 'letters-2',
    title: 'Vocales y consonantes frecuentes: M, P, S, L, T',
    practises: 'Reconocer, entre cuatro letras mayúsculas, la que se nombra, ahora también con las consonantes M (eme), P (pe), S (ese), L (ele) y T (te).',
    helpAtHome: [
      'Jugad a «la letra de hoy»: elegid una consonante y buscadla en el desayuno, en el paseo y en los carteles de la calle.',
      'Empezad por las letras de su nombre y el de la familia: son las que más le importan y las que antes recuerda.',
      'Decid el nombre de la letra («eme», «pe») y dejad que ella la dibuje con el dedo en el aire o en la espalda de quien juegue.',
    ],
    watchFor: 'La I, la L y la T se parecen por tener palos rectos. Si las confunde, dibujadlas juntas y fijaos en qué las distingue: la L tiene un pie, la T un sombrero y la I es solo un palito.',
  },
  {
    objective: 'sounds-1',
    title: 'Con qué sonido empieza una palabra',
    practises: 'Notar que dos palabras empiezan igual («sol» y «sopa») sin necesidad de leerlas. Es la conciencia fonológica, la base de leer y escribir.',
    helpAtHome: [
      'Jugad al «veo, veo» con el comienzo de las palabras: «veo una cosa que empieza como mesa».',
      'Buscad parejas de objetos de casa que empiecen igual: la luna y la lupa, la casa y la cama.',
      'Decid la palabra entera y alargad solo el principio: «sooool», «sooopa». No hace falta pronunciar sonidos sueltos.',
    ],
    watchFor: 'Si elige la palabra que rima o la que más le gusta en vez de la que empieza igual, decid las dos palabras despacio, una detrás de otra, y fijaos solo en el principio.',
  },
  {
    objective: 'sounds-2',
    title: 'Sílabas: qué trozo falta',
    practises: 'Partir una palabra en sílabas y encontrar la que falta («PA – TO»). Es un paso hacia leer palabras completas.',
    helpAtHome: [
      'Dad palmadas por sílabas: pa-to, lu-na, ca-sa. Que cuente con las manos cuántas tiene cada palabra.',
      'Decid una palabra dejando un hueco: «pa…» y que ella ponga el final.',
      'Escribid la palabra en un papel partida en sílabas, con una línea entre cada una, y leedla juntas con el dedo.',
    ],
    watchFor: 'Si completa con una sílaba que forma otra palabra que conoce, es buena señal de que está atenta al sonido. Decid despacio la palabra del dibujo para que la compare.',
  },
];

export const READING_GENERAL: readonly GeneralGuide[] = [
  {
    id: 'lectura-acompanar',
    title: 'Cómo acompañar la lectura inicial',
    paragraphs: [
      'A esta edad no se espera que lea palabras. Se trabaja lo de antes: conocer las letras mayúsculas por su nombre y oír cómo empiezan y cómo se parten las palabras.',
      'Leed cada día juntos un cuento en voz alta y señalad con el dedo lo que leéis. Hablar de las letras que aparecen en el día a día hace más que cualquier ejercicio.',
      'La voz de la aplicación solo dice palabras, sílabas y nombres de letra, nunca sonidos sueltos. Si queréis ayudar, hacedlo igual: decid la palabra entera y alargad el principio.',
    ],
  },
];

export const MATHS_GENERAL: readonly GeneralGuide[] = [
  {
    id: 'acompanar',
    title: 'Cómo acompañar una actividad',
    paragraphs: [
      'Cada actividad dura diez minutos de práctica real: el reloj se detiene en las pausas. Lo ideal es dejar que responda sola y estar cerca para animar, sin dar la respuesta.',
      'Si se equivoca, la aplicación le enseña la solución con calma. Celebrad el esfuerzo más que el acierto: practicar a diario, aunque sea poco, ayuda más que sesiones largas y espaciadas.',
      'Si está cansada, usad la pausa. Es mejor volver mañana que terminar frustrada.',
    ],
  },
  {
    id: 'estados',
    title: 'Cómo leer los estados y los diplomas',
    paragraphs: [
      '«Sin evaluar» significa que todavía no hay respuestas suficientes, no que lo haga mal. «Rendimiento bajo» indica que en la última ronda de cinco respuestas acertó pocas a la primera; la aplicación repasa un nivel anterior.',
      'Los diplomas son un reconocimiento: se ganan al consolidar un objetivo, al completar actividades y al practicar varios días seguidos. Sus requisitos son una propuesta provisional pendiente de revisión pedagógica; no son una evaluación.',
    ],
  },
];
