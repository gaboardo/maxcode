# Spec 003 — Experiencia tipo editor: barra lateral fija, lección con editor y terminal

Estado: **aprobada por el autor** (18/12/2026), incluida la enmienda del principio 7 de la constitución

> **Actualizaciones aprobadas por el autor el 18/12/2026:**
> - **Enmienda 01 — Terminal transparente** ([`enmienda-terminal-transparente.md`](enmienda-terminal-transparente.md)): enmienda RF-18, RF-22 y CA-22. Al pulsar `▶ Ejecutar` en Python, la Terminal muestra el programa ejecutado, la entrada simulada (si existe) y la salida o el error. El resto de la Terminal no cambia.
> - **Spec 004 — Navegación por curso sin barra lateral** ([`../004-navegacion-por-curso/spec.md`](../004-navegacion-por-curso/spec.md)): sustituye RF-1–RF-4, las menciones a la barra lateral en RF-6, RF-9, RNF-5 y CA-24, el caso límite del drawer, CA-17 y CA-18 (pasan a CA-27, CA-28 y CA-30) y RNF-7 (caché `maxcode-1.4.0`); amplía RF-5 con `#/curso/<id>`. El resto de esta spec (lección tipo IDE, editor, atajos, Terminal con la enmienda 01, intérprete y metadatos) sigue vigente.
>
> Los requisitos y textos nuevos están en la enmienda 01 y en la spec 004; las tareas T26–T29 se ejecutan después de T25.

## Contexto y objetivo

La spec 002 dejó el inicio con tarjetas apiladas que listan todas las lecciones y la vista de lección con los 3 ejercicios a la vez en campos de texto simples. El autor revisó la versión local y pidió acercarla a Codedex:

- No querer bajar la página para elegir curso y lección: la navegación debe estar siempre accesible.
- Lección tipo IDE: instrucciones a la izquierda; a la derecha un editor con pestaña de archivo, números de línea, resaltado y atajos tipo VS Code; debajo una terminal donde se escribe, se ejecuta y se ve si el código está bien.
- Un ejercicio cada vez, como en Codedex.

Esta spec **sustituye la experiencia de interfaz** de las specs 001 y 002 (inicio, vista de lección y presentación de ejercicios). Se mantienen intactos: el contenido aprobado (lecciones, explicaciones, ejemplos, enunciados, respuestas y pistas), las reglas de comparación (`texto`, `expresion`, `numero`, `codigo`), las claves y el guardado de progreso en `localStorage` (`maxcode_progreso_v1`) y la publicación estática sin servidor.

## Decisiones confirmadas con el autor (18/12/2026)

- **Terminal y ejecución:** lo más parecido posible a Codedex. Se implementa un **intérprete Python propio en JavaScript puro** para el subconjunto del curso: «Ejecutar» ejecuta de verdad el código escrito y la terminal muestra la salida real o el error. Sin Pyodide ni librerías/CDNs externos.
- **Alcance:** la nueva vista tipo editor + terminal aplica a **ambos cursos** (lógica y Python), con la misma navegación lateral.
- **Ejercicios:** **uno a la vez** con «Ejercicio N de 3» y botones Anterior/Siguiente; al resolver los 3 se completa la lección.
- **Navegación e inicio:** **barra lateral fija** en escritorio (drawer en móvil) con cursos y lecciones; el **inicio queda compacto** (tarjetas resumen sin listas largas).

## Cambio de constitución propuesto

El principio 7 actual («No se ejecuta código del usuario») se enmienda para permitir la ejecución aislada:

> **7. Ejecución aislada y acotada.** La corrección oficial de un ejercicio sigue siendo comparar la respuesta escrita con la respuesta correcta según su regla (`texto`, `expresion`, `numero`, `codigo`). Cuando la lección ofrece «Ejecutar», el código del alumno se interpreta en un intérprete propio escrito en JavaScript puro, sin `eval`, sin `new Function`, sin librerías externas y sin red, con límite de pasos y de salida, y solo para el subconjunto enseñado en el curso.

Sin la aprobación de esta enmienda no se implementa la ejecución real.

## Requisitos funcionales

### 1. Navegación lateral y inicio compacto

