# Tasks

## 1. Módulo puro `@nubo/milestones-engine`

- [ ] 1.1 Crear el paquete (package.json, tsconfig, independencia como `points-engine`) con el registro de materias, hitos y `MILESTONES_RULE_V1` (RF16); verificar con Vitest que no importa React/DOM/IndexedDB y que el registro es coherente (ids únicos, un recurso y un hito por objetivo)
- [ ] 1.2 Implementar `earnedDiplomas` y `milestoneStatuses` (D1, D2) con reloj inyectado; verificar con Vitest «Diploma por objetivo consolidado», «Actividades 1/5/10», «Rachas con día local y cambio de hora», «Misma entrada, mismo resultado en cualquier orden», «Intentos repetidos», «Una sola vez con su fecha», «Sin práctica no hay diplomas»
- [ ] 1.3 Redactar los recursos en castellano (D4) y probar que cada objetivo tiene guía, que no hay enlaces ni HTML y que los textos no están vacíos

## 2. Voz y arte

- [ ] 2.1 Añadir el prefijo `dp` y la frase de diploma al catálogo del audio-engine; verificar con Vitest
- [ ] 2.2 Dibujar `DiplomaArt` (D7) solo con tokens y registrarlo en `REGISTRO.md`; verificar `hardcoded-colors` y `registry`

## 3. Lado infantil

- [ ] 3.1 `DiplomasProvider`, ruta `#/diplomas`, galería diferida y botón de acceso (D5, D6); verificar con Vitest de componente «Galería con ganados y pendientes», «Acceso en bienvenida y final, no en ejercicio/pausa»
- [ ] 3.2 Celebración en la pantalla final con voz que respeta el sonido y no se repite al recargar; verificar con Vitest de componente

## 4. Panel de la familia

- [ ] 4.1 Secciones «Diplomas» y «Recursos» con selector de materia (D8); verificar con Vitest con dos materias, «solo lectura» y «sin enlaces externos»

## 5. Recorridos y capturas

- [ ] 5.1 e2e: ganar un diploma al terminar, verlo como niña (y la voz, con el sonido apagado en silencio), cambiar de sección/materia y leer un recurso en el panel; sin desbordamiento ni solape con la bailarina a 1280×800 y 820×1180
- [ ] 5.2 Capturas a `apps/web/test-results/visual/`, mirarlas y corregir
- [ ] 5.3 Actualizar `Readme.md`; CI local completa (install, typecheck, test, build, bundle, e2e con `E2E_PORT=4174`)

## Workflow follow-up

- Revisión pedagógica de umbrales y textos.
- Archivar tras la fusión.
