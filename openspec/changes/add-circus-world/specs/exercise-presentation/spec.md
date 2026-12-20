## MODIFIED Requirements

### Requirement: Temas originales de fantasía
Cada ejercicio SHALL dibujarse con uno de los cuatro temas originales de Nubo (bosque encantado, islas flotantes, mar mágico y teatro de las estrellas, un escenario de ballet) y sus objetos propios. El tema SHALL elegirse con la semilla, con la misma probabilidad para los cuatro, y SHALL NOT cambiar la parte matemática del ejercicio. Sus recursos SHALL ser originales y estar registrados.

#### Scenario: El tema no cambia la solución
- **WHEN** se dibuja el mismo ejercicio con dos temas distintos
- **THEN** la cantidad de objetos, las opciones y la solución son las mismas

#### Scenario: Contar bailarinas
- **GIVEN** un ejercicio de contar del teatro de las estrellas con 4 bailarinas
- **WHEN** se muestra
- **THEN** la escena muestra el escenario de ballet con exactamente 4 bailarinas y el enunciado es «¿Cuántas bailarinas hay?»

#### Scenario: Los objetos de ballet se reconocen
- **WHEN** se muestran las zapatillas de ballet y las bailarinas del teatro de las estrellas
- **THEN** la zapatilla se reconoce como zapatilla de ballet con sus cintas atadas al tobillo y los brazos de las bailarinas forman un arco abierto, sin óvalos cerrados ni formas que parezcan orejas o un aro

#### Scenario: Los cuatro temas aparecen
- **WHEN** se generan 400 ejercicios
- **THEN** cada uno de los cuatro temas aparece entre el 15 % y el 35 % de las veces
