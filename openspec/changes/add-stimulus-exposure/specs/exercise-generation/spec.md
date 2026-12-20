## ADDED Requirements

### Requirement: Exposición del estímulo de cada ejercicio
Cada ejercicio SHALL declarar cómo se muestra su estímulo: `visible` (todo el ejercicio), `brief` (visible un tiempo limitado y después tapado) u `hidden` (tapado hasta que se pide). Los modos `brief` y `hidden` SHALL llevar la duración de cada exhibición, entre 1 y 10 segundos. El generador SHALL producir `visible` y `brief`. (RF21)

#### Scenario: Un ejercicio declara su exposición
- **WHEN** se genera un ejercicio de contar de nivel 2 con 4 objetos y exposición breve
- **THEN** el ejercicio guarda el modo `brief` y su duración, y los mismos objetos que mostraría uno visible

#### Scenario: Una duración fuera de rango no es válida
- **GIVEN** un ejercicio con modo `brief` y duración de 20 segundos, o con modo `visible` y una duración
- **WHEN** se valida
- **THEN** el ejercicio se rechaza

### Requirement: Ejercicio «mira y cuenta»
En la práctica, contar de nivel 2 con 1 a 5 objetos SHALL poder generarse con exposición breve, decidido por la semilla en una última extracción que no altera escena, opciones ni solución. Ningún otro nivel, plantilla o recuento SHALL ser breve, y el diagnóstico inicial SHALL NOT incluirlo. (RF21)

#### Scenario: Solo contar nivel 2 hasta 5
- **WHEN** se generan 100 variantes por plantilla y nivel con la exposición permitida
- **THEN** solo las de contar de nivel 2 con 5 objetos o menos pueden ser breves y alguna lo es

#### Scenario: La exposición no cambia lo demás
- **GIVEN** una semilla con exposición breve
- **WHEN** se genera la misma semilla sin permitir la exposición breve
- **THEN** los objetos, las opciones y la solución son idénticos

#### Scenario: El diagnóstico nunca es breve
- **WHEN** se simula un diagnóstico inicial completo
- **THEN** todos sus ejercicios son visibles
