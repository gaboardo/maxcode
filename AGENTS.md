# AGENTS.md — Maxcode (proyecto final: página para aprender a programar)

Página web estática para principiantes: lecciones cortas, ejercicios autocorregidos y progreso local. Proyecto final de Introducción a la Programación.

## Lectura obligatoria antes de trabajar

- `docs/constitution.md` — principios innegociables.
- `specs/001-lecciones-cortas/spec.md` — especificación vigente (estado: implementada; interfaz sustituida por la spec 003).
- `specs/003-editor-y-navegacion/spec.md` — spec vigente de interfaz (aprobada el 18/12/2026).
- `MEMORY.md` — estado, decisiones y siguiente paso.

## Forma de trabajar (SDD)

- Fases: Constitución → Spec → Clarificación → Plan → Tareas → Implementación → Validación → Cambio.
- No avanzar de una fase a otra sin aprobación explícita del usuario.
- La spec manda: si algo no está en la spec no se implementa; si falta una decisión, se para y se pregunta.
- Todo cambio de requisitos se hace primero en la spec, luego en el plan y las tareas, y por último en el código.
- Implementación: una sola tarea cada vez; primero los tests en rojo, luego el código, `node --test` en verde, marcar la tarea y parar.
- Actualizar `MEMORY.md` al cerrar cada fase o tarea.
- No inventar datos sin respaldo: el contenido se redacta con ayuda de IA y el autor lo revisa y aprueba antes de usarlo.

## Stack y convenciones confirmadas

- HTML, CSS y JavaScript puros; sin frameworks, librerías, npm, bundler ni recursos externos (CDN, fuentes, APIs).
- Sin servidor, sin base de datos y sin cuentas de usuario.
- Contenido de lecciones en un archivo JSON separado de la lógica.
- Lógica de corrección y progreso en funciones puras, separada de la interfaz y probable con `node --test`.
- La corrección compara la respuesta con la correcta según su regla; la ejecución de Python es opcional («Ejecutar») y corre en un intérprete propio aislado, sin `eval`, `new Function`, librerías ni red (principio 7 enmendado, spec 003).
- Textos en español; interfaz adaptable a celular y computadora.
- No reutilizar código, diseño ni textos de `clon-app` (beta) ni de Codedex.

## Comandos

- Pruebas de lógica: `node --test` (cuando existan los tests).
