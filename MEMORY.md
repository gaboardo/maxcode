# MEMORY.md — Maxcode (proyecto final: página para aprender a programar)

## Fase actual

- **Implementación completada** (tareas T1–T10 aprobadas y terminadas el 17/12/2026). `node --test`: **39/39 en verde**. La spec 001 queda **implementada** y los CA-1 a CA-10 verificados (evidencia en `docs/pruebas.md`). **Publicado:** repositorio público <https://github.com/gaboardo/maxcode> y sitio en GitHub Pages <https://gaboardo.github.io/maxcode/> (verificado por HTTPS y en pestaña nueva: inicio, service worker, lección 1 completada y progreso persistente).
- **Fase 4 — Rediseño visual Arcade completada** (aprobada el 17/12/2026 tras laboratorio de diseño). Tareas T11–T12 en curso. `node --test`: **39/39 en verde**.

## Estado

- Idea recibida en versión resumida y versión detallada.
- Documentos: `docs/constitution.md` (aprobada), `especificacion.md` (aprobada), `specs/001-lecciones-cortas/spec.md` (implementada y validada), `specs/001-lecciones-cortas/contenido.md` (aprobado), `specs/001-lecciones-cortas/plan.md` (aprobado), `specs/001-lecciones-cortas/tasks.md` (T1–T10 completadas), `docs/pruebas.md` (pruebas automáticas T1–T4 y T9; funcionales T5–T10; CA-1 a CA-10), `README.md`, `.nojekyll`, `AGENTS.md`, `CLAUDE.md`, `MEMORY.md`.
- Beta de referencia: `C:\Users\Gab\Desktop\de opencode\clon-app` (solo inspiración de pantallas y flujos; no se reutiliza nada).
- Carpeta local del proyecto convertida en repositorio Git: `C:\Users\Gab\Desktop\de opencode\clase ip\proyecto-final` (rama `main`, remoto `origin` → `https://github.com/gaboardo/maxcode.git`).

## Decisiones confirmadas

- **Nombre:** Maxcode. **Estilo visual v1:** **Arcade** (inspirado en cultura 8-bit/retro-gaming, acentos pixel, paleta de alto contraste; aprobado tras laboratorio de diseño en Fase 4).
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

- **Publicación (hecha en T10):** repositorio público <https://github.com/gaboardo/maxcode> (rama `main`, GitHub Pages desde `/` con `.nojekyll`) y sitio <https://gaboardo.github.io/maxcode/>.
- **Pendientes de entrega:** grabar el video de 2–3 minutos (rostro tipo presentación a cliente) y redactar el informe PDF de 5–6 páginas sin contar portada ni anexos (portada con curso, NRC, título, docente, estudiante y periodo; 4 apartados: idea/alcance, construcción/funcionamiento + pruebas + skills/MCP/herramientas, aprendizaje + aporte IA, enlaces; incluir enlace o archivo del video). No hay tareas de código pendientes.

## Próximo paso

- **T12 completada**: código y documentación actualizados; `sw.js` en `maxcode-1.1.0`; tests 39/39; verificación visual OK. Solo queda `git add . && git commit -m "chore: rediseño Arcade (T11-T12)" && git push origin main` para publicar la versión final en GitHub Pages.
- Con aprobación del autor, preparar la entrega final (informe PDF y video).

## Implementación

