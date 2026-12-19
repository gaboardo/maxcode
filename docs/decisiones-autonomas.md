# Decisiones autónomas — Maxcode (versión 1.3.0)

> Autor dormido: este documento recoge las decisiones que se tomaron sin su aprobación previa para poder seguir avanzando, y una sección de preguntas que requieren su respuesta. Nada de esto se publica hasta que el autor lo autorice (`git push` en pausa).

## 1. Decisiones tomadas (ya implementadas)

Todas las decisiones siguientes están implementadas, probadas con `node --test` (90/90 en verde) y verificadas en navegador a 1280 / 375 / 320 px. Ver `MEMORY.md`, `specs/003-editor-y-navegacion/tasks.md` y `docs/pruebas.md`.

### Especificación y plan (ya aprobados por el autor)
- Spec 001 y spec 002 implementadas; spec 003 aprobada (25486d7) con plan, tareas y textos aprobados exactos (plan §7). Los textos aprobados no se cambian.

### T17–T20 (commit 71e8620)
- Intérprete Python propio en `js/python.js`: `MaxcodePython.ejecutar(codigo, opciones)` → `{ok, salida, error}`, límites 20 000 pasos / 10 000 salida, sin `eval`/`new Function`/DOM/red, catálogo de errores en español (plan §5.3).
- Metadatos técnicos en `contenido.json`: `archivoEditor`/`lenguaje` por curso (`logica`: `respuesta.txt`/`texto`; `python`: `script.py`/`python`) y `ejecucion` (`plantilla` con `{{codigo}}`, `entrada` opcional, `salida`) en los 30 ejercicios de Python.
- Editor puro en `js/editor.js`: `indentar`, `desindentar`, `nuevaLinea`, `alternarComentario`, `moverLineas`, `autoCerrar`, `tokenizarPython`.
- Navegación pura en `js/logica.js`: `buscarPrimeraLeccionPendiente(cursos, resueltos)` e `indiceEjercicioInicial(curso, leccion, resueltos)`.

### T21 (commit 5875f2d)
- Cáscara, barra lateral fija ≥ 960 px y drawer < 960 px con telón, Escape, retorno de foco, `inert`; inicio compacto con 2 tarjetas de curso y «Continuar».

### T22 (commit 34ab33a)
- Vista de lección tipo IDE (`renderizarLeccionActual`): layout 40/60, etiqueta curso/lección, título, «Lección completada ✓», descripción, Explicación, Ejemplo, enunciado «Ejercicio N de 3`, editor con pestaña, chip, gutter, línea activa, capa de resaltado `aria-hidden`, Terminal `aria-live=polite`, `▶ Ejecutar` con plantilla+entrada, Comprobar, resueltos solo lectura, borradores en memoria, Anterior/Siguiente.
- Fix visual T21 incluido: `.btn.barra-lateral__cerrar { display: none }` en escritorio.
- `node --test` → 86/86.

### T23 (commit b409334)
- `keydown` en el textarea ignorando `isComposing`; en `readOnly` solo Python permite `Ctrl/Cmd+Enter` (ejecuta).
- Atajos: `Tab`/`Shift+Tab`, `Enter` (autoindentación, 4 espacios tras `:`), `Ctrl+/` (comentar solo Python), `Alt+↑/↓` (mover líneas), `Ctrl+Enter` (▶ Ejecutar Python / Comprobar Lógica), `Ctrl+Shift+Enter` (Comprobar Python).
- Auto-cierre `(`, `[`, `"`, `'` con **overtype skip**: si el carácter siguiente al cursor coincide, se salta el cierre existente en lugar de duplicarlo (evita `print("Hola")` → `print(""Hola"")` al teclear la segunda comilla). Documentado en plan §4.4 y aquí.
- Botones `▶ Ejecutar` / `Comprobar` con `title` y `aria-label` iguales («Ejecutar (Ctrl+Enter)», «Comprobar (Ctrl+Shift+Enter)» / «Comprobar (Ctrl+Enter)») y `aria-keyshortcuts`.
- Diálogo `<dialog id="dialogo-atajos">`: filas aprobadas con `<kbd>`, nota Mac, abre con `showModal()` (fallback `open`), cierra con Escape (nativo) o botón «Cerrar», devuelve foco al botón «Atajos» vía evento `close`; `aria-controls="dialogo-atajos"` en el botón.
- «Reiniciar»: confirmación exacta `'¿Borrar lo que escribiste? Tu progreso no cambia.'`, restaura `textoEstable` (vacío en no resuelto), resetea terminal a ayuda, limpia feedback/`aria-invalid`/borrador, enfoca editor y fija selección al final; no toca `localStorage`/progreso; deshabilitado en resueltos o vacío.

### T24 (commit 91b39b7)
- `sw.js`: `CACHE = 'maxcode-1.3.0'` con 15 entradas (`./js/python.js` y `./js/editor.js` incluidas); limpieza de `maxcode-1.2.0`.
- `tests/sw.test.js` y `tests/interfaz.test.js` actualizados (caché 1.3.0).
- `README.md` a versión 1.3.0 (90 pruebas); `docs/pruebas.md` con T17–T24 y CA-17 a CA-26; `plan.md`/`tasks.md`/`MEMORY.md` actualizados.
- Verificación offline real: servidor detenido; inicio, lección y `▶ Ejecutar` funcionan desde caché; consola limpia.
- **Commit local en `main`; `git push` en pausa hasta autorización expresa del autor.**

## 2. Preguntas para el autor (requieren su respuesta)

Estos puntos no se resuelven sin el autor. Se anotan aquí y se sigue avanzando en lo demás mientras tanto.

| # | Pregunta | Contexto |
|---|----------|----------|
| P1 | ¿Autoriza el `git push` a `main` (remoto `https://github.com/gaboardo/maxcode`) y la verificación de CA-17 a CA-26 en GitHub Pages? | Toda la entrega (T17–T24) está en commits locales sin push (HEAD `91b39b7`, `origin/main` en `fd866de`). |
| P2 | ¿Valida los textos nuevos de la interfaz y del intérprete (plan §7, catálogo §5.3) ya implementados? | Se usaron los textos aprobados con el plan; si quiere algún ajuste, se hace antes del push. |
| P3 | ¿Confirma que la demo aparte (ideas nuevas de cursos/lecciones/funciones) puede crearse fuera del proyecto sin integrarse? | No se integrará sin su aprobación; va en una carpeta separada de `proyecto-final`. |
| P4 | ¿Quiere que se investigue más el fallback al modelo `opencodejob` o se descarta por no localizarse? | `tools.opencode.models` devolvió 213 modelos (proveedor `opencode`); no se encontró `opencodejob`. Ver sección 3. |

## 3. Fallback al modelo `opencodejob` (investigación)

- Se consultó `tools.opencode.models`: 213 modelos disponibles, proveedor `opencode`.
- **No se localizó ningún modelo llamado `opencodejob`.**
- No hay evidencia de que exista un modelo con ese identificador en la configuración actual de OpenCode.
- **Recomendación:** no configurar fallback a `opencodejob` hasta confirmar con el autor si el identificador es correcto o si se refiere a otro nombre/proveedor. Si el autor confirma el nombre exacto, se puede añadir como fallback en la configuración de la sesión.

---

**Estado del árbol:** limpio. Último commit local `91b39b7` (T24). Sin push.
