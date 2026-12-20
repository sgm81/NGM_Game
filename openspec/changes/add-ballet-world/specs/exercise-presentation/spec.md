# Spec Delta

## MODIFIED Requirements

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
