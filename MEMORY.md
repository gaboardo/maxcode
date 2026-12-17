# MEMORY.md — Maxcode (proyecto final: página para aprender a programar)

## Fase actual

- **Implementación** (tareas T1–T10 aprobadas el 17/12/2026). **T1–T8** completadas (contenido, lógica, almacenamiento, vistas, persistencia, estilos finales y accesibilidad) con evidencia en `docs/pruebas.md`; `node --test`: 34/34. **T9 completada**: `sw.js` cache-first (`maxcode-v1` con `./`, `index.html`, `styles.css`, `contenido.json`, `js/logica.js`, `js/almacen.js`, `js/app.js`), `tests/sw.test.js` (5 pruebas; total 39/39) y registro desde `js/app.js` si hay soporte. Verificado en navegador con el servidor local realmente detenido: recarga de inicio y de `#/leccion/algoritmos` sin conexión, corrección de `BCA` y progreso conservado, consola limpia. Siguiente: **T10** (README, recorrido CA-1 a CA-10, revisión final contra la spec y publicación en GitHub Pages).

## Estado

- Idea recibida en versión resumida y versión detallada.
- Documentos creados: `docs/constitution.md` (aprobada), `especificacion.md` (aprobada), `specs/001-lecciones-cortas/spec.md` (aprobada), `specs/001-lecciones-cortas/contenido.md` (aprobado), `specs/001-lecciones-cortas/plan.md` (aprobado), `specs/001-lecciones-cortas/tasks.md` (aprobadas, T1–T7 hechas), `docs/pruebas.md`, `AGENTS.md`, `CLAUDE.md`, `MEMORY.md`.
- Beta de referencia: `C:\Users\Gab\Desktop\de opencode\clon-app` (solo inspiración de pantallas y flujos; no se reutiliza nada).
- Carpeta nueva del proyecto: `C:\Users\Gab\Desktop\de opencode\clase ip\proyecto-final` (nombre temporal).

## Decisiones confirmadas

- **Nombre:** Maxcode. **Estilo visual v1:** minimalista; el autor quiere probar más estilos más adelante (trabajo futuro).
- **Lenguaje que se enseña:** lógica de programación sin lenguaje concreto (sin sintaxis de Python, JavaScript u otro).
- **Racha de días:** fuera de la primera versión; queda como trabajo futuro en el README.
- **Comparación de respuestas:** regla **por ejercicio** (cada ejercicio del JSON indica la suya). Catálogo aprobado: `texto`, `expresion`, `numero`.
- **Contenido:** curso «Lógica de programación» con 8 lecciones × 3 ejercicios (24 ejercicios) en `specs/001-lecciones-cortas/contenido.md`, aprobado por el autor; mensajes aprobados. Tareas T1–T10 aprobadas en `tasks.md`.
- **Alcance:** multi-curso (datos y pantalla admiten varios cursos); la v1 incluye solo el curso de lógica. Otros lenguajes quedan como trabajo futuro (se agregarían como JSON).
- HTML, CSS y JavaScript puros; sin frameworks, librerías ni recursos externos.
- Sin servidor, sin base de datos ni cuentas de usuario.
- Progreso guardado en localStorage.
- Contenido de lecciones en JSON separado de la lógica; lógica separada de la interfaz.
- No se ejecuta el código del usuario; solo se compara con la respuesta correcta.
- Español; diseño responsive; publicación en local o GitHub Pages con README y especificación.

## Pendientes (no inventar)

- Publicar el repositorio público en GitHub y activar GitHub Pages (T10); definir nombre del repositorio.
- Grabar el video de 2–3 minutos y redactar el informe PDF de 5–6 páginas (portada + 4 apartados) con el enlace del video.

## Próximo paso

- Implementar **T10**: redactar `README.md` (ejecutar en local, `node --test`, estructura, alcance, trabajo futuro, publicar en GitHub Pages y nota de versión de caché del service worker), recorrer CA-1 a CA-10 con evidencia (incluido JSON de prueba de dos cursos), revisión final contra la spec y publicación en GitHub Pages.

## Implementación

- T1 (17/12/2026): `contenido.json` + `tests/contenido.test.js`; `node --test` → 5/5 en verde.
- T2 (17/12/2026): `js/logica.js` (parte 1) + `tests/logica.test.js`; `node --test` → 14/14 en verde.
- T3 (17/12/2026): `js/logica.js` (parte 2) + 12 pruebas en `tests/logica.test.js`; `node --test` → 26/26 en verde.
- T4 (17/12/2026): `js/almacen.js` + `tests/almacen.test.js` (8 pruebas); `node --test` → 34/34 en verde.
- T5 (17/12/2026): `index.html`, `styles.css`, `js/app.js` (vista de inicio). Verificado en navegador (consola limpia, 8 lecciones en orden, 0 %, sin scroll horizontal a 800 px) y documentado en `docs/pruebas.md`. `node --test` → 34/34.
- T6 (17/12/2026): vista de lección y comprobación de respuestas en `js/app.js` + estilos en `styles.css`. Verificado en navegador: vacío → aviso; `ABC` → error + pista; `  b c a  ` → acierto; `14.0` → acierto por regla `numero`; ejercicio resuelto bloqueado con «Resuelto ✓»; «← Volver al inicio» funciona; ruta inexistente muestra inicio; avance en memoria 13 % (1 de 8); consola limpia. `node --test` → 34/34.
- T7 (17/12/2026): guardado con `Almacen.guardarProgreso(estado.progreso)` al acertar en `js/app.js`. Verificado en navegador: `maxcode_progreso_v1` se actualiza en cada acierto; 13 %/1 lección, 50 %/4 lecciones y 100 %/8 lecciones (24 claves) se conservan tras recargar; ejercicios resueltos siguen bloqueados; JSON inválido, versión 2 o `resueltos` con no-strings → 0 % y 8 pendientes sin errores en consola. Evidencia en `docs/pruebas.md`. `node --test` → 34/34.
- T8 (17/12/2026): estilos finales y accesibilidad en `index.html`, `styles.css` y `js/app.js`. Verificado en navegador a 320/360/768 px (sin scroll horizontal, controles ≥ 44 px, foco visible, skip link, foco al siguiente ejercicio tras acierto, «Lección completada ✓» en vivo, botón deshabilitado sin hover verde, `prefers-reduced-motion` en CSSOM, sin recursos externos, contraste AA; consola limpia). Evidencia en `docs/pruebas.md`. `node --test` → 34/34.
- T9 (17/12/2026): `sw.js` (caché `maxcode-v1` con 7 URLs, cache-first, limpieza de cachés antiguas, `skipWaiting` y `clients.claim`), registro en `js/app.js` y `tests/sw.test.js` (5 pruebas). Verificado en navegador con el servidor local detenido: recarga sin conexión, lección `algoritmos` y `BCA` resuelto con progreso persistido; consola limpia. Evidencia en `docs/pruebas.md`. `node --test` → 39/39.
