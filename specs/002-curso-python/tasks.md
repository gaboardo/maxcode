# Tareas 002 — Curso «Python básico»

Spec: [`spec.md`](spec.md) (aprobada) · Plan: [`plan.md`](plan.md) (aprobado e implementado) · Contenido: [`contenido-python.md`](contenido-python.md) (aprobado)

> Estado: **T13–T15 completadas; T16 pendiente solo de publicación** (caché, documentación, verificación offline y commit local hechos; sin `push` por indicación del autor). Regla: una tarea cada vez. En lógica y contenido: primero tests en rojo, después el código, `node --test` en verde, marcar la tarea y parar. En interfaz: construir, verificar en navegador, reportar y parar.

- [x] **T13. Regla de comparación `codigo` en `js/logica.js`.** RF-3, RF-7, CA-13, CA-14
  - Hecho cuando: `normalizarCodigo` implementado y exportado; `compararRespuesta` acepta `'codigo'` (sensible a mayúsculas, espacios alrededor de operadores/paréntesis/comas ignorados, contenido de strings exacto); `evaluarRespuesta` funciona con la regla; pruebas nuevas en `tests/logica.test.js` escritas antes del código y `node --test` en verde.

- [x] **T14. Curso `python` en `contenido.json` y validación del contenido.** RF-1, RF-2, RF-4 (datos)
  - Hecho cuando: `contenido.json` incluye el curso `python` con 10 lecciones (`py-print`…`py-funciones`) y 30 ejercicios exactamente como `contenido-python.md`; `tests/contenido.test.js` valida ambos cursos contra sus `.md`, la regla `codigo`, los 54 ejercicios y la unicidad de ids; `node --test` en verde.

- [x] **T15. Interfaz multi-curso: tarjetas apiladas, avance global y descripción opcional.** RF-4, RF-5, RF-6, CA-11, CA-12
  - Hecho cuando: el inicio pinta una tarjeta por curso en el orden del JSON con su % propio; el hero muestra el avance global (1/18 ≈ 6 % en el caso de prueba); el kicker es genérico; la lección omite la descripción cuando no existe; verificado en navegador (2 tarjetas, progreso independiente, consola limpia, 320/375 px sin scroll horizontal) y `node --test` en verde.
  - Notas (18/12/2026): `calcularProgresoGlobal` en `js/logica.js` (+2 pruebas); ejemplos multilínea en `<pre class="panel__codigo">`; CSS mínimo para tarjetas y aviso. Corregidas 3 regresiones de T11 detectadas con clics reales: `<form novalidate>` (era `<div>` con listener `submit`), nodo `.leccion-cabecera__estado` ausente y `aria-labelledby` sin ids; chip de resueltos en vivo. Regresión estática en `tests/interfaz.test.js`. Verificado en navegador: 2 tarjetas (0/8 y 0/10, hero 0/18); en Python 1.1 error con `Print("Hola")`, acierto con `print( "Hola" )`; 1.2 error con comillas simples y acierto; 1.3 vacío → aviso, acierto con espacios; lección completada ✓ y 3 de 3; lógica 1.1–1.3 completadas; inicio 13 % / 10 % / global 11 %; lógica sin párrafo de descripción; 320 y 375 px sin scroll horizontal; consola limpia. `node --test` → 51/51.

- [ ] **T16. Caché `maxcode-1.2.0`, documentación y publicación.** RNF-4, CA-15, CA-16, Entrega
  - Hecho cuando: `sw.js` en `maxcode-1.2.0`; verificación offline con el servidor detenido; `README.md` describe los dos cursos y la regla `codigo`; `MEMORY.md` registra la fase; `docs/pruebas.md` añade la evidencia de CA-11 a CA-16; commit y push a `main`; GitHub Pages actualizado; `node --test` en verde.
  - Notas (18/12/2026): `sw.js` a `maxcode-1.2.0` (13 archivos en caché); título, meta description y lead actualizados a «lógica de programación y Python»; `README.md`, `docs/pruebas.md` y `MEMORY.md` actualizados; verificación offline local con el servidor detenido (recarga del inicio y `#/leccion/py-print` con ejercicio 1.1 resuelto desde caché; consola limpia); `tests/interfaz.test.js` con 7 pruebas; `node --test` → 53/53; commit local en `main`. **Pendiente:** `git push` y verificación en GitHub Pages (CA-16 publicado), por indicación del autor de no publicar aún.
