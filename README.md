# Maxcode

Página web estática para aprender a programar con **lecciones cortas, ejemplos y ejercicios que se corrigen solos**. El avance se guarda en el propio navegador, sin cuentas ni servidor.

> Proyecto final de **Introducción a la Programación**. Versión actual **1.3.1**: dos cursos — **Lógica de programación** (8 lecciones × 3 ejercicios = 24) y **Python básico** (10 lecciones × 3 ejercicios = 30); 54 ejercicios en total. Contenido y mensajes redactados con ayuda de IA, revisados y aprobados por el autor. **Estilo visual:** Arcade (inspirado en cultura 8-bit/retro-gaming, paleta de alto contraste, acentos pixel).

**Sitio publicado:** <https://gaboardo.github.io/maxcode/> · **Repositorio:** <https://github.com/gaboardo/maxcode>

## Qué incluye la versión 1.3.1

- **Correcciones 1.3.1 (18/12/2026):** las barras de progreso (global y por curso) reflejan ahora el porcentaje real — antes el relleno ocupaba todo el ancho porque `el()` no aplicaba la opción `estilo` — y el adorno del hero ya no muestra el texto «PRESS START» ni se anuncia a lectores de pantalla (`aria-hidden="true"`).

- **Barra lateral fija en escritorio** (≥ 960 px) con el temario completo: cursos con porcentaje, lecciones con estados «Completada ✓» / «Pendiente», enlaces directos y botón «Cerrar» en móvil. En pantallas < 960 px, un **drawer deslizable** (`min(320px, 86vw)`) con telón, foco al botón «Cerrar» y retorno de foco a «Cursos».
- **Inicio compacto**: hero con avance global y arte Arcade; dos **tarjetas resumen** (una por curso) con porcentaje, barra "nivel", «N de M lecciones completadas» y botón «Continuar» que abre la primera lección pendiente. Sin listas largas ni enlace «Ver el temario».
- **Lección tipo IDE** (un ejercicio a la vez, layout 40/60 en escritorio, apilado en móvil):
  - **Instrucciones** a la izquierda: etiqueta curso/lección, título, aviso «Lección completada ✓», descripción opcional, Explicación, Ejemplo (`<p>` o `<pre><code>`), enunciado con «Ejercicio N de 3».
  - **Editor + Terminal + Navegación** a la derecha:
    - **Editor** con pestaña `script.py` (Python) o `respuesta.txt` (Lógica), chip «Sin resolver»/«Resuelto ✓», gutter de números de línea, línea activa resaltada, fuente JetBrains Mono, `wrap="off"`, atributos accesibles.
    - **Python**: capa de resaltado sintáctico propio (`tokenizarPython`, `aria-hidden`) detrás del textarea (texto transparente, cursor visible). **Lógica**: sin resaltado.
    - **Terminal** viva (`role="status" aria-live="polite" aria-atomic="true"`): ayuda inicial, salida/errores reales del intérprete Python, resultado de Comprobar en Lógica. En Python, botón «▶ Ejecutar» con plantilla `{{codigo}}` + entrada; si termina sin salida: «(El código se ejecutó sin errores y sin salida)».
    - **Comprobar** aplica las reglas actuales, guarda progreso, marca «Lección completada ✓» y actualiza la sidebar.
    - **Ejercicios resueltos** en solo lectura (`readOnly`), botones «Comprobar»/«Reiniciar» deshabilitados, chip «Resuelto ✓», mensaje de acierto; `▶ Ejecutar` sigue activo en Python.
    - **Anterior / Siguiente** cambian de ejercicio sin recargar URL; borradores se conservan en memoria; foco pasa a Siguiente/Anterior tras acertar.
