# subtraction-exercises Specification

## Purpose

Define el ejercicio de restar como «quitar» para niños de 5 años: qué se genera, cómo se valida, cómo se ve que se quitan objetos, cómo se oye y se responde. (RF19, RF07)

## ADDED Requirements

### Requirement: Restar quitando objetos en el nivel 1
El sistema SHALL generar en el nivel 1 de restar un minuendo de 2 a 5 objetos, todos visibles, de los que se quitan algunos (al menos 1 y quedando al menos 1), y SHALL preguntar cuántos quedan con 4 opciones numéricas. (RF19)

#### Scenario: Se quitan dos de cinco
- **GIVEN** un ejercicio de restar de nivel 1 con cinco objetos de los que se quitan dos
- **THEN** la solución es 3, hay 4 opciones distintas en 1..5 y los dos objetos quitados se ven tachados y atenuados

### Requirement: Restar hasta 10 con opciones o teclado en el nivel 2
El sistema SHALL generar en el nivel 2 un minuendo de 2 a 10 con los objetos quitados desvanecidos, y SHALL alternar al azar entre responder con opciones y con el teclado numérico en pantalla con la misma regla que sumar de nivel 2. El resultado SHALL NOT ser negativo ni cero. (RF19, RF21)

#### Scenario: Resultado siempre positivo
- **WHEN** se generan 100 ejercicios de restar de cada nivel
- **THEN** el resultado, igual al minuendo menos lo quitado, es al menos 1 y menor que el minuendo, y el nivel 2 usa opciones y teclado

### Requirement: Quitar se ve sin depender del movimiento
Los objetos que se quitan SHALL mostrarse en su sitio, atenuados (y con una cruz en el nivel 1), tras una animación suave que SHALL omitirse con `prefers-reduced-motion`; el estado final SHALL ser el mismo con o sin animación y no depender solo del color. Los objetos no SHALL solaparse ni salir de sus márgenes. (RF07, RF19)

#### Scenario: Movimiento reducido
- **GIVEN** un dispositivo con movimiento reducido
- **WHEN** se muestra un ejercicio de restar
- **THEN** los objetos quitados aparecen directamente atenuados, sin animación

### Requirement: Variantes de restar válidas y reproducibles
Cada variante de restar SHALL ser determinista por semilla y versión de plantilla, con la solución calculada de sus parámetros, opciones distintas, quitados distintos y contenidos en los dibujados, y SHALL validarse con 100 variantes por plantilla y nivel. (RF19)

#### Scenario: Cien variantes válidas
- **WHEN** se generan 100 ejercicios de restar de cada nivel y se valida cada uno
- **THEN** ninguno tiene errores y la misma semilla da el mismo ejercicio

### Requirement: Enunciado y voz con género y plural correctos
El enunciado SHALL decir «Se van algunas|algunos» seguido del objeto en plural y «¿Cuántas|Cuántos quedan?», con el género del objeto, a partir de fragmentos de catálogo; lo oído SHALL coincidir con lo escrito, y al tocar una opción se SHALL decir su número. (RF07)

#### Scenario: Enunciado de setas
- **GIVEN** un ejercicio de restar con setas mágicas
- **THEN** el enunciado es «Se van algunas setas mágicas. ¿Cuántas quedan?»

### Requirement: Responder tocando y confirmando, sin desplazamiento
En restar el niño SHALL elegir una opción o teclear el número y después tocar «¡Listo!». Las opciones y teclas SHALL medir al menos 44×44 px CSS y la pantalla no SHALL desplazarse ni solaparse con la bailarina en 1280×800 y 820×1180 px CSS. (RF07, RF20)

#### Scenario: Elegir no es enviar
- **WHEN** el niño toca una opción
- **THEN** queda marcada y no se registra ningún intento hasta pulsar «¡Listo!»

### Requirement: El diagnóstico inicial no incluye restar
El diagnóstico inicial SHALL seguir con contar, comparar y sumar. Restar SHALL empezar en su nivel 1 y quedar a cargo de la adaptación de la práctica, sin decisión de colocación. (RF04)

#### Scenario: Diagnóstico sin restar
- **WHEN** se completa el diagnóstico inicial
- **THEN** ningún ejercicio ni decisión de colocación es de restar
