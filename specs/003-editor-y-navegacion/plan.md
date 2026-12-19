# Plan 003 — Experiencia tipo editor: barra lateral fija, lección con editor y terminal

Estado: **aprobado por el autor** (18/12/2026), incluidos los textos nuevos y el catálogo de errores; **enmienda 01 de Terminal transparente aprobada** el 18/12/2026 (sección 13)
Spec: [`spec.md`](spec.md) — aprobada por el autor (18/12/2026), incluida la enmienda del principio 7 de la constitución y la [enmienda 01](enmienda-terminal-transparente.md) de Terminal transparente
Constitución: [`docs/constitution.md`](../../docs/constitution.md) (principio 7 enmendado)

## 1. Resumen de la solución

Cambio de experiencia sobre la base actual, sin frameworks, sin librerías ni recursos externos:

- **Dos módulos puros nuevos** probados con `node --test`:
  - `js/python.js`: intérprete Python propio para el subconjunto del curso (sin `eval`, sin `new Function`, sin DOM, sin red), con límite de pasos y de salida.
  - `js/editor.js`: transformaciones de texto del editor (Tab/Shift+Tab, Enter con autoindentación, comentar, mover líneas, auto-cierre) y tokenizador para el resaltado de sintaxis Python.
- **`js/logica.js`**: dos funciones puras nuevas de navegación (`buscarPrimeraLeccionPendiente` e `indiceEjercicioInicial`).
- **`contenido.json`**: metadatos técnicos por curso (`archivoEditor`, `lenguaje`) y `ejecucion` por ejercicio de Python (plantilla con contexto, entrada simulada y salida esperada). Ningún texto aprobado cambia.
- **Interfaz (`index.html`, `styles.css`, `js/app.js`)**:
  - Barra lateral fija en escritorio (≥ 960 px) y drawer en móvil, con cursos, porcentajes, lecciones y estados, siempre accesible.
  - Inicio compacto: hero actual + dos tarjetas resumen con «Continuar» (sin listas largas de lecciones).
  - Lección tipo IDE: instrucciones a la izquierda (≈ 40 %), editor + terminal + barra Anterior/Siguiente a la derecha (≈ 60 %); un ejercicio a la vez; fuente monoespaciada, pestaña `script.py` / `respuesta.txt`, números de línea, línea activa, resaltado Python, atajos tipo VS Code, botones `▶ Ejecutar` / `Comprobar` / `Reiniciar` / `Atajos` y terminal.
- **`sw.js`**: caché `maxcode-1.3.0` con los dos JS nuevos (15 entradas).
- **Pruebas**: `tests/python.test.js` y `tests/editor.test.js` nuevos; ampliación de `tests/logica.test.js`, `tests/contenido.test.js`, `tests/sw.test.js` y `tests/interfaz.test.js`. Verificación manual en navegador (escritorio y 320/375 px) y offline.

## 2. Archivos y responsabilidades

| Archivo | Cambio |
| --- | --- |
| `js/python.js` **(nuevo)** | Intérprete Python puro. API `MaxcodePython.ejecutar(codigo, opciones)` → `{ ok, salida, error }`. |
| `js/editor.js` **(nuevo)** | Lógica pura del editor y del resaltado. API `MaxcodeEditor`. |
| `js/logica.js` | `buscarPrimeraLeccionPendiente(cursos, resueltos)` e `indiceEjercicioInicial(curso, leccion, resueltos)`. Se exportan en la API. |
| `contenido.json` | `archivoEditor` y `lenguaje` por curso; `ejecucion` en los 30 ejercicios de Python. Campos de contenido intactos. |
| `index.html` | Cáscara nueva: contenedor con `<aside id="barra-lateral">`, telón, cabecera móvil con botón «Cursos», `main`, `<dialog>` de atajos y carga de `js/python.js` y `js/editor.js` antes de `js/app.js`. |
| `js/app.js` | Sidebar/drawer, inicio compacto, lección tipo IDE, widget de editor (capas, números, resaltado, scroll), terminal, acciones, atajos, reinicio y diálogo. Conserva carga, rutas, almacén y registro del service worker. |
| `styles.css` | Layout con sidebar/drawer, inicio compacto, IDE, terminal, diálogo de atajos, responsive (≥ 960 px / < 960 px, 320 px) y accesibilidad. Se conserva la paleta y estética Arcade. |
| `sw.js` | `CACHE = 'maxcode-1.3.0'` y `./js/python.js`, `./js/editor.js` en `ARCHIVOS`. |
| `tests/python.test.js` **(nuevo)** | Unitarias del intérprete, errores, límites y las 30 salidas de `contenido.json`. |
| `tests/editor.test.js` **(nuevo)** | Unitarias de las transformaciones del editor y del tokenizador. |
| `tests/logica.test.js` | Pruebas de las dos funciones nuevas de navegación. |
| `tests/contenido.test.js` | Validación de metadatos técnicos conservando la comparación exacta de los textos aprobados. |
| `tests/interfaz.test.js` | Regresión estática de los nuevos contratos de UI (sidebar/drawer, IDE, terminal, atajos, caché). |
| `tests/sw.test.js` | Exige `./js/python.js` y `./js/editor.js` en la caché. |
| `docs/pruebas.md`, `README.md`, `MEMORY.md` | Evidencia T17–T24, CA-17 a CA-26 y documentación de la versión 1.3.0. |

## 3. Navegación y pantalla de inicio

### 3.1 Estructura de la página

```html
<body>
  <a class="saltar" href="#app">Saltar al contenido</a>
  <div class="app-shell">
    <aside id="barra-lateral" class="barra-lateral" aria-label="Cursos y lecciones"></aside>
    <div id="telon" class="telon" hidden></div>
    <div class="app-principal">
      <header class="cabecera">
        <a class="marca" href="#/" aria-label="Maxcode, volver al inicio">Maxcode</a>
        <button id="boton-cursos" type="button" class="btn btn--menu"
                aria-controls="barra-lateral" aria-expanded="false">Cursos</button>
      </header>
      <main id="app" class="contenedor" tabindex="-1">…</main>
    </div>
  </div>
  <dialog id="dialogo-atajos" class="dialogo" aria-labelledby="titulo-atajos">…</dialog>
  <script src="js/logica.js"></script>
  <script src="js/almacen.js"></script>
  <script src="js/python.js"></script>
  <script src="js/editor.js"></script>
  <script src="js/app.js"></script>
</body>
```

