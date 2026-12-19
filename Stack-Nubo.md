# Nubo · Stack tecnológico

Propuesta de arquitectura · Versión 1.0 · 19 de diciembre de 2026  
Documento complementario a [Requisitos-Smartick.md](https://chatgpt.com/library?file_id=libfile_f1b130a4b26c8191a435f262fe60ed17&account_id=personal)

## 1. Decisión de arquitectura

Desarrollar una aplicación web progresiva (PWA) en TypeScript para PC y tableta. La primera versión ejecuta en el navegador la práctica infantil, la generación de ejercicios, la adaptación de dificultad y el panel familiar. Cada actividad dura **10 minutos de práctica activa** y contiene tantas preguntas como permita el ritmo del alumno.

Organizar el código en un monorepo con módulos independientes. Cuando se necesiten cuentas familiares y sincronización entre dispositivos, añadir una API como monolito modular. Mantener el motor pedagógico independiente de React y de la base de datos para poder probarlo y reutilizarlo en el servidor.

## 2. Primera fase · Aplicación local

| Componente | Tecnología | Responsabilidad |
|---|---|---|
| Aplicación | React, TypeScript y Vite | Vistas del alumno y del tutor, desarrollo y compilación |
| Interfaz | Tailwind CSS | Diseño adaptable, controles táctiles y estilos compartidos |
| Gráficos | SVG y Motion para React | Animación de objetos, cartas, bandas numéricas y trazado de figuras |
| Sesión | XState | Estados, transiciones, pausas, envío de respuestas y cierre |
| Estado de interfaz | Zustand, si hace falta | Preferencias compartidas entre pantallas. XState conserva la autoridad sobre la sesión |
| Generación | TypeScript y generador pseudoaleatorio con semilla | Crear variantes reproducibles y calcular la solución |
| Adaptación | Motor de reglas en TypeScript | Elegir competencia, nivel, repaso y apoyos según el historial |
| Persistencia | IndexedDB | Guardar perfiles locales, intentos, tiempo activo y progreso |
| Uso sin conexión | Manifiesto PWA, service worker y Cache Storage | Conservar la aplicación y recursos necesarios tras la primera carga |
| Audio | Locuciones pregeneradas y HTML Audio | Reproducir y repetir consignas sin llamadas externas durante la práctica |
| Pruebas | Vitest y Playwright | Validar generadores, temporización y recorridos completos |
| Integración continua | GitHub Actions | Comprobar tipos, ejecutar pruebas y compilar en cada solicitud de cambios |

**Límite de esta fase.** El progreso reside en el navegador del dispositivo. Borrar los datos del sitio puede eliminarlo. Conviene ofrecer exportación y restauración antes de usarlo de forma habitual. La separación visual del panel familiar aún no proporciona autenticación entre usuarios.

## 3. Flujo de una actividad

```mermaid
flowchart TD
    A[Iniciar o recuperar] --> B{¿Hay ejercicio pendiente?}
    B -->|Sí| E[Mostrar ejercicio guardado]
    B -->|No| C[Elegir habilidad y nivel]
    C --> D[Generar y validar variante]
    D --> E
    E --> F[Evaluar respuesta]
    F --> G[Guardar intento y actualizar dominio]
    G --> H{¿Queda tiempo activo?}
    H -->|Sí| C
    H -->|No| I[Resumen y recompensas]
    E -->|Pausa| J[Guardar estado y detener reloj]
    J -->|Reanudar| E
    E -->|Tiempo agotado| I
```

- **Reloj.** Acumular tiempo activo con un reloj monotónico. Detenerlo en pausas, pestañas ocultas y cargas bloqueantes. A los 600 segundos, cerrar una sola vez, incluso si hay una animación en curso. Procesar los envíos anteriores al límite y dejar sin evaluar las preguntas pendientes.
- **Generación.** Elegir una plantilla compatible con la habilidad y calcular su solución antes de mostrarla. Validar que hay una única respuesta correcta, que las alternativas son distintas y que los objetos no se solapan. Evitar repetir las últimas cinco combinaciones si hay alternativas.
- **Recuperación.** Guardar identificador, semilla, versión de plantilla, parámetros, posición de las opciones, fase del ejercicio y tiempo acumulado. Tras una recarga, recuperar la misma variante. Si se vuelve a mostrar un estímulo oculto, registrar la ayuda.
- **Adaptación.** Separar los aciertos al primer intento de las respuestas con ayuda. Ajustar por separado el rango numérico, el tiempo de exposición y la memoria visual. Registrar el motivo de cada cambio de nivel.

### Ejemplo de ejercicio generado

```json
{
  "template": "counting_displacement",
  "version": 1,
  "seed": 4821,
  "difficulty": 2,
  "theme": "underwater",
  "character": "fish",
  "initialCount": 8,
  "movingCount": 3,
  "question": "remaining",
  "hideRemaining": true,
  "representation": "fingers",
  "options": [4, 6, 3, 5],
  "solution": 5
}
```

El generador produce ocho peces y desplaza tres. La escena, la locución y la corrección comparten esos datos. Al preguntar cuántos quedan, la solución es cinco. Si la pregunta cambia a cuántos se desplazan, el motor recalcula la solución y valida de nuevo las opciones.

## 4. Segunda fase · Cuentas y sincronización

| Necesidad | Tecnología propuesta | Cuándo incorporarla |
|---|---|---|
| API | NestJS con TypeScript | Al compartir datos entre dispositivos o tutores |
| Persistencia central | PostgreSQL y Prisma | Al centralizar perfiles, intentos, progreso y recompensas |
| Identidad | Supabase Auth | Al introducir cuentas de tutor e invitaciones familiares |
| Entorno de desarrollo | Docker Compose | Al ejecutar conjuntamente la API y PostgreSQL en local |
| Personajes interactivos | Rive | Si la mascota necesita reacciones coordinadas con el ejercicio |
| Minijuegos | Phaser | Si aparecen escenas con físicas o un mundo virtual interactivo |

La aplicación enviará los intentos pendientes con identificadores únicos. La API verificará la identidad del tutor y su vínculo con el alumno. Un reenvío del mismo intento no deberá duplicar el progreso ni las recompensas. Para resolver conflictos, conservar los intentos originales y recalcular los resultados derivados.

## 5. Uso de inteligencia artificial

Mantener la generación numérica, la validación y la adaptación inicial en código determinista. Para las locuciones, evaluar OpenAI TTS o ElevenLabs y guardar los audios revisados como recursos de la aplicación. La generación previa puede tener coste, pero evita depender de una llamada de pago por ejercicio.

Las historias, ilustraciones e informes narrativos son ampliaciones opcionales. Mantener las claves de los proveedores fuera del navegador y usar ejemplos ficticios para crear materiales.

## 6. Organización del repositorio

| Ruta propuesta | Contenido |
|---|---|
| `apps/web/` | PWA infantil y panel familiar |
| `apps/api/` | API de la segunda fase |
| `packages/exercise-engine/` | Sesiones, reloj y corrección |
| `packages/exercise-generators/` | Plantillas, variantes, soluciones y validadores |
| `packages/adaptive-engine/` | Reglas de dominio y selección de dificultad |
| `packages/exercise-renderers/` | Componentes React, SVG y animaciones |
| `packages/audio-engine/` | Catálogo de locuciones y reproducción |
| `packages/gamification/` | Estrellas, retos y diplomas |
| `packages/ui/` y `packages/shared-types/` | Controles comunes y contratos de datos |
| `assets/`, `docs/` e `infrastructure/` | Recursos, documentación y configuración de despliegue |
| `.github/workflows/` | Integración continua |

## 7. Primera entrega verificable

1. Implementar una actividad completa con conteo animado y comparación de cartas. Añadir después la banda numérica, la unión de puntos y las equivalencias visuales.
2. Generar con Vitest 100 variantes por plantilla y nivel. Comprobar soluciones, rangos, opciones, distribución y reproducción desde la misma semilla.
3. Simular con un reloj de prueba dos alumnos a ritmos distintos. Ambos deben completar 600 segundos activos con diferente número de respuestas.
4. Verificar con Playwright la pausa a los cuatro minutos, la recarga con seis minutos restantes, el doble envío y el cierre con una pregunta pendiente.
5. Comprobar en una tableta real el tacto, las locuciones, las animaciones y el uso sin conexión. Confirmar que el panel familiar muestra los mismos resultados que la actividad.