- RF-1: En escritorio (≥ 960 px) hay una **barra lateral fija** visible en todas las vistas (inicio y lección), con scroll propio si hace falta, que lista los cursos en el orden del JSON. Cada curso muestra su nombre, su porcentaje y sus lecciones en orden; cada lección indica su estado (completada o pendiente, con texto además de color) y la lección actual queda marcada (`aria-current`).
- RF-2: Hacer clic en una lección de la barra lateral abre esa lección sin desplazar ni recargar la página. La barra lateral incluye un enlace «Inicio».
- RF-3: En pantallas estrechas (< 960 px) la barra lateral se convierte en un **drawer** lateral oculto que se abre con un botón «Cursos» en la cabecera (`aria-expanded`, `aria-controls`), se cierra con Escape, tocando fuera o al elegir una lección, y devuelve el foco al botón. Soporta 320 px sin scroll horizontal.
- RF-4: El **inicio compacto** conserva hero con kicker genérico, título, lead aprobado y avance global, y muestra **una tarjeta resumen por curso** (nombre, %, barra accesible y «N de M lecciones completadas»), **sin la lista larga de lecciones** (esa lista vive en la barra lateral). Cada tarjeta tiene un botón «Continuar» que abre la primera lección pendiente del curso (o la primera si está completo). El botón principal del hero abre la primera lección pendiente de todos los cursos.
- RF-5: Las rutas siguen siendo `#/` y `#/leccion/<id>`; una ruta desconocida vuelve al inicio. Al abrir una lección se muestra su **primer ejercicio pendiente** (o el primero si todos están resueltos).

### 2. Vista de lección tipo IDE

- RF-6: La lección se divide en dos zonas dentro del área principal, junto a la barra lateral:
  - **Instrucciones (izquierda):** etiqueta de curso y lección (`Python básico · Lección 1 de 10`), título, descripción (opcional, solo si existe), explicación, ejemplo (en `<pre>` si es multilínea; en `<p>` si es de una línea) y el enunciado del ejercicio actual con «Ejercicio N de 3». Si la lección está completada se muestra el aviso «Lección completada ✓».
  - **Editor + terminal (derecha):** editor con pestaña de archivo, números de línea, área editable, barra de acciones y estado de la comprobación; debajo, terminal.
- RF-7: En escritorio las dos zonas se ven lado a lado (instrucciones ~40 %, editor ~60 %); en pantallas estrechas se apilan en orden: instrucciones, editor, terminal. Desde 320 px no hay scroll horizontal de página (el código puede desplazarse dentro del editor).
- RF-8: La pestaña del editor muestra **`script.py`** para el curso de Python y **`respuesta.txt`** para Lógica. El curso de Lógica no se presenta como código Python.
- RF-9: Solo se muestra **un ejercicio a la vez**. Hay botones «← Anterior» y «Siguiente →» (deshabilitados en los extremos) y texto «Ejercicio N de 3». Al resolver los 3 ejercicios se marca la lección como completada en cabecera, barra lateral e inicio, y se guarda el progreso como hasta ahora. Se puede navegar entre ejercicios aunque no estén resueltos.
- RF-10: Los ejercicios ya resueltos se abren en modo solo lectura (sin poder editar ni volver a comprobar) y muestran «Resuelto ✓» y el mensaje de acierto; el progreso persistido se conserva tras recargar.
- RF-11: **Acciones del ejercicio:**
  - `▶ Ejecutar` (solo curso Python): ejecuta el código en el intérprete propio y muestra la salida en la Terminal. No modifica el progreso.
  - `Comprobar` (ambos cursos): aplica la regla de comparación del ejercicio. Vacío → aviso y foco en el editor; incorrecto → error + pista sin resolver; correcto → resuelto, guarda progreso, muestra «¡Correcto! Muy bien.» y actualiza el estado de lección.
  - El estado del ejercicio (error/aviso/acierto) y la Terminal se anuncian con `aria-live="polite"` / `role="status"`.
- RF-12: En Lógica no hay ejecución de Python: la Terminal muestra el resultado de «Comprobar» (aviso, error con pista o acierto) y no se muestra el botón `▶ Ejecutar`.

### 3. Editor de código y atajos tipo VS Code

