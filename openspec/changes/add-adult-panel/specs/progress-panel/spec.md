# progress-panel Specification

## Purpose

Muestra a la familia, en solo lectura, la evolución de la niña por habilidad y objetivo, con estados que no se confunden entre sí y con el motivo de cada decisión de la adaptación.

## ADDED Requirements

### Requirement: Progreso agrupado por habilidad
La sección «Progreso» SHALL agrupar los objetivos definidos por habilidad (contar, comparar, sumar) en el orden de nivel, y SHALL mostrar el resumen de objetivos consolidados sobre objetivos definidos con ambos números y su porcentaje, calculado desde todos los intentos de práctica. (RF10)

#### Scenario: Resumen con denominador
- **GIVEN** contar 1 y sumar 1 consolidados
- **WHEN** se abre «Progreso»
- **THEN** se lee «2 de 6 objetivos consolidados» y 33 %, y cada habilidad muestra sus dos niveles

### Requirement: Sin evaluar se distingue de rendimiento bajo
Cada objetivo SHALL mostrar su estado como una etiqueta con icono y texto («Sin evaluar», «En práctica», «Rendimiento bajo», «Consolidado») con formas distintas, de modo que «Sin evaluar» nunca se confunda con «Rendimiento bajo» sin depender del color. (RF10)

#### Scenario: Sin evaluar frente a bajo
- **GIVEN** una niña sin respuestas de comparar 2 y con una ventana de comparar 1 con 1 acierto
- **WHEN** se abre «Progreso»
- **THEN** comparar 2 muestra «Sin evaluar» y comparar 1 muestra «Rendimiento bajo», con iconos y textos distintos

### Requirement: Detalle de cada objetivo
Cada objetivo SHALL mostrar su número de respuestas, los aciertos al primer intento, la fecha de la última práctica en hora local y la última decisión con su motivo en castellano. Si aún no hay práctica o decisión SHALL decirlo con un texto explícito en lugar de dejar el espacio vacío. (RF10)

#### Scenario: Detalle tras una ventana cerrada
- **GIVEN** una ventana cerrada de contar 1 con 4 aciertos
- **WHEN** se abre «Progreso»
- **THEN** contar 1 muestra 5 respuestas, 4 aciertos, la fecha de la última práctica y el motivo de la decisión «consolidado»

#### Scenario: Objetivo sin práctica
- **WHEN** un objetivo no tiene respuestas
- **THEN** muestra 0 respuestas, «Sin práctica todavía» y «Aún no hay decisión»

### Requirement: Finalizar una actividad actualiza las competencias trabajadas
Al abrir el panel después de terminar una actividad, los objetivos trabajados SHALL reflejar sus respuestas, y las cifras SHALL coincidir con las del progreso recalculado desde los intentos. (RF10, RF08)

#### Scenario: Actividad terminada
- **GIVEN** una actividad terminada con respuestas de contar 1 y comparar 1
- **WHEN** se abre «Progreso»
- **THEN** esos objetivos muestran las respuestas dadas y los demás siguen en cero

### Requirement: Diagnóstico inicial visible
«Progreso» SHALL mostrar la colocación del diagnóstico inicial por habilidad con su motivo, o indicar que todavía no se ha hecho. El panel NO SHALL permitir repetirlo en esta versión. (RF04)

#### Scenario: Con diagnóstico
- **GIVEN** un diagnóstico completado
- **WHEN** se abre «Progreso»
- **THEN** cada habilidad con respuestas muestra su objetivo de partida y el motivo de la colocación

#### Scenario: Sin diagnóstico
- **WHEN** no hay diagnóstico completado
- **THEN** se lee «Todavía no se ha hecho el diagnóstico inicial»

### Requirement: Solo lectura, accesible y sin conexión
El panel SHALL ser de solo lectura, sin controles que modifiquen datos, SHALL poder usarse con teclado y lector de pantalla (tablas con título y cabeceras, estados con texto), SHALL usar la variante adulta sobria de los tokens, SHALL ser legible en 1280×800 y 820×1180 y SHALL funcionar sin conexión una vez instalada la aplicación. (RF10)

#### Scenario: Sin conexión
- **GIVEN** la aplicación ya cargada y sin red
- **WHEN** se abre el panel y se contesta la pregunta
- **THEN** «Progreso» y «Calendario» se muestran con los datos locales

#### Scenario: Pantallas de escritorio y tableta
- **WHEN** se abre «Progreso» a 1280×800 y a 820×1180
- **THEN** no hay desbordamiento horizontal de la página y cada objetivo sigue mostrando estado y detalle
