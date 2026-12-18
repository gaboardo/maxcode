# Tareas 001 — Maxcode

Spec: [`spec.md`](spec.md) (aprobada) · Plan: [`plan.md`](plan.md) (aprobado) · Contenido: [`contenido.md`](contenido.md) (aprobado)

> Estado: **aprobadas** por el autor (17/12/2026). Implementación completada: T1–T10 completadas y verificadas (17/12/2026).

> Regla de implementación: una tarea cada vez. En tareas de lógica: primero tests en rojo, después el código, `node --test` en verde, marcar la tarea y parar. En tareas de interfaz: construir y verificar en el navegador; reportar resultado y parar.

- [x] **T1. Volcar el contenido aprobado a `contenido.json` y validar su estructura.** RNF-4, RNF-8, RF-1 a RF-13 (datos)
  - Hecho cuando: `contenido.json` parsea; existe 1 curso (`logica`), 8 lecciones y 24 ejercicios (3 por lección); cada ejercicio tiene `id`, `enunciado`, `respuestaCorrecta`, `comparacion` (`texto` | `expresion` | `numero`) y `pista`; los mensajes y textos coinciden con `contenido.md`; una prueba automática (`tests/contenido.test.js`) lo comprueba y `node --test` está en verde.

- [x] **T2. Lógica pura de comparación de respuestas (`js/logica.js` parte 1) con tests.** RF-4, RF-5, RF-6, RF-8, RF-8b, RNF-5
  - Hecho cuando: existen `normalizarTexto`, `normalizarExpresion`, `esNumeroValido`, `compararRespuesta` y `evaluarRespuesta`; `tests/logica.test.js` cubre los casos de `texto`, `expresion`, `numero`, entrada vacía, respuesta incorrecta y regla desconocida; se escribieron primero en rojo y luego `node --test` queda en verde.

- [x] **T3. Lógica pura de progreso, búsqueda y ruta (`js/logica.js` parte 2) con tests.** RF-1, RF-7, RF-12, RF-13, RNF-5
  - Hecho cuando: existen `claveEjercicio`, `crearProgresoVacio`, `normalizarProgreso`, `agregarResuelto`, `estaResuelto`, `calcularLeccionCompletada`, `calcularProgresoCurso`, `buscarLeccionPorId` y `parsearHash`; los tests cubren lección completa/incompleta, porcentajes 0/50/100 %, 1 de 8 = 13 %, curso vacío, datos corruptos, dos cursos sin mezclar progreso y rutas; `node --test` en verde.

- [x] **T4. Persistencia en `js/almacen.js` con tests.** RF-10, RF-11, RF-13
  - Hecho cuando: existen `leerProgreso(storage)` y `guardarProgreso(progreso, storage)` usando la clave `maxcode_progreso_v1`; `tests/almacen.test.js` prueba JSON válido, JSON inválido, ausencia de datos, error de `getItem`/`setItem` y storage inyectado; `node --test` en verde.

- [x] **T5. Estructura HTML, CSS base minimalista y vista de inicio.** RF-1, RNF-1, RNF-4, RNF-6, RNF-8
  - Hecho cuando: `index.html` + `styles.css` + `js/app.js` cargan `contenido.json` por `fetch` y muestran la marca Maxcode, el curso «Lógica de programación» con su barra/porcentaje y sus 8 lecciones en orden, todas pendientes con progreso vacío; incluye `<noscript>` y meta viewport; se ve sin errores en consola al servir con un servidor estático local.

- [x] **T6. Vista de lección y comprobación de respuestas.** RF-2, RF-3, RF-4, RF-5, RF-6, RF-8, RF-8b, RF-9
  - Hecho cuando: al abrir una lección por hash (`#/leccion/<id>`) se ven título, explicación, ejemplo y sus 3 ejercicios con campo, botón «Comprobar» y enlace «Volver al inicio»; probar en el navegador: campo vacío → aviso; respuesta incorrecta → mensaje de error + pista; respuesta correcta → mensaje de acierto; consola limpia.

