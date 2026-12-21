# adaptive-difficulty Delta

## MODIFIED Requirements

### Requirement: Objetivos y prerrequisitos
Cada combinación de habilidad y nivel SHALL ser un objetivo: contar 1, contar 2, comparar 1, comparar 2, sumar 1, sumar 2, formas 1 y formas 2. Los prerrequisitos SHALL ser: contar 2 ← contar 1; comparar 1 ← contar 1; comparar 2 ← comparar 1; sumar 1 ← contar 1; sumar 2 ← sumar 1; formas 2 ← formas 1. Contar 1 y formas 1 no tienen prerrequisito. (RF06)

#### Scenario: Prerrequisito de sumar en nivel 1
- **WHEN** se consulta el prerrequisito del objetivo sumar 1
- **THEN** el resultado es contar 1

#### Scenario: Formas es independiente de contar
- **WHEN** se consulta el prerrequisito de formas 1 y de formas 2
- **THEN** formas 1 no tiene prerrequisito y el de formas 2 es formas 1