### 3.2 Barra lateral fija y drawer

- **Escritorio (≥ 960 px):** `.app-shell` en grid con sidebar fija de `260px` (`position: sticky; top: 0; height: 100dvh; overflow-y: auto`) y área principal a la derecha. La cabecera con el botón «Cursos» se oculta (`display: none`); la marca «Maxcode» vive dentro de la sidebar.
- **Móvil/tablet (< 960 px):** una columna; la sidebar es un drawer `position: fixed` fuera de pantalla (`transform: translateX(-100%)`), con ancho `min(320px, 86vw)`, `z-index` sobre el contenido y scroll propio. Se abre con el botón «Cursos» de la cabecera y se muestra el telón.
- **Contenido de la sidebar (renderizado por `app.js` con `contenido` + `progreso`):**
  1. Marca «Maxcode» (enlace a `#/`) y botón «Cerrar» solo visible en móvil.
  2. `<nav aria-label="Cursos y lecciones">` con enlace «Inicio» (`#/`).
  3. Por cada curso, en el orden del JSON: nombre, porcentaje (`NN %` del cálculo puro existente) y `<ol>` de lecciones en orden. Cada lección es un enlace `#/leccion/<id>` con número, título y estado textual «Completada ✓» o «Pendiente» (clase visual además del texto). La lección actual lleva `aria-current="page"`.
- **Comportamiento del drawer:**
  - Abrir: `body.classList.add('drawer-abierto')` (bloquea scroll de fondo con `overflow: hidden`), `telon.hidden = false`, `aria-expanded="true"`, se quita `inert` de la sidebar y el foco pasa al botón «Cerrar» (o al primer enlace).
  - Cerrar por Escape, clic/tap en el telón, botón «Cerrar» o al elegir un enlace: se cierra, se devuelve `inert` y el foco al botón «Cursos».
  - Al navegar por un enlace de lección en móvil se cierra el drawer antes de renderizar la vista; el foco va a `main`.
  - Al pasar a ≥ 960 px con el drawer abierto (evento de `matchMedia`) se limpia el estado (sin `inert`, sin telón, sin bloqueo de scroll).
  - Cuando está cerrado en móvil: `inert` + `visibility: hidden` para que no reciba foco ni clics.
- `renderizarBarraLateral(leccionActualId)` se llama al cargar, al cambiar de ruta y al actualizar el progreso (para refrescar % y estados sin perder `aria-current`).

### 3.3 Inicio compacto

- **Hero:** se conserva el copy aprobado (kicker «Tu ruta de aprendizaje», título, lead, avance global con barra) y el arte Arcade. El botón principal enlaza a `buscarPrimeraLeccionPendiente(cursos, resueltos)`:
  - Texto «Empezar la lección 1» si no hay ninguna lección completada; «Continuar» si ya hay avance.
  - Si ningún curso tiene lecciones, el botón principal no se renderiza (el inicio muestra el hero sin acción).
- Se elimina el enlace «Ver el temario» (el temario ya no es una sección de la página; la navegación vive en la sidebar y el drawer).
- **Tarjetas resumen por curso** (grid de 2 columnas en escritorio, 1 en estrecho): nombre, `%` de avance, barra `role="progressbar"` con `aria-label` propio, texto «N de M lecciones completadas» y botón/enlace «Continuar» que abre la primera lección pendiente del curso (o la primera si está completo) mediante `buscarPrimeraLeccionPendiente([curso], resueltos)`. Sin listas de lecciones.
- Pie de página actual sin cambios.

## 4. Vista de lección tipo IDE

### 4.1 Estructura y layout

```
<article class="leccion-vista">
  <div class="leccion-layout">                  (grid 40 % / 60 % en escritorio; 1 columna en < 960 px)
    <section class="leccion-instrucciones">     (izquierda / arriba)
      <p class="leccion-cabecera__etiqueta">Python básico · Lección 1 de 10</p>
      <h1 id="titulo-leccion">Tu primer programa</h1>
      <p class="leccion-cabecera__estado" role="status">Lección completada ✓ | (vacío)</p>
      <p class="leccion-cabecera__descripcion">…</p>        (solo si existe)
      <section class="panel"> Explicación </section>
      <section class="panel panel--ejemplo"> Ejemplo (<p> o <pre><code>) </section>
      <section class="ejercicio-enunciado" aria-labelledby="titulo-ejercicio-actual">
        <p class="ejercicio-indicador">Ejercicio N de 3</p>
        <h2 id="titulo-ejercicio-actual" class="visualmente-oculta">Enunciado del ejercicio</h2>
        <p>enunciado</p>
      </section>
    </section>
    <section class="leccion-practica" aria-label="Editor y terminal">   (derecha / abajo)
      <div class="ide">
        <section class="editor" aria-label="Editor de código">…</section>
        <section class="terminal" aria-labelledby="titulo-terminal">…</section>
        <nav class="practica-nav" aria-label="Navegación de ejercicios">…</nav>
      </div>
    </section>
  </div>
</article>
```

- **Estado de la vista en `app.js`:** `estado.leccionActual = { curso, leccion }`, `estado.ejercicioIndice` (0-based) y `estado.borradores` (mapa `clave → texto` en memoria durante la visita). Al entrar por ruta `#/leccion/<id>` se elige `indiceEjercicioInicial(curso, leccion, resueltos)`: primer ejercicio pendiente o 0 si todos están resueltos.
- **Un ejercicio a la vez:** Anterior/Siguiente cambian `estado.ejercicioIndice` y vuelven a pintar instrucciones + editor + terminal (sin cambiar la URL); deshabilitados en los extremos. El texto no comprobado se conserva en `estado.borradores` al cambiar de ejercicio. La barra muestra «Ejercicio N de 3».
- **Resuelto:** el editor se muestra en solo lectura (`readOnly`, no `disabled`, para conservar foco/copia), `Comprobar` y `Reiniciar` deshabilitados, chip «Resuelto ✓», mensaje de acierto; `▶ Ejecutar` sigue disponible en Python. `actualizarEstadoLeccion` refresca el aviso «Lección completada ✓», la sidebar (porcentajes y estados) y, al volver al inicio, las tarjetas se recalculan.
- Tras acertar, el foco pasa a «Siguiente →» si está habilitado, si no a «← Anterior», y si no al editor en solo lectura.