- **Atajos tipo VS Code** en el editor (`keydown` ignorando `isComposing`; en `readOnly` solo `Ctrl+Enter` en Python):
  - `Tab` / `Shift+Tab` → sangrar / desindentar
  - `Enter` → autoindentación (+4 espacios si la línea termina en `:`)
  - `Ctrl+/` (`Cmd+/`) → comentar/descomentar (solo Python)
  - `Alt+↑` / `Alt+↓` → mover línea o selección
  - `Ctrl+Enter` (`Cmd+Enter`) → `▶ Ejecutar` (Python) / `Comprobar` (Lógica)
  - `Ctrl+Shift+Enter` (`Cmd+Shift+Enter`) → `Comprobar` (Python)
  - Auto-cierre de `(`, `[`, `"`, `'` (omite si el carácter ya está a la derecha)
  - Botones con `title`/`aria-label`/`aria-keyshortcuts` según su atajo.
- **Diálogo «Atajos del editor»** (`<dialog>` accesible): filas aprobadas con `<kbd>`, nota Mac, abre con `showModal()`/`open`, cierra con Escape o botón «Cerrar» devolviendo el foco.
- **Botón «Reiniciar»**: confirma solo si hay texto sin comprobar (`'¿Borrar lo que escribiste? Tu progreso no cambia.'`), vuelve al texto estable (vacío en nuevo; respuesta guardada en resuelto), limpia terminal/feedback, no toca el progreso, deshabilitado en resueltos o vacío.
- **Intérprete Python propio** en `js/python.js` (sin `eval`/`new Function`, sin red, testeable con `node --test`): subconjunto del curso (literales, operadores, listas, variables, control, funciones integradas, ámbito), catálogo de errores en español, límites 20 000 pasos / 10 000 salida.
- **Metadatos técnicos en `contenido.json`**: `archivoEditor`/`lenguaje` por curso; `ejecucion` (plantilla `{{codigo}}`, `entrada` opcional, `salida` exacta) en los 30 ejercicios de Python.
- Progreso guardado en `localStorage` (clave `maxcode_progreso_v1`); se conserva al recargar. Cada ejercicio identificado como `cursoId/leccionId/ejercicioId` para avance independiente por curso.
- **Uso sin conexión** tras la primera visita: service worker `sw.js` (caché `maxcode-1.3.1` con 15 entradas: HTML, CSS, fuentes, `contenido.json`, `js/logica.js`, `js/almacen.js`, `js/python.js`, `js/editor.js`, `js/app.js`), cache-first, limpieza de versiones antiguas.
- Diseño **Arcade** adaptable desde 320 px: hero a dos columnas, tarjetas con bordes duros y sombras "hard", botones con tipografía pixel, foco visible lima, mensajes en vivo, `prefers-reduced-motion` respetado.
- Todo en español y con HTML, CSS y JavaScript puros: sin frameworks, librerías, npm, bundler, backend, base de datos ni recursos externos (fuentes autoalojadas OFL).

## Cómo ejecutarlo en local

No hay que instalar dependencias ni compilar. Como la página carga `contenido.json` con `fetch`, necesita servirse por HTTP (abrir `index.html` con doble clic no funciona por las restricciones de `file://`).