- T1 (17/12/2026): `contenido.json` + `tests/contenido.test.js`; `node --test` → 5/5 en verde.
- T2 (17/12/2026): `js/logica.js` (parte 1) + `tests/logica.test.js`; `node --test` → 14/14 en verde.
- T3 (17/12/2026): `js/logica.js` (parte 2) + 12 pruebas en `tests/logica.test.js`; `node --test` → 26/26 en verde.
- T4 (17/12/2026): `js/almacen.js` + `tests/almacen.test.js` (8 pruebas); `node --test` → 34/34 en verde.
- T5 (17/12/2026): `index.html`, `styles.css`, `js/app.js` (vista de inicio). Verificado en navegador (consola limpia, 8 lecciones en orden, 0 %, sin scroll horizontal a 800 px) y documentado en `docs/pruebas.md`. `node --test` → 34/34.
- T6 (17/12/2026): vista de lección y comprobación de respuestas en `js/app.js` + estilos en `styles.css`. Verificado en navegador: vacío → aviso; `ABC` → error + pista; `  b c a  ` → acierto; `14.0` → acierto por regla `numero`; ejercicio resuelto bloqueado con «Resuelto ✓»; «← Volver al inicio» funciona; ruta inexistente muestra inicio; avance en memoria 13 % (1 de 8); consola limpia. `node --test` → 34/34.
- T7 (17/12/2026): guardado con `Almacen.guardarProgreso(estado.progreso)` al acertar en `js/app.js`. Verificado en navegador: `maxcode_progreso_v1` se actualiza en cada acierto; 13 %/1 lección, 50 %/4 lecciones y 100 %/8 lecciones (24 claves) se conservan tras recargar; ejercicios resueltos siguen bloqueados; JSON inválido, versión 2 o `resueltos` con no-strings → 0 % y 8 pendientes sin errores en consola. Evidencia en `docs/pruebas.md`. `node --test` → 34/34.
- T8 (17/12/2026): estilos finales y accesibilidad en `index.html`, `styles.css` y `js/app.js`. Verificado en navegador a 320/360/768 px (sin scroll horizontal, controles ≥ 44 px, foco visible, skip link, foco al siguiente ejercicio tras acierto, «Lección completada ✓» en vivo, botón deshabilitado sin hover verde, `prefers-reduced-motion` en CSSOM, sin recursos externos, contraste AA; consola limpia). Evidencia en `docs/pruebas.md`. `node --test` → 34/34.
- T9 (17/12/2026): `sw.js` (caché `maxcode-1.0.0` con 7 URLs, cache-first, limpieza de cachés antiguas, `skipWaiting` y `clients.claim`), registro en `js/app.js` y `tests/sw.test.js` (5 pruebas). Verificado en navegador con el servidor local detenido: recarga sin conexión, lección `algoritmos` y `BCA` resuelto con progreso persistido; consola limpia. Evidencia en `docs/pruebas.md`. `node --test` → 39/39.
- T10 (17/12/2026): `README.md` (ejecución local, pruebas, estructura, funcionamiento, alcance y trabajo futuro, publicación, nota para subir `CACHE`), `.nojekyll`, recorrido manual CA-1 a CA-10 en navegador (incluida prueba con JSON temporal de dos cursos: «Lógica de programación» 13 % y «Python básico (prueba)» 50 %, avance independiente y persistente), revisión final contra la spec (RF/RNF y criterios marcados como cumplidos). Repositorio público creado, rama `main` publicada, GitHub Pages habilitado desde `/`; verificación de la URL publicada (HTTP 200, archivos idénticos por SHA-256, service worker activo en `/maxcode/`, lección 1 resuelta y progreso persistente en nueva pestaña, consola limpia). Evidencia en `docs/pruebas.md`. `node --test` → 39/39.
- T11 (17/12/2026): **Rediseño visual Arcade**. Fuentes locales en `fuentes/` (Press Start 2P, Space Grotesk, JetBrains Mono, OFL, WOFF2); `fuentes.css` con `@font-face`; `styles.css` reescrito completo con paleta Arcade, tipografía híbrida, layout hero 2 columnas, arte decorativo, tarjetas con bordes 2px, sombras duras 4px/4px, botones Press Start 2P, barra de progreso estilo "nivel"; `js/app.js` actualizado para renderizar nuevos componentes; `index.html` actualizado con `fuentes.css` y favicon Arcade. Verificado en navegador: inicio y lección, responsive 320/390px, foco visible lima, contraste AA, consola limpia. `node --test` → 39/39.
- T12 (17/12/2026): **Actualización documentación y publicación**. `README.md` actualizado con descripción visual Arcade y capturas; `docs/pruebas.md` actualizado con evidencia del rediseño (CA-1 a CA-10 re-verificadas + responsive). `sw.js` actualizado a caché `maxcode-1.1.0` con fuentes y `fuentes.css`. Commit y push a `main`; GitHub Pages actualizado; `node --test` 39/39; URL accesible.
