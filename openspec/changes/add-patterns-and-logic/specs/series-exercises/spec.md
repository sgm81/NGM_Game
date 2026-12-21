# series-exercises Specification

## Purpose

Define el ejercicio de series y patrones para niños de 5 años: qué se genera, cómo se valida que la serie no sea ambigua, cómo se dibuja, se oye y se responde. (RF19, RF07)

## ADDED Requirements

### Requirement: Continuar un patrón AB en el nivel 1
El sistema SHALL generar en el nivel 1 de series una fila de figuras que repite un patrón AB, con el hueco al final, y SHALL preguntar «¿Qué va después?» con 3 opciones. (RF19)

#### Scenario: Estrella, corazón, estrella, corazón
- **GIVEN** un ejercicio de series de nivel 1 con la serie estrella, corazón, estrella, corazón y un hueco
- **THEN** el enunciado es «¿Qué va después? Toca la figura.», hay 3 opciones distintas y la correcta es la estrella

### Requirement: Patrones ABB, ABC y AAB, continuar y completar, en el nivel 2
El sistema SHALL generar en el nivel 2 patrones ABB, ABC o AAB, a partes iguales con el hueco al final («¿Qué va después?») o en medio de la serie («¿Qué falta?»), con 3 opciones. (RF19)

#### Scenario: Qué falta
- **GIVEN** un ejercicio de nivel 2 con el patrón ABC y el hueco en medio
- **THEN** el enunciado es «¿Qué falta? Toca la figura.» y la opción correcta es la figura que continúa el patrón en ese hueco

### Requirement: Una sola dimensión por ejercicio
En cada ejercicio de series solo SHALL cambiar una propiedad de las figuras: la forma (todas del mismo color) o el color (todas de la misma forma). Las figuras SHALL NOT mezclar ambas dimensiones. (RF19)

#### Scenario: Forma o color, nunca las dos
- **WHEN** se generan 100 ejercicios de cada nivel
- **THEN** en cada uno todas las figuras comparten el color o comparten la forma, y las opciones solo se distinguen por esa dimensión

### Requirement: Serie visible de 5 a 7 elementos y sin ambigüedad
La serie SHALL mostrar de 5 a 7 elementos contando el hueco, con al menos dos repeticiones completas del patrón a la vista y el hueco con al menos una repetición visible a su favor. Toda lectura de la serie con un periodo de 2 a 4 y dos repeticiones visibles SHALL dar la misma figura en el hueco. (RF19)

#### Scenario: Ninguna otra lectura da otra solución
- **WHEN** se generan 100 ejercicios de cada nivel y tarea y se valida cada uno
- **THEN** en todos, los periodos admitidos coinciden en la misma figura para el hueco, que es la solución, y no hay serie que repita un solo valor

### Requirement: Variantes de series válidas y reproducibles
Cada variante de series SHALL ser determinista por semilla y versión de plantilla, tener una solución única calculada de sus parámetros y 3 opciones distintas, de las cuales solo una completa la serie. Una validación automática SHALL comprobarlo en 100 variantes por nivel y tarea. (RF19)

#### Scenario: Cien variantes válidas
- **WHEN** se generan 100 ejercicios de series de cada nivel y se valida cada uno
- **THEN** ninguno tiene errores, exactamente una opción es correcta y la misma semilla da el mismo ejercicio

### Requirement: Responder tocando una opción y confirmando
En series, las opciones SHALL ser figuras de al menos 44×44 px CSS y el niño SHALL elegir una y después tocar «¡Listo!». La serie y el hueco no SHALL ser pulsables. Sin desplazamiento ni solape con la bailarina en 1280×800 y 820×1180 px CSS, con la serie entera en una fila. (RF07, RF20)

#### Scenario: Elegir no es enviar
- **WHEN** el niño toca una opción
- **THEN** la opción queda marcada como elegida y no se registra ningún intento hasta pulsar «¡Listo!»

### Requirement: Figuras originales, legibles y registradas
Las figuras de la serie SHALL dibujarse en SVG original solo con tokens de diseño y SHALL ser inconfundibles a tamaño tableta; el color SHALL acompañarse de su nombre accesible. Cada dibujo SHALL tener su fila en el registro de recursos. (RF07)

#### Scenario: Recurso registrado
- **WHEN** se ejecutan las pruebas del registro de recursos
- **THEN** el dibujo de series tiene fila con autor, origen y licencia

### Requirement: Las frases de series se oyen igual que se leen
El enunciado, la opción elegida y la corrección de series SHALL oírse con la voz del dispositivo igual que se escriben, con el género correcto («el corazón», «la estrella»), a partir de fragmentos del catálogo. (RF07)

#### Scenario: Corrección de series
- **GIVEN** un ejercicio de series cuya solución es la estrella
- **WHEN** el niño elige otra figura y confirma
- **THEN** se oye «¡Casi! Era la estrella. ¡Vamos con otro!»

### Requirement: El diagnóstico inicial no incluye series
El diagnóstico inicial SHALL seguir con contar, comparar y sumar. Series SHALL empezar en su nivel 1 y quedar a cargo de la adaptación de la práctica, sin decisión de colocación. (RF04)

#### Scenario: Diagnóstico sin series
- **WHEN** se completa el diagnóstico inicial
- **THEN** ningún ejercicio ni decisión de colocación es de series y series empieza en el nivel 1