- RF-13: El editor usa fuente monoespaciada (JetBrains Mono autoalojada), números de línea, línea activa resaltada, pestaña con nombre de archivo, `spellcheck="false"`, `autocapitalize="off"`, `autocomplete="off"`, `autocorrect="off"` y etiqueta accesible (`aria-label` o `<label>`). Debe funcionar con teclado y táctil desde 320 px.
- RF-14: En Python el editor tiene **resaltado de sintaxis** propio para el subconjunto del curso: comentarios (`#`), strings `"…"`/`'…'`, números, palabras clave (`def`, `return`, `if`, `elif`, `else`, `for`, `in`, `and`, `or`, `not`, `True`, `False`, `None`), funciones integradas (`print`, `len`, `int`, `str`, `input`, `range`) y operadores. La capa resaltada es decorativa (`aria-hidden`), el texto editable real es el del campo accesible. En Lógica no hay resaltado de Python.
- RF-15: **Atajos dentro del editor** (no interfieren fuera de él):
  - `Tab`: inserta 4 espacios (o sangra la selección).
  - `Shift+Tab`: quita 4 espacios de sangría (o desindenta la selección).
  - `Enter`: conserva la sangría de la línea actual y, si la línea termina en `:`, añade 4 espacios.
  - `Ctrl+/` (`Cmd+/` en Mac): comenta/descomenta la línea o selección con `# ` (solo Python).
  - `Alt+↑` / `Alt+↓`: mueve la línea actual (o selección) arriba/abajo.
  - `Ctrl+Enter` (`Cmd+Enter`): en Python pulsa `▶ Ejecutar`; en Lógica pulsa `Comprobar`.
  - `Ctrl+Shift+Enter` (`Cmd+Shift+Enter`): pulsa `Comprobar` en Python.
  - Auto-cierre básico al escribir: `(` → `)`, `[` → `]`, `"` → `"`, `'` → `'` (con el cursor en el interior).
- RF-16: Hay un botón «Atajos» (`?`/teclado) que abre un diálogo accesible con la lista de atajos y se cierra con Escape o el botón Cerrar. Los botones de acción muestran su atajo en `title`/texto accesible.
- RF-17: Botón «Reiniciar» junto al editor que devuelve el campo al último texto estable (vacío en un ejercicio nuevo; la respuesta guardada si estaba resuelto), sin afectar al progreso. Confirma solo si hay texto sin comprobar.

### 4. Terminal e intérprete Python propio

- RF-18: La Terminal es un panel monoespaciado oscuro bajo el editor, con título «Terminal», scroll propio y `aria-live="polite"`. Estado inicial: mensaje de ayuda («Pulsa ▶ Ejecutar para ver la salida de tu código.» u homólogo en Lógica). En Python, al pulsar `▶ Ejecutar` se limpia, se ejecuta el código y se muestran las líneas de salida (`print`) o el error en español; si termina sin salida y sin error, se indica «(El código se ejecutó sin errores y sin salida)». Cada ejecución es independiente (nuevo entorno, sin estado previo).
- RF-19: **Intérprete Python propio** en `js/python.js`, función pura testeable con `node --test`, que soporta el subconjunto del curso:
  - Literales: números enteros y decimales, strings con comillas dobles o simples y escapes básicos, booleanos `True`/`False`, `None`, listas `[...]`.
  - Operadores: `+`, `-`, `*`, `/`, `//`, `%`, paréntesis, unario `-`, comparaciones `==`, `!=`, `<`, `>`, `<=`, `>=`, lógicos `and`, `or`, `not`, concatenación de strings y repetición con `*`.
  - Indexación `lista[i]` y método `lista.append(valor)`.
  - Variables y reasignación (`=`), comentarios `#`.
  - Bloques por sangría: `if` / `elif` / `else`, `for i in range(...)`, `def nombre(params):` y `return`; `pass` para bloques vacíos.
  - Funciones integradas: `print(...)` (varios argumentos separados por espacio y salto de línea), `len(...)`, `int(...)`, `str(...)`, `input([mensaje])`, `range(...)`.
- RF-20: **Errores en español, con tipo y explicación breve**, sin romper la página: p. ej. «Error de sintaxis: …», «Nombre no definido: edad», «Error de tipo: …», «Error de índice: …», «División entre cero», «Indentación incorrecta». El error se muestra en la Terminal con estilo de error y no modifica el progreso.
- RF-21: **Límites de seguridad:** máximo de pasos de ejecución (p. ej. 20 000) y de caracteres de salida (p. ej. 10 000), con error «La ejecución superó el límite permitido». Nunca se usa `eval` ni `new Function`; el código del alumno no accede a DOM, red, `localStorage` ni al ámbito global.
- RF-22: Los ejercicios de Python son fragmentos de una línea (aprobados en la spec 002) que no siempre forman un programa completo (`if …:`, `for …:`, `def …:`, `return …`). Para que `▶ Ejecutar` tenga sentido sin tocar textos ni respuestas, `contenido.json` añade **metadatos técnicos** por ejercicio:
  - `ejecucion.plantilla`: texto con `{{codigo}}` donde se inserta la respuesta del alumno; por defecto `{{codigo}}`. Permite añadir variables de contexto, cuerpo de bloque o llamada de prueba (p. ej. `edad = 18\n{{codigo}}\n    print("Puedes entrar")`).
  - `ejecucion.entrada`: lista opcional de textos que consumen las llamadas a `input()` (simula la entrada del usuario).
  - `ejecucion.salida`: salida estándar esperada al ejecutar la respuesta correcta con esa plantilla (se usa para pruebas y para verificar el intérprete; no se muestra antes de ejecutar).
  El editor solo muestra la línea del alumno; la plantilla es contexto de prueba oculto. Los campos de contenido aprobados no cambian.
