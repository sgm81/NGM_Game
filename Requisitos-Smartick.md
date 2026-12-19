# Plataforma de aprendizaje adaptativo · Requisitos funcionales

Revisión de Smartick en Chrome · 19 de diciembre de 2026 · Versión 2

**Objetivo** — Permitir que un niño practique de forma autónoma y que su familia entienda qué ha trabajado, qué domina y qué le conviene practicar después. El primer entregable debería demostrar que una respuesta del alumno cambia la siguiente actividad y queda reflejada en el panel familiar.

**Decisiones de producto** — Cada actividad dura **10 minutos de práctica activa**. Los ejercicios se generan automáticamente durante la actividad. El número de preguntas depende del ritmo de cada alumno. Estas reglas corresponden a Nubo.

**Alcance de la revisión** — [Selector familiar](https://www.smartick.es/login.html#/), área de padres, bienvenida y [ejercicios del alumno](https://www.smartick.es/student/exercise.html). En la segunda visita se enviaron respuestas de prueba con aciertos y errores. Se dejó la sesión en pausa. Esos resultados no representan el nivel de un niño.

## 1. Recorridos y diseño

| Vista observada | Composición y comportamiento |
|---|---|
| Selector familiar | Cabecera blanca de unos 72 px, línea azul, contenido centrado de unos 1.000 px en una ventana de 1.512 × 682. Marca a la izquierda, teléfono, WhatsApp, cuenta desplegable, edición, ayuda y salida a la derecha. Fondo azul muy claro e ilustración inferior. |
| Tarjeta infantil | Unos 200 × 255 px, esquinas redondeadas, sombra suave, franja naranja de prueba, avatar circular, alias, dos indicadores de sesiones del día y botón Entrar. Los dos círculos visibles no permiten deducir un límite diario. |
| Acceso adulto | Botón independiente arriba a la derecha. Abre menú con inicio, perfil, suscripciones, recursos, opción de exigir contraseña y descuentos por recomendación. |
| Panel del tutor | Barra lateral azul con sección activa y submenú de alumno. Selector de alumno con avatar y flechas sobre el contenido. En Inicio hay tarjetas familiares, alta de alumno, acceso al historial, entrada como alumno y catálogo de programas. |
| Evolución | Pestañas por materia. Rejilla de tarjetas con ilustración, barra, porcentaje y nombre. Al abrir Lectura apareció un bloqueo con opción de ampliar el plan. En una implementación propia, ofrecer también una salida visible y restaurar el foco. |
| Bienvenida del alumno | Panel azul de unos 1.000 px, saludo, explicación personalizada, advertencia a los padres para que el niño responda solo y una acción naranja de confirmación. Ilustración inferior. Durante la carga aparecen sonido y teclado en pantalla. |

Las medidas son aproximaciones de escritorio. Para una versión propia, usar identidad, ilustraciones, voces y materiales originales. Mantener el contraste entre el panel adulto, con varias opciones simultáneas, y la pantalla infantil, con una sola decisión principal.

## 2. Requisitos y pruebas de aceptación

**Base** — U indica una petición del usuario. O indica una función visible en Chrome. D indica una descripción pública del proveedor. P identifica una propuesta de implementación. Las pruebas son criterios para el nuevo producto. No se han ejecutado sobre Smartick.

**Prioridad** — P0 permite validar el recorrido principal. P1 amplía el seguimiento y la motivación. P2 cubre funciones sociales, comerciales y de soporte.

| ID | Base | Prioridad | Requisito | Prueba de aceptación propuesta |
|---|---|---|---|---|
| RF01 | O/P | P0 | Separar familia, tutor y alumno. Permitir varios alumnos y proteger el acceso adulto. | Con dos perfiles, cambiar de alumno reemplaza calendario, progreso y saldo. Si se exige contraseña, una ruta directa también la solicita. |
| RF02 | O | P0 | Mostrar avatar, alias, estado de prueba o plan y actividad de hoy. | Volver tras una sesión actualiza únicamente la tarjeta correspondiente. |
| RF03 | O/P | P0 | Comprobar el acceso por alumno y programa. | Un programa bloqueado informa del motivo y permite volver sin crear sesión ni modificar el plan. |
| RF04 | O/P | P0 | Presentar la evaluación inicial y obtener un nivel de partida por habilidad. | Abrir la bienvenida y volver no registra intentos. Tras finalizar el diagnóstico, la próxima entrada ofrece práctica. |
| RF05 | U/P | P0 | Cada actividad dura 10 minutos activos, con corrección inmediata por ejercicio. | A los 600 segundos se cierra una sola vez. Una pausa en 04:00 deja 06:00 disponibles. |
| RF06 | D/P | P0 | Adaptar dificultad y repasos a las respuestas. | Dos secuencias de resultados distintas sobre la misma habilidad producen decisiones distintas y explicables. |
| RF07 | O/P | P0 | Admitir ratón, tacto, sonido repetible y teclado en pantalla. | Un niño puede completar una actividad de conteo sin leer instrucciones ni usar teclado físico. |
| RF08 | P | P0 | Guardar y reanudar el trabajo. | Una recarga recupera la última pregunta pendiente. Un doble clic o reintento de red no duplica el intento. |
| RF09 | O/P | P0 | Mostrar calendario mensual y semana de lunes a domingo, con detalle diario. | El día pendiente se distingue del completado. Al seleccionar un día se ven programa, duración, intentos y aciertos. El detalle se propone porque no había sesiones. |
| RF10 | O/P | P0 | Desglosar evolución por programa y competencia. | Finalizar una sesión actualiza las competencias trabajadas. Diferenciar sin evaluar de rendimiento bajo. |
| RF11 | O | P1 | Configurar idioma, acceso libre a programas activos, días de acceso al mundo virtual, Pozo, Club Social y avisos de resultados. | Al deshabilitar una función queda inaccesible para ese alumno sin afectar a los demás. |
| RF12 | O/P | P1 | Invitar a un tutor secundario para consultar resultados. | Una invitación aceptada da acceso solo al alumno vinculado. Revocar el vínculo elimina ese acceso. |
| RF13 | O | P1 | Crear retos por días de práctica o puntos, con mensaje, fecha límite opcional y vista previa. | Un reto de tres días avanza una sola vez por fecha aunque se hagan dos sesiones. Mostrar fecha, texto, estado, progreso y acciones. |
| RF14 | O | P1 | Programar mensajes motivadores con fecha de fin. | El alumno ve el mensaje durante su vigencia. El tutor puede consultar su estado y vencimiento. |
| RF15 | O/D | P1 | Registrar puntos ganados y gastados, y permitir personalización con el saldo. | Cada movimiento muestra día, concepto, variación y saldo resultante. Una compra sin saldo suficiente no se registra. |
| RF16 | O | P1 | Agrupar diplomas y recursos por materia. | El tutor cambia de materia y consulta sus hitos o tutoriales. Quedan por definir los umbrales de entrega. |
| RF17 | O/D | P2 | Ofrecer un entorno posterior a la práctica y un buzón de dudas moderado. | El buzón exige permiso y un punto disponible. Si falla el envío, no hay cargo. La respuesta se vincula a la consulta. |
| RF18 | O/P | P2 | Gestionar prueba, planes, catálogo, recomendaciones, ayuda y cierre de sesión. | Al vencer un permiso se bloquea el programa y se conserva el historial. No se activa una compra desde la vista infantil. |
| RF19 | U/P | P0 | Generar automáticamente cada ejercicio según habilidad, nivel e historial. | Si se resuelven tres preguntas en un minuto, se genera la cuarta. La actividad continúa hasta cumplir el tiempo. |
| RF20 | O/P | P0 | Separar presentación, selección, envío y corrección. | Se puede cambiar la selección antes del envío. Una doble pulsación registra un único intento. |
| RF21 | O/P | P0 | Admitir estímulos visibles, breves u ocultos y respuestas con imágenes, cifras o secuencias. | Guardar qué se mostró, cuánto tiempo y qué quedó oculto. Distinguir ejercicios con y sin apoyo visual en el informe. |
| RF22 | O/P | P0 | Pausar y recuperar el ejercicio y el tiempo restante. | Al volver se conserva la variante y se reanuda el reloj. Si se repite un estímulo oculto, marcar la repetición como ayuda. |

## 3. Contenido y motor pedagógico

En Evolución se observaron **11 áreas de Matemáticas** — conteo y cardinalidad, base diez, operaciones y pensamiento algebraico, fracciones, decimales, medición y datos, geometría, estadística y probabilidad, enteros, expresiones y ecuaciones, y lógica.

En Lectura se veían **7 áreas** tras el aviso de restricción — mecánica lectora, fluidez, comprensión, ortografía, memoria operativa, razonamiento crítico y gramática. La cuenta no permitió comprobar las actividades. También aparecían ofertas o accesos a Coding, Thinking, Chess Pro y Brain. Su funcionamiento queda fuera del alcance verificado.

### Lo observado en la segunda visita

| Mecánica | Prueba en Chrome | Regla propuesta para el generador de Nubo |
|---|---|---|
| Contar desplazamientos | Tras pulsar reproducción, siete personajes llegaron a un planeta y dos quedaron en las rocas. Se eligió una imagen con cinco dedos más dos entre cuatro opciones. | Elegir total T y cantidad desplazada M. Animar exactamente M objetos. Preguntar por los que llegan y representar M mediante manos o cifras. |
| Deducir cuántos quedan | De nueve personajes, seis saltaron. Se ocultó el grupo inicial y se eligió entre imágenes con tres o cuatro. | Calcular T − M. Poder cambiar la pregunta sin alterar la escena. Ocultar solo la zona relevante cuando proceda y mantener visibles los datos necesarios. |
| Comparar cantidades | En tres rondas aparecieron flores, lunas y cohetes. Las cartas se mostraron brevemente y se taparon. Se seleccionó una carta y se confirmó. | Variar posiciones, tamaños, lado correcto y diferencia entre cantidades. Comenzar con ambas cartas visibles y añadir memoria visual como parámetro independiente. |
| Banda numérica | Se mostró un 1 grande y se marcó su casilla entre 1 y 5. Un marco indicó la selección. | Generar un intervalo ordenado y un objetivo incluido una sola vez. Ampliar gradualmente el rango. |
| Unir puntos | Se pulsaron puntos del 1 al 5. Aparecieron segmentos y dibujos de una porción de pizza y una casa. Hubo señales de error al enviar. No se pudo aislar el motivo. | Escoger una silueta original, numerar vértices en orden y validar la secuencia. Resaltar el inicio, permitir deshacer y cerrar automáticamente el contorno al final. Evitar envíos durante la animación. |
| Equivalencia de cantidades | Se giró una carta temporal con una consigna sobre dedos y cinco opciones de uno a cinco rombos. Se pausó sin responder. | Construir estímulo y respuesta desde la misma cantidad. Cambiar la representación entre manos, objetos y cifras. |

**Corrección observada** — En una comparación se eligió la carta izquierda cuando ya estaba oculta. La web reveló ambas cartas y marcó 11 flores con una cruz y 17 con un visto bueno. Fue necesario pulsar una flecha para continuar. En las rondas acertadas de lunas y cohetes apareció una marca verde y se avanzó automáticamente. La pantalla de descanso ofreció volver, respirar o relajarse e indicó que quedaba una pausa más.

### Cómo se mide una actividad de Nubo

Una actividad es el bloque de práctica que el alumno inicia desde el menú. Un ejercicio es una pregunta dentro de ese bloque. Cada nueva actividad tiene su propio reloj. La barra infantil representa tiempo activo transcurrido, independientemente de los aciertos.

- El reloj arranca al presentar el primer ejercicio listo. Incluye observación, interacción y corrección. Se detiene en pausa, con la pestaña oculta o durante una carga bloqueante. Al volver, se recupera el tiempo acumulado.
- Al llegar a 10:00 se detiene la generación y se abre el resumen. Una respuesta enviada antes del límite se procesa una sola vez aunque la confirmación llegue después. Una pregunta pendiente queda sin evaluar y no reduce el porcentaje de aciertos.
- El resumen separa tiempo activo, ejercicios contestados, aciertos iniciales, correcciones y ayudas. La actividad termina por tiempo aunque el alumno complete pocas preguntas. Mostrar el resumen fuera del reloj.

### Cómo se generan los ejercicios

1. Elegir la habilidad y su nivel según el historial. Alternar plantillas compatibles con esa habilidad. Al comenzar, usar el nivel de partida del diagnóstico.
2. Generar los parámetros y calcular la solución antes de dibujar. Usar los mismos datos para la escena, la instrucción hablada, las opciones y la corrección. Por ejemplo, si hay ocho mariposas y vuelan tres, las respuestas posibles a las preguntas de salida y permanencia son tres y cinco, respectivamente.
3. Crear alternativas plausibles, distintas y dentro del rango. Comprobar que hay una sola respuesta válida, que ningún objeto se superpone y que todos los controles caben en pantalla. Regenerar las variantes inválidas antes de mostrarlas.
4. Evitar repetir la misma combinación de plantilla, valores y consigna en los últimos cinco ejercicios si existen alternativas. Si se agotan, recuperar la menos reciente. Cambiar solo el color no cuenta como variante nueva.
5. Conservar la semilla, versión, parámetros, disposición de opciones y solución para reproducir cada intento. Una recarga recupera el mismo ejercicio. Tras la corrección se genera el siguiente con el resultado actualizado.

**Pruebas de aceptación** — Generar 100 variantes por plantilla y nivel y verificar de forma automática rangos, solución, opciones y ausencia de empates no previstos. Simular dos ritmos distintos con un reloj de prueba. Ambos deben acabar en 600 segundos activos con cantidades distintas de ejercicios. Interrumpir a los cuatro minutos, recargar y verificar que quedan seis. Probar también el envío justo antes del cierre y un ejercicio sin responder.

### Primera versión propuesta para 5 años

Empezar con conteo, comparación de cantidades y sumas visuales. Crear variantes mediante parámetros para que cada habilidad tenga varios ejemplos equivalentes.

| Actividad original | Interacción | Validación |
|---|---|---|
| Contar de 1 a 5 y después hasta 10 | Escuchar la consigna, contar objetos y tocar un número | El valor elegido coincide con la cantidad. Variar posiciones sin solapar objetos. |
| Comparar dos grupos | Tocar el grupo con más elementos | Generar cantidades distintas hasta introducir explícitamente la igualdad. |
| Sumar con apoyo visual | Unir dos grupos y elegir el total | Mantener el total dentro del rango dominado. Permitir seleccionar con dos toques como alternativa al arrastre. |

**Regla inicial propuesta para prototipo** — Registrar cinco respuestas independientes por habilidad y nivel. Con cuatro o cinco aciertos sin ayuda, probar el siguiente nivel. Con dos o tres, variar ejemplos al mismo nivel. Con cero o uno, presentar una explicación visual y recuperar un prerrequisito. Registrar el tiempo activo sin penalizar el uso del audio ni las pausas. Revisar estos umbrales con un especialista antes de usarlos para evaluar aprendizaje.

Separar el resultado del primer intento de las correcciones posteriores. Mostrar progreso como objetivos consolidados sobre objetivos definidos en el área, con el denominador visible. Por ejemplo, dominar dos de ocho objetivos equivale al 25 %, aunque la última sesión tenga un 90 % de aciertos. Esta fórmula es propia y requiere validación.

## 4. Datos y consistencia

| Entidad propuesta | Información mínima |
|---|---|
| Familia, tutor y vínculo | Identificador, rol, alumnos autorizados, estado de invitación y preferencias de aviso |
| Alumno y acceso | Alias, avatar, idioma, zona horaria, programa, vigencia y permisos familiares |
| Competencia y ejercicio | Programa, objetivo, prerrequisitos, nivel, versión de plantilla, semilla, parámetros, solución y recursos de audio |
| Sesión e intento | Alumno, programa, tipo, estado, inicio, fin, tiempo activo, instancia de ejercicio, respuesta, ayudas, orden y resultado |
| Progreso | Objetivo, nivel, evidencia, última práctica, próximo repaso y versión de la regla aplicada |
| Motivación | Reto, mensaje, vigencia, diploma, movimiento de puntos, saldo y referencia al evento de origen |

**Estados propuestos** — La bienvenida precede al diagnóstico. Diagnóstico y práctica admiten los estados en curso, pausada y completada. El cierre consolida resultados y genera un único evento por sesión para actualizar calendario, retos, puntos y avisos. Reprocesar el evento debe producir el mismo resultado. Usar la fecha local del alumno para el cómputo diario.

**Calidad** — Probar en PC y tableta, con teclado y pantalla táctil. Incluir foco visible, botones de al menos 44 × 44 píxeles CSS, señales distintas del color y opción de repetir la locución. Si falla la conexión, conservar la respuesta pendiente y mostrar el estado de sincronización. Restringir los datos por vínculo familiar y excluir nombres, correos y respuestas libres de la telemetría.

## 5. Orden de entrega y validación pendiente

1. **Primera demostración** — Usar dos alumnos ficticios, evaluar uno, practicar, interrumpir, reanudar y cerrar. Verificar el informe del tutor y que el otro perfil siga intacto.
2. **Seguimiento** — Incorporar retos, mensajes, saldo, diplomas, recursos y segundo tutor. Probar vencimientos y reintentos.
3. **Ampliación** — Incorporar otras materias, controles del entorno virtual, moderación y gestión comercial según el uso previsto.

Queda por verificar el final natural de la sesión, la reanudación, las ayudas y el saldo. Contrastar el resumen infantil con el detalle del tutor y el saldo. Quedan pendientes el acceso sin autenticar, recuperación de cuenta, compra, cancelación, comportamiento móvil y reglas exactas de desbloqueo. La interfaz por sí sola no revela el algoritmo interno.

### Fuentes públicas complementarias

- [Metodología de Smartick](https://www.smartick.es/blog/padres-y-profesores/educacion/metodologia-de-smartick-que-aprenden/) — duración, adaptación y corrección.
- [Descripción del método](https://f2.smartick.es/blog/sobre-smartick/que-es-smartick/) — señales utilizadas para adaptar las actividades.
- [Informe sobre discalculia, apéndice 4](https://www.smartick.es/blog/wp-content/uploads/2024/12/DISCALCULIA_REPORT-2024.pdf#page=6) — puntos y personalización.

Estas publicaciones describen el producto en distintas fechas. La prueba parcial no permite determinar cómo Smartick genera o selecciona internamente sus ejercicios.
