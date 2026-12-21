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
  {
    objective: 'subtraction-1',
    title: 'Restar quitando (hasta 5)',
    practises: 'Entender que restar es quitar: partir de un grupo que se ve, ver cuántos se van y contar los que quedan.',
    helpAtHome: [
      'Con piezas, galletas o dedos, formad un grupo, apartad algunos y preguntad «¿cuántos quedan?». Dejad que los cuente ella.',
      'Inventad historias breves: «Había cinco globos y se vuelan dos…». Mover los objetos mientras habláis ayuda a ver la resta.',
      'Cuando acierte, comprobadlo juntas volviendo a juntar lo que apartasteis: al final deben estar todos.',
    ],
    watchFor: 'Si contesta cuántos se fueron en vez de cuántos quedan, repetid la pregunta señalando solo los que se quedan. Es una confusión muy común y se corrige con práctica.',
  },
  {
    objective: 'subtraction-2',
    title: 'Restar quitando (hasta 10)',
    practises: 'Restar con grupos de hasta diez, imaginando los objetos que se han ido, que aquí solo se ven desvanecidos.',
    helpAtHome: [
      'Usad las dos manos: mostrad ocho dedos, bajad tres y contad los que quedan arriba.',
      'Jugad a «la bolsa»: sacad algunas piezas de un grupo y preguntad cuántas quedan sin volver a contar todas desde el principio.',
      'Hablad de la vida diaria: «Teníamos diez uvas y te has comido cuatro, ¿cuántas hay en el plato?».',
    ],
    watchFor: 'Si se pierde con grupos de siete u ocho, volved a cantidades pequeñas y subid poco a poco. Contar bien los que quedan es más importante que ir rápido.',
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