### 4.2 Editor de código

- **Cabecera del editor:** pestaña con nombre de archivo según `curso.archivoEditor` (`script.py` en Python, `respuesta.txt` en Lógica), clase de icono decorativa y chip de estado «Sin resolver» / «Resuelto ✓» (no live).
- **Cuerpo:** rejilla con gutter de números de línea (`aria-hidden="true"`, un `<span>` por línea) y área de edición:
  - `<textarea>` real, accesible (`<label>` visualmente oculto «Editor de código» / «Editor de respuesta»), `wrap="off"`, `spellcheck="false"`, `autocapitalize="off"`, `autocomplete="off"`, `autocorrect="off"`.
  - **Python:** capa `<pre class="editor__resaltado" aria-hidden="true">` detrás del textarea, con los tokens coloreados (`MaxcodeEditor.tokenizarPython`); el texto del textarea es transparente y el cursor visible (`caret-color`). **Lógica:** sin capa de resaltado ni colores de sintaxis; el texto del textarea se ve normal.
  - Línea activa: fondo resaltado detrás del texto, calculado con `lineHeight` y `scrollTop` del textarea; el número correspondiente del gutter también se marca.
  - Métricas idénticas entre textarea y capa de resaltado (misma fuente `JetBrains Mono`, tamaño, `line-height`, padding y `tab-size: 4`); el scroll vertical/horizontal del textarea se sincroniza con la capa y el gutter. El código largo hace scroll dentro del editor, nunca en la página.
  - Números de línea y resaltado se actualizan en cada `input`, al cambiar de ejercicio y en `Reiniciar`.
- **Tokens del resaltado Python:** `palabraClave` (`def`, `return`, `if`, `elif`, `else`, `for`, `in`, `and`, `or`, `not`, `True`, `False`, `None`, `pass`), `funcion` (`print`, `len`, `int`, `str`, `input`, `range`), `cadena` (`"…"`/`'…'` con escapes), `numero` (enteros y decimales), `comentario` (`#` hasta fin de línea fuera de cadena), `operador` (símbolos) y `texto` (resto). La suma de tokens reproduce exactamente el texto original.
- **Colores de tokens:** se añaden variables CSS dentro de la paleta Arcade (p. ej. cadena verde lima, número coral, palabra clave cian, comentario gris azulado, función hueso/amarillo) con contraste AA sobre el fondo oscuro del editor.

### 4.3 Lógica pura del editor (`js/editor.js`)

Todas las funciones reciben `(texto, inicio, fin)` (índices UTF-16 como los de `textarea.selectionStart/End`) y devuelven `{ texto, inicio, fin }` sin tocar el DOM. `direccion` es `-1` (arriba) o `1` (abajo).

| Función | Comportamiento |
| --- | --- |
| `indentar(texto, inicio, fin)` | `Tab`. Selección colapsada: inserta 4 espacios en el cursor. Con selección: añade 4 espacios al inicio de cada línea tocada (una línea vacía también los recibe) y desplaza la selección para conservar las líneas. |
| `desindentar(texto, inicio, fin)` | `Shift+Tab`. En la línea o líneas de la selección, quita hasta 4 espacios iniciales (o un tabulador) por línea; las líneas sin sangría no cambian. La selección se ajusta. |
| `nuevaLinea(texto, inicio, fin)` | `Enter`. Sustituye la selección por `\n` + la sangría de la línea actual (espacios iniciales). Si el texto de la línea anterior al cursor, sin espacios finales, termina en `:`, añade 4 espacios. Cursor al final del texto insertado. |
| `alternarComentario(texto, inicio, fin)` | `Ctrl+/`. Líneas tocadas (sin contar saltos finales). Si todas las líneas no vacías ya están comentadas (primer carácter no blanco `#`), quita `# ` o `#` tras la sangría; si no, añade `# ` tras la sangría a cada línea no vacía. Líneas en blanco intactas. Mantiene la selección sobre las mismas líneas. |
| `moverLineas(texto, inicio, fin, direccion)` | `Alt+↑/↓`. Mueve la línea actual (cursor) o el bloque de líneas de la selección una posición arriba/abajo intercambiándola con la línea vecina; si ya está en el extremo, devuelve el texto sin cambios. El cursor/selección acompaña al bloque. |
| `autoCerrar(texto, inicio, fin, caracter)` | Solo para `(`, `[`, `"`, `'`. Con selección colapsada inserta la pareja y deja el cursor dentro; con selección no vacía envuelve el texto seleccionado y conserva la selección interior. Para otros caracteres devuelve `null`. |
| `tokenizarPython(texto)` | Devuelve `[{ tipo, texto }, …]`; `tipos`: `palabraClave`, `funcion`, `cadena`, `numero`, `comentario`, `operador`, `texto`; `texto` vacío → `[]`; concatenar `tokens.map(t => t.texto)` equivale al texto original. |

### 4.4 Atajos de teclado, auto-cierre, diálogo y reinicio

