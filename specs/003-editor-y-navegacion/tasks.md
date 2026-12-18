# Tareas 003 — Experiencia tipo editor: barra lateral fija, lección con editor y terminal

Spec: [`spec.md`](spec.md) (aprobada) · Plan: [`plan.md`](plan.md) (aprobado)
Constitución: [`docs/constitution.md`](../../docs/constitution.md) (principio 7 enmendado)

> Estado: **T17–T24 pendientes** (plan, tareas y textos aprobados el 18/12/2026). Regla: una tarea cada vez. En lógica y contenido: primero tests en rojo, después el código, `node --test` en verde, marcar la tarea y parar. En interfaz: construir, verificar en navegador, reportar y parar. La publicación (push) queda en pausa hasta autorización del autor.

- [ ] **T17. Intérprete Python propio (`js/python.js`) y pruebas.** RF-18–RF-21, CA-22
  - Hecho cuando: `MaxcodePython.ejecutar(codigo, opciones)` es un módulo puro (sin DOM ni red) con el subconjunto aprobado: literales, operadores y precedencia, textos y listas (`append`, índices, `len`), variables, `if/elif/else`, `for`/`range`, `def`/`return`/`pass`, comentarios y `print`/`len`/`int`/`str`/`input`/`range`; errores en español del catálogo de la sección 5.3 del plan; límites de pasos y de salida; sin `eval` ni `new Function`; `tests/python.test.js` escrito antes del código y `node --test` en verde.
  - Notas: (pendiente de implementación).

- [ ] **T18. Metadatos técnicos en `contenido.json` y validación de las 30 ejecuciones.** RF-22, RF-23, CA-22
  - Hecho cuando: los cursos declaran `archivoEditor` y `lenguaje` (`python` → `script.py`/`python`; `logica` → `respuesta.txt`/`texto`); los 30 ejercicios de Python tienen `ejecucion` con `plantilla` (con `{{codigo}}`), `entrada` opcional y `salida` exacta según la tabla del plan; los textos aprobados no cambian; `tests/contenido.test.js` valida los metadatos separándolos de la comparación exacta de contenido; `tests/python.test.js` valida que la respuesta correcta de cada ejercicio produce exactamente su `salida`; `node --test` en verde.
  - Notas: (pendiente de implementación).

- [ ] **T19. Transformaciones y resaltado del editor (`js/editor.js`).** RF-13–RF-16, CA-20, CA-21
  - Hecho cuando: `MaxcodeEditor` expone `indentar`, `desindentar`, `nuevaLinea`, `alternarComentario`, `moverLineas`, `autoCerrar` y `tokenizarPython` con el comportamiento del plan; `tests/editor.test.js` escrito antes del código cubre selecciones, cursor, extremos, comentarios, auto-cierre y todos los tipos de token (concatenación exacta incluida); `node --test` en verde.
  - Notas: (pendiente de implementación).

- [ ] **T20. Lógica pura de navegación y ejercicio inicial (`js/logica.js`).** RF-4, RF-5, RF-9, CA-18, CA-19
  - Hecho cuando: `buscarPrimeraLeccionPendiente(cursos, resueltos)` e `indiceEjercicioInicial(curso, leccion, resueltos)` están implementadas y exportadas, con pruebas de primer pendiente entre cursos, curso completo, todos completos (primera lección/ejercicio), datos inválidos o vacíos y lección sin ejercicios; pruebas antes del código y `node --test` en verde.
  - Notas: (pendiente de implementación).

- [ ] **T21. Cáscara, barra lateral/drawer e inicio compacto.** RF-1–RF-5, RF-23, CA-17, CA-18
  - Hecho cuando: `index.html` incluye la sidebar (`#barra-lateral`), el telón, la cabecera móvil con botón «Cursos» (`aria-controls`, `aria-expanded`), el `<dialog>` de atajos y la carga de `js/python.js` y `js/editor.js`; `styles.css` tiene sidebar fija ≥ 960 px, drawer < 960 px y tarjetas resumen; `js/app.js` pinta la sidebar con nombre, % y estados, marca la lección actual con `aria-current`, gestiona el drawer (Escape, telón, enlace, foco, `inert`, scroll bloqueado, paso a escritorio) y un inicio compacto con tarjetas «Continuar» y botón principal al primer pendiente; `tests/interfaz.test.js` actualizado a los nuevos contratos; verificado en navegador en escritorio y 320/375 px; `node --test` en verde.
  - Notas: la vista de lección sigue siendo la anterior en esta tarea; se sustituye en T22.