- [x] **T7. Guardado de progreso, bloqueo de resueltos y avance del curso.** RF-7, RF-10, RF-11, RF-12, RF-13
  - Hecho cuando: al acertar se guarda el progreso en `localStorage` (`maxcode_progreso_v1`), el ejercicio queda deshabilitado con estado «Resuelto», el porcentaje del curso sube en inicio; al recargar se conservan los resueltos; con los 24 ejercicios resueltos se ve 100 % y las 8 lecciones completadas; un valor corrupto en `localStorage` no rompe la página y muestra 0 %.

- [x] **T8. Estilos minimalistas finales, responsive y accesibilidad.** RNF-1, RNF-6, RNF-8
  - Hecho cuando: la página se usa a 320 px de ancho sin scroll horizontal; botones/campos tienen altura táctil ≥ 44 px; foco visible; mensajes con `aria-live="polite"`; estados «Completada»/«Resuelto» no dependen solo del color; `prefers-reduced-motion` respetado; sin recursos externos; revisión visual en móvil y escritorio.

- [x] **T9. Service worker para uso sin conexión.** RNF-7
  - Hecho cuando: existe `sw.js` que cachea `index.html`, `styles.css`, `contenido.json`, `js/logica.js`, `js/almacen.js` y `js/app.js`; se registra desde `js/app.js` (si el navegador lo soporta); tras la primera carga, DevTools → Network Offline → recargar mantiene la página y el curso funcionando; consola sin errores.

- [x] **T10. README, revisión final contra la spec y publicación en GitHub Pages.** Criterios de finalización y entrega
  - Hecho cuando: `README.md` explica cómo ejecutar en local, ejecutar `node --test`, estructura del proyecto, alcance y trabajo futuro (cuentas, otros cursos/lenguajes, ejecución de código, ranking, modo oscuro/estilos, sincronización, racha); `node --test` en verde; recorrido manual de CA-1 a CA-10 documentado (al menos una prueba con qué se probó, esperado y obtenido); repositorio público en GitHub y URL de GitHub Pages accesible desde otro navegador/dispositivo.
  - Evidencia: `README.md`, `.nojekyll`, recorrido CA-1 a CA-10 y verificación de publicación en `docs/pruebas.md`; spec marcada como implementada. Repositorio público: <https://github.com/gaboardo/maxcode> · Sitio: <https://gaboardo.github.io/maxcode/> (`node --test`: 39/39).

---

### Fase 4 — Rediseño visual Arcade (aprobada el 17/12/2026)

- [ ] **T11. Rediseño visual a estilo Arcade (CSS + fuentes locales).** RNF-1, RNF-6, RNF-8, Spec § "Estilo visual: Arcade"
  - Hecho cuando: `styles.css` reemplazado por la paleta Arcade (`--bg:#0a0f24`, `--ink:#f5f1e6`, `--accent:#c6ff4a`, `--muted:#9aa6cf`, `--surface:#141d3f`, `--line:#2b3a72`, `--error:#ff7a59`), tipografía Press Start 2P (acento pixel), Space Grotesk (display/body) y JetBrains Mono (datos) autoalojadas en `fuentes/` (WOFF2, OFL), sin CDN; estructura visual: barra superior, hero a dos columnas con arte, grid de lecciones, tarjetas con bordes 2px, sombras duras 4px/4px `#050814`, botones Press Start 2P, barra de progreso estilo "nivel" con gradiente escalonado; vistas de inicio y lección implementadas según plan §6; responsive a 320px sin scroll horizontal; consola limpia.
  - Sub-tareas sugeridas:
    1. Descargar y colocar fuentes WOFF2 en `fuentes/` + `fuentes.css` con `@font-face`.
    2. Reescribir `styles.css` completo con variables Arcade, componentes y container queries.
    3. Actualizar `index.html` para cargar `fuentes.css` y añadir favicon Arcade.
    4. Verificar en navegador: inicio, lección, responsive 320/390px, foco, contraste, consola.
    5. Ejecutar `node --test` (39/39 en verde) y confirmar que la lógica no se tocó.

- [ ] **T12. Actualizar README, docs/pruebas.md y volver a publicar en GitHub Pages.** Entrega
  - Hecho cuando: `README.md` actualiza la descripción visual (Arcade), capturas y notas; `docs/pruebas.md` añade evidencia del rediseño (CA-1 a CA-10 re-verificadas + responsive); commit y push a `main`; GitHub Pages actualizado; `node --test` 39/39; URL accesible.