- **Listener `keydown` en el textarea** (ignora `event.isComposing`; en solo lectura solo permite `Ctrl/Cmd+Enter` para ejecutar en Python; el resto de atajos de edición se ignora):
  - `Tab` / `Shift+Tab` → `indentar` / `desindentar`.
  - `Enter` sin modificadores → `nuevaLinea`.
  - `Ctrl+/` o `Cmd+/` (evento con `ctrlKey`/`metaKey` y tecla `/` o `Slash`) → `alternarComentario` solo en Python.
  - `Alt+↑` / `Alt+↓` → `moverLineas`.
  - `Ctrl/Cmd+Enter` → pulsa `▶ Ejecutar` en Python; pulsa `Comprobar` en Lógica.
  - `Ctrl/Cmd+Shift+Enter` → pulsa `Comprobar` en Python (en Lógica no aplica).
  - `(`, `[`, `"`, `'` sin modificadores → `autoCerrar` (evita el comportamiento por defecto e inserta la pareja con el cursor dentro).
  - Tras cada transformación se actualizan `value`, `selectionStart/End` y la capa visual.
- **Botones:** `▶ Ejecutar` (solo Python; `title` y texto accesible con «Ctrl+Enter», `aria-keyshortcuts="Control+Enter"`), `Comprobar` (`Ctrl+Shift+Enter` en Python / `Ctrl+Enter` en Lógica), `Reiniciar` y `Atajos`. Todos los botones táctiles ≥ 44 px.
- **Diálogo «Atajos»:** `<dialog id="dialogo-atajos">` abierto con `showModal()` desde el botón «Atajos»; título «Atajos del editor», lista `<dl>` con `<kbd>` y descripciones, nota de Mac y botón «Cerrar». Se cierra con el botón, con Escape (evento nativo) y devuelve el foco al botón que lo abrió.
- **Reiniciar:** deshabilitado si el ejercicio está resuelto o si el texto está vacío. Si hay texto sin comprobar, pide confirmación con `window.confirm('¿Borrar lo que escribiste? Tu progreso no cambia.')`; si se acepta, deja el editor en el último texto estable (vacío en ejercicio nuevo; la respuesta guardada en resuelto), reinicia la terminal al mensaje de ayuda, limpia el feedback/estado de error y enfoca el editor. No modifica el progreso guardado.

### 4.5 Terminal y acciones