- RF-23: `contenido.json` añade también metadatos técnicos por curso (`archivoEditor`, `lenguaje`) para la pestaña y el resaltado: `python` → `script.py` / `python`; `logica` → `respuesta.txt` / `texto`.

## Requisitos no funcionales

- RNF-1: Stack mínimo intacto: HTML, CSS y JavaScript puros, sin frameworks, librerías, npm, bundler ni recursos externos. El resaltado, el editor y el intérprete son propios. Sin peticiones de red nuevas.
- RNF-2: La lógica pura (comparación, progreso, intérprete Python y transformaciones del editor) vive en módulos JS sin DOM y se prueba con `node --test`; la interfaz solo pinta y atiende eventos.
- RNF-3: Los textos aprobados de `contenido.json` (explicaciones, ejemplos, enunciados, respuestas y pistas de ambos cursos) no se modifican; `tests/contenido.test.js` lo sigue verificando contra los `.md`.
- RNF-4: Accesibilidad: foco visible, navegación completa por teclado, roles y etiquetas, `aria-live` en feedback y Terminal, estados con texto además de color, controles táctiles ≥ 44 px, contraste AA y respeto por `prefers-reduced-motion`.
- RNF-5: Responsive desde 320 px sin scroll horizontal; el editor puede hacer scroll interno de código y la barra lateral tiene scroll propio.
- RNF-6: `node --test` en verde tras cada tarea; no se degradan las pruebas existentes de lógica, almacén, contenido ni service worker.
- RNF-7: El service worker sube la caché a `maxcode-1.3.0` e incluye los nuevos archivos JS/CSS; el sitio sigue funcionando sin conexión.

## Casos límite

- Respuesta vacía o solo espacios al pulsar Comprobar → aviso, sin progreso, sin ejecutar.
- Código de Python con error de sintaxis, variable no definida, índice fuera de rango, división entre cero o bucle infinito → error en la Terminal, sin colgar la página.
- Ejercicio de Python resuelto: `Comprobar` deshabilitado y editor de solo lectura; `▶ Ejecutar` sigue mostrando la salida de la respuesta guardada.
- Lección sin descripción (Lógica) → no se muestra párrafo vacío. Ejemplo de una línea vs. multilínea → `<p>` vs `<pre>`.
- Curso o lección sin ejercicios → no rompe la vista; progreso 0 %; sin errores de consola.
- Drawer abierto en móvil → Escape, backdrop o clic en lección lo cierran y devuelven el foco; sin scroll de fondo.
- `input()` sin entradas restantes → devuelve cadena vacía sin bloquearse (o error controlado documentado en el intérprete).
- Progreso guardado de versiones anteriores (`maxcode_progreso_v1`) sigue siendo válido.

## Fuera de alcance

- Python completo (POO, clases, imports, archivos, excepciones, generadores, lambdas, decoradores, etc.).
- Pyodide/WASM, Monaco, CodeMirror, CodePen u otras librerías o editores incrustados.
- Terminal interactiva con entrada escrita en vivo por el usuario: `input()` usa `ejecucion.entrada` del ejercicio; el alumno puede probar en el editor la respuesta del ejercicio.
- Depurador paso a paso, breakpoints, autocompletado IntelliSense, multi-cursor o extensiones de VS Code.
- Cambios en textos, respuestas, pistas, reglas de comparación, contenido o sistema de progreso.
- Publicación (se hará cuando el autor lo autorice, tras revisar).

## Estrategia de pruebas