- [ ] **T22. Vista de lección tipo IDE: un ejercicio a la vez, editor con resaltado, terminal y acciones.** RF-6–RF-12, RF-18–RF-19 (UI), RF-22 (plantilla), CA-19–CA-20, CA-22–CA-24
  - Hecho cuando: la lección usa el layout de dos zonas (40/60 en escritorio, apilado en estrecho) con etiqueta de curso/lección, título, descripción opcional, explicación, ejemplo (`<p>`/`<pre>`), enunciado y «Ejercicio N de 3»; el editor muestra pestaña (`script.py`/`respuesta.txt`), números de línea, línea activa, resaltado Python en capa `aria-hidden`, textarea accesible y scroll sincronizado; la Terminal (`aria-live`) muestra la ayuda inicial, la salida/errores reales de `▶ Ejecutar` en Python (con plantilla y entrada) y el resultado de Comprobar en Lógica; Comprobar aplica las reglas actuales (vacío/incorrecto con pista/acierto), guarda progreso, marca «Lección completada ✓» y actualiza la sidebar; los resueltos quedan en solo lectura con «Resuelto ✓» y acierto, y `▶ Ejecutar` sigue activo; Anterior/Siguiente funcionan con el primer pendiente al entrar y borradores en memoria; `tests/interfaz.test.js` ampliado; verificado en navegador con ambos cursos, recarga y 320/375 px; `node --test` en verde.
  - Notas: (pendiente de implementación).

- [ ] **T23. Atajos tipo VS Code, auto-cierre, diálogo «Atajos» y «Reiniciar».** RF-13, RF-15–RF-17, CA-20, CA-21
  - Hecho cuando: dentro del editor funcionan `Tab`, `Shift+Tab`, `Enter` con autoindentación (y 4 espacios tras `:`), `Ctrl/Cmd+/` (Python), `Alt+↑/↓`, `Ctrl/Cmd+Enter` (ejecutar en Python, comprobar en Lógica), `Ctrl/Cmd+Shift+Enter` (comprobar en Python) y el auto-cierre de `(`, `[`, `"`, `'`; los botones muestran su atajo en `title`/`aria-keyshortcuts`; el diálogo «Atajos del editor» abre con el botón, lista los atajos y se cierra con Escape o «Cerrar» devolviendo el foco; «Reiniciar» confirma solo si hay texto, vuelve al texto estable, limpia terminal/feedback y no toca el progreso, deshabilitado en resueltos; verificado con teclado real en navegador; `tests/interfaz.test.js` actualizado; `node --test` en verde.
  - Notas: (pendiente de implementación).

- [ ] **T24. Caché `maxcode-1.3.0`, verificación completa, documentación y commit local (sin publicar).** RNF-7, CA-25, CA-26, Entrega
  - Hecho cuando: `sw.js` usa `maxcode-1.3.0` con 15 entradas (incluidos `./js/python.js` y `./js/editor.js`); `tests/sw.test.js` actualizado; `node --test` en verde; verificación manual de CA-17 a CA-26 y offline con el servidor detenido (inicio, lección y `▶ Ejecutar` desde caché, consola limpia); `README.md` describe la experiencia 1.3.0 (sidebar, editor, terminal e intérprete propio), `docs/pruebas.md` añade T17–T24 y CA-17 a CA-26, `plan.md`/`tasks.md`/`MEMORY.md` actualizados; commit local en `main`; **sin `push`** hasta autorización del autor.
  - Notas: (pendiente de implementación).
