# shape-exercises Specification

## Purpose

Define el ejercicio de formas planas básicas para niños de 5 años: qué se genera, cómo se valida, cómo se dibuja, se oye y se responde. (RF19, RF07)

## ADDED Requirements

### Requirement: Reconocer una forma por su nombre
El sistema SHALL generar en el nivel 1 de formas un ejercicio con 3 o 4 figuras de formas distintas entre círculo, cuadrado, triángulo y rectángulo, y SHALL pedir una por su nombre. Las figuras SHALL estar derechas y variar en tamaño y color. (RF19)

#### Scenario: Dónde está el círculo
- **GIVEN** un ejercicio de formas de nivel 1 cuyo objetivo es el círculo
- **THEN** el enunciado es «¿Dónde está el círculo? Toca la figura.», hay entre 3 y 4 opciones de formas distintas y la opción correcta es la única que es un círculo

### Requirement: Generalizar con modelo y con la forma distinta
El sistema SHALL generar en el nivel 2 de formas, a partes iguales, o bien «la misma forma que el modelo» (un modelo y cuatro opciones de formas distintas) o bien «la forma distinta» (tres figuras de una forma y una de otra). Las figuras SHALL variar en tamaño, color y giro. (RF19)

#### Scenario: Un cuadrado girado sigue siendo un cuadrado
- **GIVEN** un ejercicio de nivel 2 cuyo modelo es un cuadrado
- **THEN** la opción correcta es el cuadrado aunque su giro, color y tamaño sean distintos de los del modelo

### Requirement: Sin ambigüedades ni pistas ajenas a la forma
Los rectángulos SHALL tener una proporción ancho/alto de al menos 1,7. En «la forma distinta» SHALL NOT aparecer un cuadrado junto a un rectángulo. El color y el tamaño SHALL NOT señalar por sí solos la respuesta: en «el modelo», la opción correcta difiere del modelo en color, tamaño y giro. (RF19)

#### Scenario: Rectángulo claramente alargado
- **WHEN** se generan 100 ejercicios de cada nivel
- **THEN** todo rectángulo tiene una proporción de al menos 1,7 y ningún ejercicio mezcla cuadrado y rectángulo en «la forma distinta»

### Requirement: Variantes de formas válidas y reproducibles
Cada variante de formas SHALL ser determinista por semilla y versión de plantilla y SHALL tener una solución única calculada de sus parámetros, opciones distintas y sin empates. Una validación automática SHALL comprobarlo en 100 variantes por nivel y tarea. (RF19)

#### Scenario: Cien variantes válidas
- **WHEN** se generan 100 ejercicios de formas de cada nivel y se valida cada uno
- **THEN** ninguno tiene errores, exactamente una opción es correcta y la misma semilla da el mismo ejercicio

### Requirement: Responder tocando una figura y confirmando
En formas, las opciones SHALL ser las propias figuras, de al menos 44×44 px CSS, y el niño SHALL elegir una y después tocar «¡Listo!». Sin desplazamiento ni solape con la bailarina en 1280×800 y 820×1180 px CSS. (RF07, RF20)

#### Scenario: Elegir no es enviar
- **WHEN** el niño toca una figura
- **THEN** la figura queda marcada como elegida y no se registra ningún intento hasta pulsar «¡Listo!»

### Requirement: Figuras originales, legibles y registradas
Cada forma SHALL dibujarse en SVG original solo con tokens de diseño, como una bandera de circo con la forma en el centro, y SHALL ser inconfundible a tamaño tableta. Cada dibujo SHALL tener su fila en el registro de recursos. (RF07)

#### Scenario: Recurso registrado
- **WHEN** se ejecutan las pruebas del registro de recursos
- **THEN** el dibujo de formas tiene fila con autor, origen y licencia

### Requirement: Las frases de formas se oyen igual que se leen
El enunciado, la figura elegida y la corrección de formas SHALL oírse con la voz del dispositivo igual que se escriben, con el género correcto («el círculo», «la forma»), a partir de fragmentos del catálogo. (RF07)

#### Scenario: Corrección de formas
- **GIVEN** un ejercicio de formas cuya solución es el cuadrado
- **WHEN** el niño elige otra figura y confirma
- **THEN** se oye «¡Casi! Era el cuadrado. ¡Vamos con otro!»

### Requirement: El diagnóstico inicial no incluye formas
El diagnóstico inicial SHALL seguir con contar, comparar y sumar. Formas SHALL empezar en su nivel 1 y quedar a cargo de la adaptación de la práctica, sin decisión de colocación. (RF04)

#### Scenario: Diagnóstico sin formas
- **WHEN** se completa el diagnóstico inicial
- **THEN** ningún ejercicio ni decisión de colocación es de formas y formas empieza en el nivel 1