- **Estructura:** `<section class="terminal" aria-labelledby="titulo-terminal">` con encabezado «Terminal» (puede llevar los tres puntos decorativos `aria-hidden`) y `<div class="terminal__salida" role="status" aria-live="polite" aria-atomic="true">`. Fondo oscuro (#070b1b), fuente monoespaciada, `max-height` con scroll vertical propio y `white-space: pre-wrap` / `overflow-wrap: anywhere` para no desbordar a 320 px.
- **Terminal en Python:**
  - Inicial: «Pulsa ▶ Ejecutar para ver la salida de tu código.».
  - `▶ Ejecutar`: compone el programa con `ejecucion.plantilla` sustituyendo `{{codigo}}` por el texto actual del editor (sustitución literal, sin regex); llama a `MaxcodePython.ejecutar(programa, { entrada: ejecucion.entrada || [] })`; limpia la terminal y muestra la salida (`texto` en color normal, línea a línea) y/o el error (clase de error). Si termina sin salida y sin error: «(El código se ejecutó sin errores y sin salida)». No modifica el progreso.
  - `Comprobar`: veredicto en la región de feedback `role="status" aria-live="polite"` situada bajo los botones (aviso / error + pista / acierto con los mensajes aprobados de `contenido.json`); no borra la terminal.
- **Terminal en Lógica:**
  - Inicial: «Pulsa Comprobar para ver el resultado de tu respuesta.».
  - No hay botón `▶ Ejecutar`. `Comprobar` escribe el resultado (aviso, error + pista o acierto) en la Terminal con estilo normal/error/acierto, que es la región viva; no se crea una región de feedback duplicada.
- **Comprobar (ambos cursos):** reutiliza `Logica.evaluarRespuesta(texto, ejercicio)` y `estado.progreso`/`Almacen.guardarProgreso` sin cambios en el formato de la clave. Vacío → aviso y foco en el editor; incorrecto → error + pista y foco en el editor; correcto → marca resuelto, guarda progreso, actualiza la vista (chip, solo lectura, botones), lección completada y sidebar, y enfoca el siguiente ejercicio/anterior.
- **Feedback en Python:** `<div class="feedback" role="status" aria-live="polite">` vacío al inicio; al comprobar muestra el mensaje con clase `feedback--ok` / `feedback--error` / `feedback--aviso`. Al editar de nuevo no se borra hasta la siguiente comprobación o reinicio.

## 5. Intérprete Python propio (`js/python.js`)

### 5.1 API y garantías

```js
MaxcodePython.ejecutar(codigo, opciones) -> { ok: boolean, salida: string, error: string | null }
// opciones (opcional): { entrada: string[], maxPasos: number (20000), maxSalida: number (10000) }
```

- Módulo IIFE puro, sin DOM ni `localStorage`; exporta `module.exports` en Node y `global.MaxcodePython` en el navegador (mismo patrón que `js/logica.js`).
- Prohibido `eval`, `new Function`, `require` de módulos del sistema o cualquier acceso a red/global. Cada llamada crea un entorno nuevo (sin estado entre ejecuciones). No muta `opciones.entrada`.
- `salida` es todo lo escrito por `print` e `input` (prompt) antes de un error; `error` es `null` si `ok` es `true`.
- Límites: `maxPasos` cuenta sentencias ejecutadas y evaluaciones relevantes (iteraciones, llamadas); al superarlo devuelve `error = 'La ejecución superó el límite permitido.'`. `maxSalida` corta cuando la salida acumulada supera el máximo con el mismo mensaje.

### 5.2 Subconjunto soportado

- **Literales:** enteros, decimales (con punto), cadenas con `"…"` o `'…'` y escapes (`\n`, `\t`, `\\`, `\"`, `\'`), `True`, `False`, `None`, listas `[a, b]` y `[]`.
- **Operadores:** `+`, `-`, `*`, `/`, `//`, `%` (precedencia y paréntesis de Python; unarios `-`/`+`), comparaciones `==`, `!=`, `<`, `>`, `<=`, `>=`, lógicos `and`, `or`, `not` (con cortocircuito), concatenación de textos con `+`, repetición de texto con `*` (texto × entero o entero × texto). Tipos de número: entero y flotante; `/` siempre produce flotante, `//` y `%` con semántica de Python.
- **Listas y textos:** indexación `valor[índice]` (índices negativos al estilo Python), `lista.append(valor)` (muta y devuelve `None`), `len(texto|lista)`.
- **Acciones:** asignación y reasignación `nombre = expresión`; expresión suelta (llamadas); `#` comentarios hasta fin de línea (respetando cadenas); líneas en blanco.
- **Control:** `if condición:` / `elif` / `else`, `for nombre in range(...):`, `def nombre(parámetros):`, `return [expresión]`, `pass`. Bloques por sangría (espacios; un tabulador equivale a 4 espacios); una línea de bloque debe tener más sangría que su cabecera.
- **Funciones integradas:** `print(a, b, …)` (separados por un espacio y salto de línea; formato de Python: `True`/`False`/`None`, listas `[1, 2]` y textos entre comillas simples dentro de listas), `len`, `int` (número o texto entero válido; trunca decimales), `str`, `input([mensaje])` (escribe el mensaje si existe y devuelve la siguiente entrada; sin entradas restantes devuelve `""`), `range(n)` / `range(a, b)` / `range(a, b, paso)` (solo se recorre con `for`; representación perezosa).
- **Ámbito:** global del programa y local por llamada (lee globales; asignar dentro de una función crea variable local); llamadas con número de argumentos comprobado; si la función termina sin `return` devuelve `None`.

### 5.3 Catálogo de errores (textos visibles nuevos, para aprobación)

| Situación | Mensaje (prefijo exacto) |
| --- | --- |
| Comillas sin cerrar | `Error de sintaxis: falta cerrar las comillas en la línea N.` |
| Falta `:` en cabecera | `Error de sintaxis: falta ':' al final de la línea N.` |
| Cabecera sin bloque indentado | `Error de sintaxis: se esperaba un bloque con sangría después de la línea N.` |
| `elif`/`else` sin `if` | `Error de sintaxis: 'elif' o 'else' sin un if que lo preceda en la línea N.` |
| `return` fuera de función | `Error de sintaxis: 'return' solo puede usarse dentro de una función.` |
| Línea o expresión no reconocida | `Error de sintaxis: no se entiende la línea N.` |
| Sangría inesperada | `Indentación incorrecta: sobra sangría en la línea N.` |
| Sangría que no coincide | `Indentación incorrecta: la línea N no coincide con ninguna sangría anterior.` |
| Variable inexistente | `Nombre no definido: nombre` |
| Operación con tipos incompatibles | `Error de tipo: <detalle>.` (p. ej. `no se puede sumar un número y un texto`, `se esperaba un número`, `len() solo funciona con textos o listas`, `x no es una función`, `la función f espera 2 argumentos y recibió 1`, `for solo puede recorrer un range(...)`, `solo las listas tienen el método append`, `input() espera un texto como mensaje`, `range() espera 1, 2 o 3 números enteros`) |
| Índice fuera de rango | `Error de índice: la posición N no existe en la lista de M elementos.` / `… en el texto de M caracteres.` |
| División o resto entre cero | `División entre cero.` |
| `int()` con texto no numérico | `Error de valor: int() no pudo convertir "texto" en un número entero.` |
| Límite de pasos o de salida | `La ejecución superó el límite permitido.` |

## 6. Datos: metadatos técnicos en `contenido.json`

### 6.1 Cursos

| Campo | `logica` | `python` |
| --- | --- | --- |
| `archivoEditor` | `respuesta.txt` | `script.py` |
| `lenguaje` | `texto` | `python` |

Los campos `id`, `nombre` y `lecciones` (con sus textos aprobados) no cambian. Los ejercicios de Lógica no llevan `ejecucion`.

### 6.2 `ejecucion` de los 30 ejercicios de Python

Cada ejercicio de Python añade un objeto técnico `ejecucion` (no visible como contenido) con:
- `plantilla`: texto del programa de prueba con el marcador `{{codigo}}`;
- `entrada`: lista opcional de textos para `input()`;
- `salida`: salida estándar exacta al ejecutar la plantilla con la `respuestaCorrecta`.

| Clave | Respuesta correcta | `plantilla` | `entrada` | `salida` |
| --- | --- | --- | --- | --- |
| `py-print/1.1` | `print("Hola")` | `{{codigo}}` | — | `Hola\n` |
| `py-print/1.2` | `print("Python")` | `{{codigo}}` | — | `Python\n` |
| `py-print/1.3` | `print("Hola Mundo")` | `{{codigo}}` | — | `Hola Mundo\n` |
| `py-variables/2.1` | `puntaje = 7` | `{{codigo}}\nprint(puntaje)` | — | `7\n` |
| `py-variables/2.2` | `nivel = 10` | `nivel = 3\n{{codigo}}\nprint(nivel)` | — | `10\n` |
| `py-variables/2.3` | `jugador = "Ana"` | `{{codigo}}\nprint(jugador)` | — | `Ana\n` |
| `py-numeros/3.1` | `print(10 % 3)` | `{{codigo}}` | — | `1\n` |
| `py-numeros/3.2` | `print((2 + 3) * 4)` | `{{codigo}}` | — | `20\n` |
| `py-numeros/3.3` | `print(100 // 4)` | `{{codigo}}` | — | `25\n` |
| `py-strings/4.1` | `print("Python" + "2026")` | `{{codigo}}` | — | `Python2026\n` |
| `py-strings/4.2` | `print("Hola" * 3)` | `{{codigo}}` | — | `HolaHolaHola\n` |
| `py-strings/4.3` | `print(len(nombre))` | `nombre = "Valentina"\n{{codigo}}` | — | `9\n` |
| `py-input/5.1` | `ciudad = input()` | `{{codigo}}\nprint(ciudad)` | `["Madrid"]` | `Madrid\n` |
| `py-input/5.2` | `anios = int(input())` | `{{codigo}}\nprint(anios + 1)` | `["20"]` | `21\n` |
| `py-input/5.3` | `nombre = input("¿Cómo te llamas? ")` | `{{codigo}}\nprint(nombre)` | `["Lucía"]` | `¿Cómo te llamas? Lucía\n` |
| `py-condicionales/6.1` | `if edad >= 18:` | `edad = 20\n{{codigo}}\n    print("Puedes entrar")` | — | `Puedes entrar\n` |
| `py-condicionales/6.2` | `if nota >= 11:` | `nota = 11\n{{codigo}}\n    print("Aprobado")` | — | `Aprobado\n` |
| `py-condicionales/6.3` | `if puntos < 10:` | `puntos = 7\n{{codigo}}\n    print("Pocos puntos")` | — | `Pocos puntos\n` |
| `py-logicos/7.1` | `if clave == "123":` | `clave = "123"\n{{codigo}}\n    print("Acceso permitido")` | — | `Acceso permitido\n` |
| `py-logicos/7.2` | `if nombre == "Ana":` | `nombre = "Ana"\n{{codigo}}\n    print("Hola, Ana")` | — | `Hola, Ana\n` |
| `py-logicos/7.3` | `if nota >= 11 and asistio:` | `nota = 12\nasistio = True\n{{codigo}}\n    print("Cumple")` | — | `Cumple\n` |
| `py-bucles/8.1` | `for i in range(4):` | `total = 0\n{{codigo}}\n    total = total + 1\nprint(total)` | — | `4\n` |
| `py-bucles/8.2` | `for i in range(10):` | `total = 0\n{{codigo}}\n    total = total + 1\nprint(total)` | — | `10\n` |
| `py-bucles/8.3` | `for i in range(25):` | `total = 0\n{{codigo}}\n    total = total + 1\nprint(total)` | — | `25\n` |
| `py-listas/9.1` | `colores = []` | `{{codigo}}\nprint(len(colores))` | — | `0\n` |
| `py-listas/9.2` | `numeros.append(4)` | `numeros = [1, 2, 3]\n{{codigo}}\nprint(numeros)` | — | `[1, 2, 3, 4]\n` |
| `py-listas/9.3` | `print(len(dias))` | `dias = ["lunes", "martes", "miércoles"]\n{{codigo}}` | — | `3\n` |
| `py-funciones/10.1` | `def saludar():` | `{{codigo}}\n    print("Hola")\nsaludar()` | — | `Hola\n` |
| `py-funciones/10.2` | `return numero * 3` | `def triple(numero):\n    {{codigo}}\nprint(triple(4))` | — | `12\n` |
| `py-funciones/10.3` | `def area(base, altura):` | `{{codigo}}\n    return base * altura\nprint(area(3, 4))` | — | `12\n` |

Los saltos mostrados como `\n` son saltos reales en el JSON. Los metadatos son solo contexto de ejecución/prueba: el editor muestra y compara únicamente la línea del alumno y los textos aprobados no se tocan. `tests/python.test.js` recorre los 30 y exige `ok === true` y `salida === ejecucion.salida` con la respuesta correcta.

## 7. Textos visibles nuevos propuestos (para aprobación del autor)

Se reutilizan los mensajes ya aprobados de `contenido.json` (acierto, error, vacío y prefijo de pista). Los textos nuevos de la interfaz y del intérprete son:

- **Sidebar/drawer:** «Cursos y lecciones» (`aria-label`), «Inicio», «Cursos» (botón de cabecera), «Cerrar» (botón del drawer), estados «Completada ✓» y «Pendiente».
- **Inicio:** botón del hero «Empezar la lección 1» (existente) / «Continuar» cuando ya hay avance; tarjeta de curso con «Continuar».
- **Lección:** «Ejercicio N de 3»; «← Anterior»; «Siguiente →»; «Editor de código» / «Editor de respuesta» (`aria-label`); placeholders «Escribe aquí tu línea de Python» / «Escribe aquí tu respuesta»; chip «Sin resolver» / «Resuelto ✓».
- **Botones:** «▶ Ejecutar», «Comprobar», «Reiniciar», «Atajos»; `title` de Ejecutar «Ejecutar (Ctrl+Enter)», de Comprobar en Python «Comprobar (Ctrl+Shift+Enter)», de Comprobar en Lógica «Comprobar (Ctrl+Enter)», de Reiniciar «Reiniciar: borra lo escrito y vuelve al inicio del ejercicio».
- **Terminal:** título «Terminal»; ayuda Python «Pulsa ▶ Ejecutar para ver la salida de tu código.»; ayuda Lógica «Pulsa Comprobar para ver el resultado de tu respuesta.»; sin salida «(El código se ejecutó sin errores y sin salida)».
- **Reiniciar (confirmación):** «¿Borrar lo que escribiste? Tu progreso no cambia.».
- **Diálogo «Atajos del editor»:** «Atajos del editor», «Cerrar», nota «En Mac usa Cmd en lugar de Ctrl.» y filas:
  - `Tab` — «Sangrar 4 espacios»
  - `Shift+Tab` — «Quitar sangría»
  - `Enter` — «Nueva línea con la misma sangría (y 4 espacios después de :)»
  - `Ctrl+/` — «Comentar o descomentar (Python)»
  - `Alt+↑` / `Alt+↓` — «Mover la línea o la selección»
  - `Ctrl+Enter` — «Ejecutar en Python; comprobar en Lógica»
  - `Ctrl+Shift+Enter` — «Comprobar en Python»
  - `( [ " '` — «Cerrar automáticamente la pareja»
- **Errores del intérprete:** catálogo de la sección 5.3.

## 8. Seguridad y no funcionales

- **RNF-1:** sin dependencias nuevas ni peticiones externas; todo el CSS/JS es local. Se mantiene `fuentes.css` y las fuentes autoalojadas.
- **RNF-2:** `python.js`, `editor.js` y las funciones nuevas de `logica.js` no tocan `document`, `window` ni `localStorage`; se prueban con `node --test`.
- **RNF-3:** los textos de `contenido.json` se comparan exactamente como hasta ahora (en `tests/contenido.test.js` se separan los campos de contenido de los metadatos técnicos).
- **RNF-4:** foco visible, `label`/`aria-label` en todos los controles, `aria-current`, `aria-expanded`/`aria-controls`, `aria-live`/`role="status"` en feedback y terminal, `<dialog>` accesible con retorno de foco, estados con texto además de color, objetivos táctiles ≥ 44 px y `prefers-reduced-motion` respetado. El editor es usable con teclado y táctil.
- **RNF-5:** sin scroll horizontal de página desde 320 px; el editor y la terminal tienen scroll interno; la sidebar/drawer tiene scroll propio.
- **RNF-7:** `maxcode-1.3.0` con 15 entradas; el sitio completo (incluido `▶ Ejecutar` y el editor) funciona sin conexión porque no hay red ni servicios externos.
- **Privacidad:** se conserva `localStorage['maxcode_progreso_v1']` con el mismo formato; el borrador del editor no se persiste.

## 9. Estrategia de pruebas

1. **`tests/python.test.js` (primero en rojo):**
   - Expresiones y precedencia (`2 + 3 * 4`, paréntesis, unarios, `/`, `//`, `%`), textos (comillas, escapes, `+`, `*`, `len`), listas (literal, índice, índice negativo, `append`, `len`, formato de impresión), variables y reasignación, comentarios.
   - `print` con varios argumentos y formatos (`True`, `False`, `None`, enteros, flotantes, listas).
   - `int`, `str`, `input` con y sin mensaje, varias entradas, `input()` sin entradas restantes → `""`.
   - `if`/`elif`/`else`, verdad/falsedad, `and`/`or`/`not`, `for`/`range` (1, 2 y 3 argumentos), `def`/`return`/`pass`, parámetros, llamada sin retorno → `None`, recursión simple.
   - Errores del catálogo: sintaxis (falta `:`, comillas sin cerrar, línea no entendida), indentación, nombre no definido, tipo, índice, división/resto entre cero, `int()` inválido, `return` fuera de función.
   - Límites con `maxPasos` y `maxSalida` pequeños; bucle enorme con límites por defecto devuelve error sin colgarse. Aislamiento: el código no ve `globalThis`/DOM y el módulo no contiene `eval` ni `new Function`.
   - Integración: las 30 `ejecucion` de `contenido.json` con su `respuestaCorrecta` dan exactamente su `salida` y `ok === true`.
2. **`tests/editor.test.js` (primero en rojo):** `indentar`, `desindentar`, `nuevaLinea` (con y sin `:`, cursor al inicio/medio/final, selección), `alternarComentario` (comentar, descomentar, mixto, líneas vacías, selección), `moverLineas` (arriba/abajo, selección, extremos), `autoCerrar` (`(`, `[`, `"`, `'`, con selección y sin ella, caracteres no aplicables → `null`) y `tokenizarPython` (todos los tipos, `#` dentro de cadena no es comentario, escapes, decimales, multilínea, concatenación exacta, texto vacío).
3. **`tests/logica.test.js`:** `buscarPrimeraLeccionPendiente` (primer pendiente entre cursos, salta completadas, todo completo → primera del primer curso, curso vacío/inválido → `null`, un solo curso) e `indiceEjercicioInicial` (primer pendiente, todos resueltos → 0, sin ejercicios → 0, datos inválidos → 0).
4. **`tests/contenido.test.js`:** además de la comparación exacta de textos, valida `archivoEditor`/`lenguaje` por curso, `ejecucion` en los 30 ejercicios de Python (`plantilla` con `{{codigo}}`, `entrada` ausente o lista de textos, `salida` texto) y que Lógica no lleva `ejecucion`.
5. **`tests/interfaz.test.js`:** regresión estática de la nueva interfaz: sidebar con `aria-label`, botón «Cursos» con `aria-controls`/`aria-expanded`, `dialog` de atajos, pestaña según `archivoEditor`, atributos del textarea, capa de resaltado `aria-hidden`, regiones `aria-live`/`role="status"`, botones «▶ Ejecutar»/«Comprobar»/«Reiniciar»/«Atajos»/«Anterior»/«Siguiente», terminal, uso de `MaxcodePython.ejecutar`, `MaxcodeEditor`, caché `maxcode-1.3.0`, y ausencia de `eval(`/`new Function` en los JS nuevos.
6. **`tests/sw.test.js`:** `./js/python.js` y `./js/editor.js` en la caché y presentes en disco.
7. **Manual en navegador (escritorio y 320/375 px):**
   - Sidebar fija con cursos/porcentajes/estados en inicio y lección; cambio de curso y lección con un clic; drawer en móvil (abrir, Escape, telón, elegir lección, retorno de foco, sin scroll de fondo, sin scroll horizontal).
   - Inicio compacto (2 tarjetas, «Continuar» por curso y botón principal al primer pendiente, sin listas largas).
   - Lección Python 1.1–1.3: un ejercicio a la vez, Anterior/Siguiente, primer pendiente al entrar, `▶ Ejecutar` (`print("Hola")` → `Hola`; otros ejercicios con contexto; errores de sintaxis/NameError/límite), `Comprobar` (vacío/incorrecto con pista/acierto), resuelto en solo lectura, «Lección completada ✓», barra lateral actualizada, recarga con progreso persistido.
   - Lección de Lógica (p. ej. `algoritmos`): `respuesta.txt`, sin botón Ejecutar, Terminal con resultado de Comprobar, sin resaltado Python, progreso independiente.
   - Editor: pestaña, números de línea, línea activa, resaltado; atajos reales (`Tab`, `Shift+Tab`, `Enter` tras `:`, `Ctrl+/`, `Alt+↑/↓`, `Ctrl+Enter`, `Ctrl+Shift+Enter`, auto-cierre); diálogo «Atajos» (abrir, Escape, Cerrar); «Reiniciar» (con firma y cancelación, sin tocar progreso).
   - Accesibilidad y responsive: 320/375 px sin scroll horizontal, foco visible, regiones vivas, botones ≥ 44 px, consola limpia.
   - Offline: servidor detenido, recarga de inicio y lección desde `maxcode-1.3.0` y `▶ Ejecutar` funcionando sin red.

## 10. Orden de construcción (detalle en `tasks.md`)

1. **T17** Intérprete Python puro + pruebas.
2. **T18** Metadatos técnicos en `contenido.json` + validación e integración con las 30 salidas.
3. **T19** Transformaciones y tokenizador del editor + pruebas.
4. **T20** Funciones puras de navegación en `js/logica.js` + pruebas.
5. **T21** Cáscara, barra lateral/drawer e inicio compacto.
6. **T22** Vista de lección tipo IDE (un ejercicio a la vez, editor con resaltado, terminal, acciones y persistencia).
7. **T23** Atajos de teclado, auto-cierre, diálogo «Atajos» y «Reiniciar».
8. **T24** Caché `maxcode-1.3.0`, verificación completa, documentación y commit local (sin `push` hasta autorización).

Cada tarea de lógica termina con `node --test` en verde; cada tarea de interfaz termina verificada a mano en el navegador. No se avanza a la siguiente sin marcar la anterior.

## 11. Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| Desalineación entre textarea y capa de resaltado (scroll, fuente, saltos) | Métricas compartidas en CSS, `wrap="off"`, sincronización de `scrollTop/scrollLeft`, pruebas manuales con líneas largas y a 320 px. |
| Errores del intérprete en casos límite (precedencia, división, índices, sangría) | Pruebas unitarias amplias + las 30 ejecuciones reales de `contenido.json` + límites de pasos/salida. |
| El resaltado o los atajos interfieren con la escritura normal o el teclado móvil | Escritura nativa en `<textarea>`, `keydown` solo dentro del editor, `isComposing` ignorado; verificación con teclado real y a 320 px. |
| Drawer atrapa foco o deja scroll de fondo | `inert` + `visibility` al cerrar, bloqueo de scroll, Escape/telón/enlace, retorno de foco, listener de `matchMedia` para pasar a escritorio. |
| Regresiones en el contenido aprobado o en las reglas | `tests/contenido.test.js` y `tests/logica.test.js` existentes siguen siendo puerta; los metadatos se aíslan de la comparación de textos. |
| Caché obsoleta en visitantes | Subir `CACHE` a `maxcode-1.3.0` e incluir los JS nuevos; verificación offline con el servidor detenido. |
| Alcance del intérprete se desborda | Implementar solo el subconjunto listado en la spec 003 (sin POO, imports, excepciones, `while`, lambdas…). |
| Diálogo `<dialog>` en navegadores antiguos | Navegadores objetivo actuales (Chrome/Edge/Firefox/Safari recientes); si no existiera `showModal`, se usa el atributo `open` y cierre por botón/Escape. |

## 12. Autoría y aprobación

- Plan y tareas requieren aprobación explícita del autor antes de pasar a implementación (T17).
- Los textos nuevos de la sección 7 y el catálogo de errores de la sección 5.3 se consideran aprobados junto con el plan; cualquier cambio posterior se consulta.
- La publicación (push a `main` y verificación en GitHub Pages) sigue en pausa por indicación del autor; T24 deja commit local y la publicación queda pendiente de autorización.

## 13. Enmienda 01 — Terminal transparente (aprobada el 18/12/2026, T26)

Spec: [`enmienda-terminal-transparente.md`](enmienda-terminal-transparente.md) (aprobada por el autor el 18/12/2026, incluidos los textos `Programa ejecutado`, `Salida` y `Entrada simulada: <valores>`). La spec 004 sustituye la navegación lateral y el inicio, no esta enmienda.

### 13.1 Cambios

- **`js/app.js` — `mostrarResultadoPython(resultado, programa, entrada)`:** recibe el programa ejecutado y la entrada simulada desde `ejecutarPythonActual()` (que ya construye `programa` y `entrada`). En `.terminal__salida` pinta, en orden:
  1. `<p class="terminal__etiqueta">Programa ejecutado</p>` y `<pre class="terminal__programa">` con `programa` completo (plantilla con el código del alumno, tal cual).
  2. Si `entrada` tiene valores: `<p class="terminal__entrada">Entrada simulada: <valores unidos por ", "></p>`. Si la lista está vacía o no es arreglo, no se pinta.
  3. `<p class="terminal__etiqueta">Salida</p>` y el resultado: líneas de salida (`partirLineas`, cada una en `.terminal__linea`), o la salida parcial + `.terminal__linea--error` con el error en español, o `.terminal__linea` con «(El código se ejecutó sin errores y sin salida)».
- **Se conserva:** ayuda inicial, «Reiniciar» (vuelve a la ayuda), `role="status"`, `aria-live="polite"`, `aria-atomic="true"`, el intérprete, las plantillas, las entradas simuladas y las salidas de `contenido.json`. Lógica no cambia.
- **`styles.css`:** `.terminal__etiqueta` (etiqueta pequeña en acento con contraste AA), `.terminal__programa` (monoespaciado, `white-space: pre`, fondo oscuro, borde izquierdo y `overflow-x: auto` para scroll horizontal interno sin ensanchar la página), `.terminal__entrada` (monoespaciado, color de aviso AA, `overflow-wrap: anywhere`).

### 13.2 Pruebas

- **`tests/interfaz.test.js`** (primero en rojo): la Terminal pinta «Programa ejecutado» → programa (`terminal__programa`) → «Entrada simulada: » (si hay valores) → «Salida» → salida/error/mensaje sin salida; `mostrarResultadoPython` recibe `programa` y `entrada`; CSS con las clases nuevas y scroll horizontal interno.
- **Navegador:** `py-print/1.1` (`print("Hola")` → programa + Salida/Hola), `py-variables/2.3` (`jugador = "Ana"` → programa de dos líneas + Salida/Ana), `py-input/5.1` (`ciudad = input()` → programa + «Entrada simulada: Madrid» + Salida/Madrid), error de sintaxis (programa + error bajo Salida), reiniciar y Lógica sin cambios; 320 px sin scroll horizontal de página; consola limpia.

### 13.3 Tarea

- **T26** en `tasks.md`: Terminal transparente (tests → código → `node --test` → navegador → marcar). La caché se sube a `maxcode-1.4.0` en T29 junto con la spec 004; si se implementara sola, sería `maxcode-1.3.2`.