Requisitos: [Node.js](https://nodejs.org/) 20 o superior para las pruebas y Python 3 (o cualquier servidor estático) para servir la carpeta.

```powershell
# Desde la raíz del proyecto
python -m http.server 8765 --bind 127.0.0.1
```

Abre <http://127.0.0.1:8765/> en el navegador. Para detener el servidor, pulsa `Ctrl+C`.

Si prefieres otro servidor estático (por ejemplo, la extensión Live Server de VS Code), sirve la raíz de esta carpeta.

## Cómo ejecutar las pruebas

```powershell
node --test
```

Las pruebas usan el runner incluido en Node (`node:test`), sin dependencias. Cubren:

- `tests/contenido.test.js`: estructura de `contenido.json`, los dos cursos (8 + 10 lecciones, 54 ejercicios), ids únicos, regla `codigo` en Python, metadatos `archivoEditor`/`lenguaje`/`ejecucion` y coincidencia exacta de textos con `contenido.md` y `contenido-python.md`.
- `tests/logica.test.js`: normalización y comparación de respuestas (incluida la regla `codigo`), evaluación, progreso por curso, avance global, lecciones completadas, rutas y navegación pura (`buscarPrimeraLeccionPendiente`, `indiceEjercicioInicial`).
- `tests/almacen.test.js`: lectura y escritura defensiva en `localStorage` (datos ausentes, corruptos o bloqueados).
- `tests/python.test.js`: intérprete Python propio (expresiones, precedencia, textos, listas, variables, `print`, `int`, `str`, `input`, `if`/`elif`/`else`, `for`/`range`, `def`/`return`/`pass`, ámbito, las 30 ejecuciones de `contenido.json` dan su salida exacta y `ok === true`, catálogo de errores y límites).
- `tests/editor.test.js`: transformaciones puras del editor (`indentar`, `desindentar`, `nuevaLinea`, `alternarComentario`, `moverLineas`, `autoCerrar`, `tokenizarPython`).
- `tests/sw.test.js`: caché `maxcode-1.3.1` con 15 entradas (incluidos `./js/python.js` y `./js/editor.js`), limpieza de versiones anteriores y registro desde `js/app.js`.
- `tests/interfaz.test.js`: regresión estática de la interfaz 1.3.1 (sidebar/drawer, inicio compacto, lección tipo IDE 40/60, editor con pestaña/números/línea activa/resaltado Python, terminal viva, botones `▶ Ejecutar`/`Comprobar`/`Reiniciar`/`Atajos`/`Anterior`/`Siguiente`, diálogo de atajos con filas aprobadas, `aria-live`/`role="status"`, uso de `MaxcodePython.ejecutar`/`MaxcodeEditor`, barras de progreso con ancho inline, adorno Arcade decorativo sin «PRESS START», caché 1.3.1, ausencia de `eval`/`new Function`).

Resultado esperado: **92 pruebas en verde** (0 fallos).

La evidencia de las pruebas funcionales en navegador (incluido el recorrido de los criterios de aceptación CA-1 a CA-26) está en [`docs/pruebas.md`](docs/pruebas.md).

## Estructura del proyecto

```text
.
├── index.html                  # Cáscara HTML, aviso <noscript> y carga de scripts
├── fuentes.css                 # @font-face para fuentes autoalojadas (OFL, WOFF2)
├── styles.css                  # Estilos Arcade, responsive y accesibles
├── sw.js                       # Service worker cache-first (caché maxcode-1.3.1)
├── contenido.json              # Cursos, lecciones, ejercicios, pistas, mensajes y metadatos técnicos
├── fuentes/
│   ├── PressStart2P-400.woff2
│   ├── SpaceGrotesk-400.woff2
│   ├── SpaceGrotesk-700.woff2
│   ├── JetBrainsMono-400.woff2
│   └── JetBrainsMono-500.woff2
├── js/
│   ├── logica.js               # Funciones puras de comparación, progreso, ruta y navegación
│   ├── almacen.js              # Lectura/escritura defensiva en localStorage
│   ├── python.js               # Intérprete Python propio (sin eval, testeable con node --test)
│   ├── editor.js               # Transformaciones puras del editor y tokenizador Python
│   └── app.js                  # Estado en memoria, vistas, eventos, atajos y registro del SW
├── tests/
│   ├── contenido.test.js
│   ├── logica.test.js
│   ├── almacen.test.js
│   ├── python.test.js
│   ├── editor.test.js
│   ├── sw.test.js
│   └── interfaz.test.js
├── docs/
│   ├── constitution.md         # Principios innegociables del proyecto
│   ├── decisiones-autonomas.md # Decisiones autónomas y preguntas abiertas para el autor
│   └── pruebas.md              # Evidencia de pruebas automáticas y funcionales
├── specs/
│   ├── 001-lecciones-cortas/
│   │   ├── spec.md             # Especificación aprobada (requisitos y CA-1 a CA-10)
│   │   ├── plan.md             # Plan técnico y decisiones
│   │   ├── tasks.md            # Tareas T1–T12
│   │   └── contenido.md        # Contenido aprobado de las 8 lecciones de lógica
│   ├── 002-curso-python/
│   │   ├── spec.md             # Especificación aprobada (requisitos y CA-11 a CA-16)
│   │   ├── plan.md             # Plan técnico y decisiones
│   │   ├── tasks.md            # Tareas T13–T16
│   │   └── contenido-python.md # Contenido aprobado de las 10 lecciones de Python
│   └── 003-editor-y-navegacion/
│       ├── spec.md             # Especificación aprobada (sidebar/drawer, IDE, atajos, intérprete, CA-17 a CA-26)
│       ├── plan.md             # Plan técnico y decisiones
│       └── tasks.md            # Tareas T17–T25 y su estado
├── especificacion.md           # Especificación inicial del proyecto
├── MEMORY.md                   # Bitácora de estado del proceso SDD
└── README.md
```

## Cómo funciona

### Contenido separado

`contenido.json` guarda la lista de cursos (`cursos`), los mensajes de la interfaz y, por cada lección, su explicación, ejemplo y ejercicios (las lecciones de Python añaden `descripcion`). Cada ejercicio declara su respuesta correcta, su pista y su regla de comparación:

| Regla | Comportamiento | Ejemplos que cuentan como acierto |
| --- | --- | --- |
| `texto` | Recorta espacios en los extremos, colapsa espacios internos repetidos y pasa a minúsculas. Diferencia las tildes. | `FALSO` ≡ `falso`, `  b c a  ` ≡ `BCA` (si el ejercicio usa `texto`) |
| `expresion` | Quita todos los espacios y pasa a minúsculas; el resto se compara exactamente. | `puntos = 7` ≡ `puntos=7` ≡ `Puntos = 7` |
| `numero` | Convierte ambas respuestas a número y compara su valor; si alguna no es un número válido, no coincide. | `18` ≡ `18.0`, `14.0` ≡ `14` |
| `codigo` | Recorta espacios exteriores; ignora espacios alrededor de operadores y signos fuera de comillas; conserva mayúsculas y el interior de las cadenas es exacto. | `print( "Hola" )` ≡ `print("Hola")`, `x = 1` ≡ `x=1`; en cambio `Print("Hola")` y `print('Hola')` no coinciden con `print("Hola")` |

La corrección de un ejercicio **no ejecuta** el texto del alumno: lo compara con la respuesta correcta según la regla del ejercicio. La ejecución real solo ocurre en el curso de Python al pulsar «▶ Ejecutar», en el intérprete propio y aislado (`js/python.js`), sin `eval`, `new Function`, librerías externas ni red.

### Lógica pura y almacenamiento

- `js/logica.js` expone `MaxcodeLogica` (navegador) y `module.exports` (Node) con funciones puras: `normalizarTexto`, `normalizarExpresion`, `normalizarCodigo`, `esNumeroValido`, `compararRespuesta`, `evaluarRespuesta`, `claveEjercicio`, `crearProgresoVacio`, `normalizarProgreso`, `agregarResuelto`, `estaResuelto`, `calcularLeccionCompletada`, `calcularProgresoCurso`, `calcularProgresoGlobal`, `buscarLeccionPorId` y `parsearHash`.
- `js/almacen.js` guarda solo lo resuelto con la forma `{"version":1,"resueltos":["logica/algoritmos/1.1","python/py-print/1.1"]}` en la clave `maxcode_progreso_v1`. Cada ejercicio se identifica como `cursoId/leccionId/ejercicioId` para que varios cursos no mezclen su avance. Si no hay datos, están corruptos o el almacenamiento está bloqueado, la página sigue funcionando con progreso vacío (0 %).
- El porcentaje de cada curso es `Math.round(leccionesCompletadas * 100 / totalLecciones)`; el avance global usa la misma fórmula con las lecciones completadas y el total sumados de todos los cursos. Un curso o una lista sin lecciones muestra 0 % (sin `NaN`). Una lección se considera completada cuando todos sus ejercicios están resueltos.
- `js/app.js` solo pinta el estado y atiende eventos. Navega por hash: `#/` (inicio) y `#/leccion/<id>` (lección); una ruta desconocida vuelve al inicio. La descripción de una lección es opcional y los ejemplos multilínea se muestran como bloque de código.

### Uso sin conexión

`sw.js` cachea en la primera visita `./`, `./index.html`, `./fuentes.css`, `./styles.css`, `./contenido.json`, las 5 fuentes WOFF2, `./js/logica.js`, `./js/almacen.js`, `./js/python.js`, `./js/editor.js` y `./js/app.js` en la caché `maxcode-1.3.1` (15 entradas), responde primero desde caché y elimina cachés antiguas al activarse. `js/app.js` lo registra si el navegador lo soporta; si no, la página funciona igual con conexión.

> **Si modificas archivos cacheados**, sube la versión de `CACHE` en `sw.js` (por ejemplo, `maxcode-1.3.2`) para que los navegadores que ya visitaron el sitio descarguen los cambios.

## Publicar en GitHub Pages

El proyecto es un sitio estático que se sirve desde la raíz, sin paso de compilación:

1. Sube el contenido de esta carpeta a la rama `main` de un repositorio público en GitHub.
2. En el repositorio, entra en **Settings → Pages**.
3. En **Build and deployment**, elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`. Guarda.
4. En unos minutos el sitio queda en `https://<usuario>.github.io/<repositorio>/`.

El archivo `.nojekyll` evita que GitHub Pages procese la carpeta con Jekyll. Las rutas del proyecto son relativas, por lo que funciona tanto en la raíz de un dominio como en un subdirectorio (`/maxcode/`).

## Alcance y trabajo futuro

Esta versión incluye dos cursos y no añade:

- **Cuentas de usuario** ni inicio de sesión.
- **Más cursos de lenguajes** (JavaScript, etc.). Los datos y la pantalla ya admiten varios cursos: añadir uno consiste en agregar otro objeto a `cursos` en el JSON y definir sus ejercicios con una regla existente; el avance se calcula por separado para cada uno.
- **Ejecución real de código** en el navegador.
- **Ejercicios multilínea con sangría** (requerirían `textarea` y normalización de indentación).
- **Ranking** o comparación entre usuarios.
- **Modo oscuro** y estilos visuales alternativos adicionales (la versión actual usa el estilo Arcade).
- **Sincronización** entre dispositivos, servidor o base de datos.
- **Racha de días** practicando.
- Reutilizar código, diseño o textos de otras aplicaciones (la beta `clon-app` o Codedex solo sirvieron como referencia de pantallas y flujos).

## Documentación del proceso (SDD)

El proyecto se construyó con Spec-Driven Development: constitución → especificación → clarificación → plan → tareas → implementación → validación.

- [`docs/constitution.md`](docs/constitution.md): principios innegociables.
- [`specs/001-lecciones-cortas/spec.md`](specs/001-lecciones-cortas/spec.md): requisitos funcionales, no funcionales y criterios de aceptación del curso de lógica (CA-1 a CA-10).
- [`specs/001-lecciones-cortas/plan.md`](specs/001-lecciones-cortas/plan.md): arquitectura, funciones y decisiones justificadas.
- [`specs/001-lecciones-cortas/tasks.md`](specs/001-lecciones-cortas/tasks.md): tareas T1–T12 y su estado.
- [`specs/001-lecciones-cortas/contenido.md`](specs/001-lecciones-cortas/contenido.md): contenido aprobado de las 8 lecciones.
- [`specs/002-curso-python/spec.md`](specs/002-curso-python/spec.md): requisitos y criterios de aceptación del curso «Python básico» y la regla `codigo` (CA-11 a CA-16).
- [`specs/002-curso-python/plan.md`](specs/002-curso-python/plan.md): arquitectura, algoritmo de `codigo` y decisiones justificadas.
- [`specs/002-curso-python/tasks.md`](specs/002-curso-python/tasks.md): tareas T13–T16 y su estado.
- [`specs/002-curso-python/contenido-python.md`](specs/002-curso-python/contenido-python.md): contenido aprobado de las 10 lecciones de Python.
- [`docs/pruebas.md`](docs/pruebas.md): pruebas automáticas y funcionales con evidencia.
