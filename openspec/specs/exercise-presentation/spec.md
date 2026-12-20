# exercise-presentation Specification

## Purpose

Define cómo se muestra y se responde un ejercicio generado: una escena del universo de Nubo dibujada a partir de los parámetros del ejercicio, con opciones táctiles grandes y un registro de lo que vio el niño.

## Requirements

### Requirement: La escena muestra exactamente los parámetros
La escena de cada ejercicio SHALL dibujar exactamente los objetos que indican sus parámetros, en sus posiciones guardadas, y el enunciado SHALL describir esa misma escena. (RF19, RF21)

#### Scenario: Contar muestra la cantidad generada
- **GIVEN** un ejercicio de contar con 7 setas mágicas
- **WHEN** se muestra
- **THEN** la escena contiene exactamente 7 setas mágicas y el enunciado pregunta cuántas setas hay

#### Scenario: Sumar muestra dos grupos
- **GIVEN** un ejercicio de sumar con 2 y 3 perlas
- **WHEN** se muestra
- **THEN** la escena contiene un grupo de 2 perlas y otro de 3 perlas, visualmente separados, y el enunciado pide el total

### Requirement: Opciones adecuadas a cada plantilla
En contar y sumar, las opciones SHALL ser cifras. En comparar, las opciones SHALL ser los propios grupos de la escena, y el niño SHALL responder tocando un grupo. Cada opción SHALL medir al menos 44×44 px CSS. (RF07, RF21)

#### Scenario: Comparar se responde tocando un grupo
- **GIVEN** un ejercicio de comparar con 3 luciérnagas a la izquierda y 6 a la derecha
- **WHEN** el niño toca el grupo de la derecha
- **THEN** se registra un intento correcto

#### Scenario: Cifras grandes en contar
- **WHEN** se muestra un ejercicio de contar en una pantalla de 820×1180 px CSS
- **THEN** cada opción es una cifra dentro de un control de al menos 44×44 px CSS

### Requirement: Escena visible y legible en pantalla
Todos los objetos y opciones SHALL quedar dentro del área visible sin desplazamiento en pantallas de 1280×800 y 820×1180 px CSS, y ningún objeto SHALL taparse con otro. Cada objeto SHALL medir al menos 56 px CSS de lado en contar y sumar, y al menos 44 px CSS en comparar, en los dos tamaños, para que un niño pueda señalarlo y contarlo con el dedo. (RF07)

#### Scenario: Nada se sale ni se solapa
- **WHEN** se muestran 20 ejercicios generados de cada plantilla en 1280×800 y en 820×1180
- **THEN** ninguna caja de objeto se solapa con otra y todos los objetos y opciones están dentro de la ventana

#### Scenario: Objetos grandes para contar con el dedo
- **WHEN** se muestran 20 ejercicios generados de cada plantilla, con el máximo de objetos de su nivel, en 1280×800 y en 820×1180
- **THEN** cada objeto mide al menos 56 px CSS de lado en contar y sumar y al menos 44 px CSS en comparar

### Requirement: Temas originales de fantasía
Cada ejercicio SHALL dibujarse con uno de los cuatro temas originales de Nubo (bosque encantado, islas flotantes, mar mágico y teatro de las estrellas, un escenario de ballet) y sus objetos propios. El tema SHALL elegirse con la semilla, con la misma probabilidad para los cuatro, y SHALL NOT cambiar la parte matemática del ejercicio. Sus recursos SHALL ser originales y estar registrados.

#### Scenario: El tema no cambia la solución
- **WHEN** se dibuja el mismo ejercicio con dos temas distintos
- **THEN** la cantidad de objetos, las opciones y la solución son las mismas

#### Scenario: Contar bailarinas
- **GIVEN** un ejercicio de contar del teatro de las estrellas con 4 bailarinas
- **WHEN** se muestra
- **THEN** la escena muestra el escenario de ballet con exactamente 4 bailarinas y el enunciado es «¿Cuántas bailarinas hay?»

#### Scenario: Los cuatro temas aparecen
- **WHEN** se generan 400 ejercicios
- **THEN** cada uno de los cuatro temas aparece entre el 15 % y el 35 % de las veces

### Requirement: Registro de lo mostrado
Cada ejercicio SHALL guardar qué estímulo se mostró y cómo (en esta versión, siempre visible durante todo el ejercicio), para distinguir más adelante ejercicios con y sin apoyo visual. (RF21)

#### Scenario: La exposición queda guardada
- **WHEN** se presenta un ejercicio
- **THEN** el ejercicio guardado indica que su estímulo fue visible durante todo el ejercicio

### Requirement: La recarga recupera la misma escena
Tras una recarga, el ejercicio pendiente SHALL mostrarse con la misma escena: el mismo tema, los mismos objetos en las mismas posiciones y las mismas opciones en el mismo orden. (RF08, RF22)

#### Scenario: Recargar no cambia la escena
- **GIVEN** un ejercicio de comparar mostrado y sin responder
- **WHEN** la página se recarga y el niño reanuda
- **THEN** la escena muestra el mismo tema, los mismos grupos con los objetos en las mismas posiciones y las mismas opciones