1. **`tests/python.test.js`** (nuevo, primero en rojo): intérprete Python puro: expresiones y precedencia, strings, listas, variables, `print`, `len`/`int`/`str`, `input` con entradas, `if/elif/else`, `for`/`range`, `def`/`return`/`pass`, comentarios, errores en español y límites de pasos/salida. Validar que las 30 `ejecucion` de Python con su respuesta correcta producen exactamente `ejecucion.salida` y sin error.
2. **`tests/editor.test.js`** (nuevo, primero en rojo): transformaciones puras del editor: Tab/Shift+Tab (con y sin selección), Enter con autoindentación tras `:`, comentar/descomentar con `# `, mover línea arriba/abajo, auto-cierre de parejas y tokenizador de resaltado Python (sin HTML).
3. **`tests/contenido.test.js`**: valida los nuevos metadatos técnicos (archivo/lenguaje por curso, `ejecucion` completo en los 30 ejercicios Python, plantilla con `{{codigo}}`, `salida` string) sin cambiar las comprobaciones exactas de textos.
4. **`tests/interfaz.test.js`**: regresión estática de la nueva interfaz (sidebar/drawer, pestaña `script.py`/`respuesta.txt`, números de línea, Terminal, botones Ejecutar/Comprobar/Anterior/Siguiente/Atajos/Reiniciar, diálogo de atajos, `aria-live`, caché `maxcode-1.3.0`).
5. **`tests/sw.test.js`**: archivos nuevos en la lista de caché y todos presentes en disco.
6. **Navegador (manual, escritorio y 320/375 px):** sidebar fija y drawer; inicio compacto; un ejercicio a la vez; Anterior/Siguiente; editor con números de línea y resaltado; atajos (`Tab`, `Shift+Tab`, `Enter`, `Ctrl+/`, `Alt+↑/↓`, `Ctrl+Enter`, `Ctrl+Shift+Enter`) y auto-cierre; `▶ Ejecutar` con `print("Hola")`, `print("Hola" * 3)`, `print((2 + 3) * 4)`, un `if` con contexto y errores de sintaxis/NameError; `Comprobar` vacío/error/acierto y progreso; lección de Lógica; recarga y persistencia; offline con el servidor detenido; consola limpia.

## Criterios de aceptación

- CA-17: La barra lateral fija está visible sin bajar en escritorio y permite cambiar de curso y lección desde cualquier vista; en móvil el drawer se abre/cierra correctamente y no hay scroll horizontal a 320 px.
- CA-18: El inicio es compacto: hero con avance global y dos tarjetas resumen con su %, barra y «Continuar», sin listas largas de lecciones.
- CA-19: La lección muestra un solo ejercicio a la vez con «Ejercicio N de 3», Anterior/Siguiente y primer pendiente al abrir; al resolver los 3 se marca la lección completada y persiste tras recargar.
- CA-20: El editor muestra pestaña `script.py` (Python) o `respuesta.txt` (Lógica), números de línea, fuente monoespaciada y, en Python, resaltado de sintaxis; es accesible y usable con teclado y táctil.
- CA-21: Los atajos Tab/Shift+Tab, Enter con autoindentación, Ctrl+/ (Python), Alt+↑/↓, Ctrl+Enter, Ctrl+Shift+Enter y el auto-cierre funcionan; el diálogo «Atajos» los lista y se cierra con Escape.
- CA-22: `▶ Ejecutar` en Python ejecuta de verdad en el intérprete propio y la Terminal muestra la salida correcta de `print("Hola")` → `Hola` y de los casos con contexto, o el error en español ante código inválido, sin colgarse ni tocar el progreso.
- CA-23: `Comprobar` aplica las reglas `codigo`/`texto`/`expresion`/`numero`: vacío → aviso; incorrecto → error + pista; correcto → resuelto, guardado y «Lección completada ✓» al resolver los 3.
- CA-24: Lógica usa la misma vista (sidebar, editor `respuesta.txt`, Terminal de resultado, un ejercicio a la vez) conservando su contenido y reglas; el progreso de ambos cursos sigue siendo independiente.
- CA-25: Responsive desde 320 px sin scroll horizontal, foco visible, `aria-live` en feedback/Terminal, controles táctiles ≥ 44 px, `prefers-reduced-motion` respetado y consola limpia.
- CA-26: Caché `maxcode-1.3.0` con todos los archivos nuevos; el sitio funciona sin conexión; `node --test` en verde (intérprete, editor, contenido, interfaz, SW y pruebas previas).

## Enmienda de documentos

Al aprobarse esta spec se actualizan `docs/constitution.md` (principio 7), `specs/001-lecciones-cortas/` y `specs/002-curso-python/` con una nota de qué requisitos de interfaz quedan sustituidos por la spec 003. No se toca el contenido aprobado.

## Autoría y revisión

Los textos visibles nuevos de la interfaz (mensajes de Terminal, errores del intérprete, ayuda de atajos) los redacta el asistente y los revisa/aprueba el autor antes de darlos por buenos, igual que el resto del contenido. La spec requiere aprobación explícita del autor antes de pasar al plan y a las tareas.
