# reading-exercises Specification

## Purpose

Define los ejercicios de prelectura para niños de 5 años (Educación Infantil en España, letras mayúsculas primero): letras y sonidos. Qué se genera, cómo se valida, cómo se dibuja, se oye y se responde, y cómo se mezclan con las matemáticas. (RF19, RF07, RF06)

## ADDED Requirements

### Requirement: Encontrar la letra que se oye
El sistema SHALL generar en el nivel 1 de letras un ejercicio en que se oye el nombre de una vocal y hay 3 letras mayúsculas entre las que elegir (A E I O U); en el nivel 2 el nombre de una vocal o de una consonante frecuente (M P S L T) con 4 mayúsculas. Las letras SHALL dibujarse grandes con la tipografía de la aplicación. (RF19)

#### Scenario: Vocal entre tres
- **GIVEN** un ejercicio de letras de nivel 1 con la letra E
- **THEN** el enunciado es «Busca la letra e. Toca la letra.», hay 3 vocales distintas y la correcta es la E

### Requirement: Sin letras confundibles juntas
En un mismo ejercicio de letras SHALL NOT aparecer dos letras que se confunden a la vista, según una tabla fija de pares (I con L y T, M con N, P con R y B, E con F, O con Q, C y D, U con V, M con W, S con Z). (RF19)

#### Scenario: Cien variantes sin pares confundibles
- **WHEN** se generan 100 ejercicios de letras de cada nivel
- **THEN** ninguna de las opciones forma con otra un par de la tabla

### Requirement: Sonido inicial con dibujos
El sistema SHALL generar en el nivel 1 de sonidos «¿Cuál empieza como SOL?», con el dibujo de la palabra modelo a la vista y 3 dibujos para elegir: uno cuya palabra empieza por la misma sílaba y dos de iniciales distintas entre sí y distintas de la del modelo. (RF19)

#### Scenario: Empieza como sol
- **GIVEN** un ejercicio de nivel 1 con el modelo «sol»
- **THEN** la opción correcta es «sopa» y las otras dos palabras no empiezan por S

### Requirement: Sílaba que falta
El sistema SHALL generar en el nivel 2 de sonidos el dibujo de una palabra de dos sílabas con su primera sílaba y un hueco, con 3 sílabas para elegir de iniciales distintas. Ninguna sílaba distractora SHALL formar con la primera otra palabra del vocabulario. (RF19)

#### Scenario: Pato
- **GIVEN** un ejercicio de nivel 2 con el dibujo de un pato y «PA – ?»
- **THEN** la sílaba correcta es TO y LA no está entre las opciones

### Requirement: Vocabulario cerrado y dibujos reconocibles
Los ejercicios de sonidos SHALL usar un vocabulario cerrado de palabras concretas, con un dibujo SVG original de cada una solo con tokens de diseño, reconocible sin texto a tamaño tableta, sin marcas ni personajes conocidos, registrado en el registro de recursos. (RF07)

#### Scenario: Recurso registrado
- **WHEN** se ejecutan las pruebas del registro de recursos
- **THEN** los dibujos de las palabras tienen fila con autor, origen y licencia

### Requirement: La voz no dice fonemas aislados
La voz SHALL decir solo palabras enteras, sílabas o nombres de letra, y SHALL NOT pedir nunca un fonema suelto («/m/»). Todo lo que se dice SHALL salir de fragmentos del catálogo, de modo que una grabación pueda sustituir cada fragmento sin cambiar la lógica. (RF07)

#### Scenario: Lo oído coincide con lo escrito
- **WHEN** se generan 100 ejercicios de cada nivel de letras y sonidos
- **THEN** el enunciado, la elección y la corrección dichos coinciden con lo escrito y cada fragmento es una palabra, una sílaba o un nombre de letra

### Requirement: Variantes de lectura válidas y reproducibles
Cada variante de letras y sonidos SHALL ser determinista por semilla y versión de plantilla, con una solución única calculada de sus parámetros, sin dos opciones con la misma inicial. Una validación automática SHALL comprobarlo en 100 variantes por nivel. (RF19)

#### Scenario: Cien variantes válidas
- **WHEN** se generan 100 ejercicios de cada habilidad y nivel de lectura y se valida cada uno
- **THEN** ninguno tiene errores, exactamente una opción es correcta y la misma semilla da el mismo ejercicio

### Requirement: Responder tocando una opción y confirmando
En lectura, las opciones SHALL medir al menos 44×44 px CSS y el niño SHALL elegir una y después tocar «¡Listo!»; al tocar una opción se dice su nombre de letra, su palabra o su sílaba. El modelo no SHALL ser pulsable. Sin desplazamiento ni solape con la bailarina en 1280×800 y 820×1180 px CSS. (RF07, RF20)

#### Scenario: Elegir no es enviar
- **WHEN** el niño toca una opción
- **THEN** la opción queda marcada, se oye su nombre y no se registra ningún intento hasta pulsar «¡Listo!»

### Requirement: Lectura mezclada con matemáticas y fuera del diagnóstico
La lectura SHALL entrar en la misma actividad de 10 minutos por la rotación de habilidades, y el diagnóstico inicial SHALL NOT incluir lectura. (RF19, RF04)

#### Scenario: Diagnóstico sin lectura
- **WHEN** se hace el diagnóstico inicial
- **THEN** solo hay preguntas de contar, comparar y sumar
