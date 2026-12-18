# Maxcode

Página web estática para aprender a programar con **lecciones cortas, ejemplos y ejercicios que se corrigen solos**. El avance se guarda en el propio navegador, sin cuentas ni servidor.

> Proyecto final de **Introducción a la Programación**. Versión 1: curso **Lógica de programación** (8 lecciones × 3 ejercicios = 24 ejercicios). Contenido y mensajes redactados con ayuda de IA, revisados y aprobados por el autor. **Estilo visual:** Arcade (inspirado en cultura 8-bit/retro-gaming, paleta de alto contraste, acentos pixel).

**Sitio publicado:** <https://gaboardo.github.io/maxcode/> · **Repositorio:** <https://github.com/gaboardo/maxcode>

## Qué incluye la versión 1

- Pantalla de inicio con el curso «Lógica de programación», su porcentaje de avance, barra de progreso estilo "nivel" y las 8 lecciones en orden (completadas o pendientes).
- Lecciones con explicación breve, ejemplo y 3 ejercicios autocorregidos.
- Reglas de comparación por ejercicio: `texto`, `expresion` y `numero`.
- Aviso si se comprueba con el campo vacío; error con pista y reintentos ilimitados si la respuesta falla; bloqueo del ejercicio cuando se acierta.
- Progreso guardado en `localStorage` (clave `maxcode_progreso_v1`); se conserva al recargar o volver a abrir la página.
- Uso sin conexión después de la primera visita gracias a un service worker (`sw.js`).
- Diseño **Arcade** adaptable desde 320 px: hero a dos columnas con arte decorativo, tarjetas con bordes duros y sombras "hard", botones con tipografía pixel, navegación por teclado, foco visible (lima), mensajes en vivo y respeto por `prefers-reduced-motion`.
- Todo en español y con HTML, CSS y JavaScript puros: sin frameworks, librerías, npm, bundler, backend, base de datos ni recursos externos (fuentes autoalojadas OFL).

## Cómo ejecutarlo en local

No hay que instalar dependencias ni compilar. Como la página carga `contenido.json` con `fetch`, necesita servirse por HTTP (abrir `index.html` con doble clic no funciona por las restricciones de `file://`).

Requisitos: [Node.js](https://nodejs.org/) 20 o superior para las pruebas y Python 3 (o cualquier servidor estático) para servir la carpeta.

```powershell
# Desde la raíz del proyecto
python -m http.server 4173 --bind 127.0.0.1
```

Abre <http://127.0.0.1:4173/> en el navegador. Para detener el servidor, pulsa `Ctrl+C`.

Si prefieres otro servidor estático (por ejemplo, la extensión Live Server de VS Code), sirve la raíz de esta carpeta.

## Cómo ejecutar las pruebas

```powershell
node --test
```

Las pruebas usan el runner incluido en Node (`node:test`), sin dependencias. Cubren:

- `tests/contenido.test.js`: estructura de `contenido.json` y coincidencia exacta con `contenido.md`.
- `tests/logica.test.js`: normalización y comparación de respuestas, evaluación, progreso por curso, lecciones completadas y rutas.
- `tests/almacen.test.js`: lectura y escritura defensiva en `localStorage` (datos ausentes, corruptos o bloqueados).
- `tests/sw.test.js`: caché del service worker, limpieza de versiones anteriores y registro desde `js/app.js`.

Resultado esperado: **39 pruebas en verde** (0 fallos).

La evidencia de las pruebas funcionales en navegador (incluido el recorrido de los criterios de aceptación CA-1 a CA-10) está en [`docs/pruebas.md`](docs/pruebas.md).

## Estructura del proyecto

```text
.
├── index.html                  # Cáscara HTML, aviso <noscript> y carga de scripts
├── fuentes.css                 # @font-face para fuentes autoalojadas (OFL, WOFF2)
├── styles.css                  # Estilos Arcade, responsive y accesibles
├── sw.js                       # Service worker cache-first (caché maxcode-1.0.0)
├── contenido.json              # Cursos, lecciones, ejercicios, pistas y mensajes
├── fuentes/
│   ├── PressStart2P-400.woff2
│   ├── SpaceGrotesk-400.woff2
│   ├── SpaceGrotesk-700.woff2
│   ├── JetBrainsMono-400.woff2
│   └── JetBrainsMono-500.woff2
├── js/
│   ├── logica.js               # Funciones puras de comparación, progreso y ruta
│   ├── almacen.js              # Lectura/escritura defensiva en localStorage
│   └── app.js                  # Estado en memoria, vistas, eventos y registro del SW
├── tests/
│   ├── contenido.test.js
│   ├── logica.test.js
│   ├── almacen.test.js
│   └── sw.test.js
├── docs/
│   ├── constitution.md         # Principios innegociables del proyecto
│   └── pruebas.md              # Evidencia de pruebas automáticas y funcionales
├── specs/
│   └── 001-lecciones-cortas/
│       ├── spec.md             # Especificación aprobada (requisitos y CA-1 a CA-10)
│       ├── plan.md             # Plan técnico y decisiones
│       ├── tasks.md            # Tareas T1–T12
│       └── contenido.md        # Contenido aprobado de las 8 lecciones
├── especificacion.md           # Especificación inicial del proyecto
├── MEMORY.md                   # Bitácora de estado del proceso SDD
└── README.md
```

## Cómo funciona

### Contenido separado

`contenido.json` guarda una lista de cursos (`cursos`), los mensajes de la interfaz y, por cada lección, su explicación, ejemplo y ejercicios. Cada ejercicio declara su respuesta correcta, su pista y su regla de comparación:

| Regla | Comportamiento | Ejemplos que cuentan como acierto |
| --- | --- | --- |
| `texto` | Recorta espacios en los extremos, colapsa espacios internos repetidos y pasa a minúsculas. Diferencia las tildes. | `FALSO` ≡ `falso`, `  b c a  ` ≡ `BCA` (si el ejercicio usa `texto`) |
| `expresion` | Quita todos los espacios y pasa a minúsculas; el resto se compara exactamente. | `puntos = 7` ≡ `puntos=7` ≡ `Puntos = 7` |
| `numero` | Convierte ambas respuestas a número y compara su valor; si alguna no es un número válido, no coincide. | `18` ≡ `18.0`, `14.0` ≡ `14` |

La página **no ejecuta** el código ni el texto que escribe el usuario: solo lo compara con la respuesta correcta.

### Lógica pura y almacenamiento

- `js/logica.js` expone `MaxcodeLogica` (navegador) y `module.exports` (Node) con funciones puras: `normalizarTexto`, `normalizarExpresion`, `esNumeroValido`, `compararRespuesta`, `evaluarRespuesta`, `claveEjercicio`, `crearProgresoVacio`, `normalizarProgreso`, `agregarResuelto`, `estaResuelto`, `calcularLeccionCompletada`, `calcularProgresoCurso`, `buscarLeccionPorId` y `parsearHash`.
- `js/almacen.js` guarda solo lo resuelto con la forma `{"version":1,"resueltos":["logica/algoritmos/1.1"]}` en la clave `maxcode_progreso_v1`. Cada ejercicio se identifica como `cursoId/leccionId/ejercicioId` para que varios cursos no mezclen su avance. Si no hay datos, están corruptos o el almacenamiento está bloqueado, la página sigue funcionando con progreso vacío (0 %).
- El porcentaje de cada curso es `Math.round(leccionesCompletadas * 100 / totalLecciones)`; un curso sin lecciones muestra 0 % (sin `NaN`). Una lección se considera completada cuando todos sus ejercicios están resueltos.
- `js/app.js` solo pinta el estado y atiende eventos. Navega por hash: `#/` (inicio) y `#/leccion/<id>` (lección); una ruta desconocida vuelve al inicio.

### Uso sin conexión

`sw.js` cachea en la primera visita `./`, `./index.html`, `./styles.css`, `./contenido.json`, `./js/logica.js`, `./js/almacen.js` y `./js/app.js` en la caché `maxcode-1.0.0`, responde primero desde caché y elimina cachés antiguas al activarse. `js/app.js` lo registra si el navegador lo soporta; si no, la página funciona igual con conexión.

> **Si modificas archivos cacheados**, sube la versión de `CACHE` en `sw.js` (por ejemplo, `maxcode-1.1.0`) para que los navegadores que ya visitaron el sitio descarguen los cambios.

## Publicar en GitHub Pages

El proyecto es un sitio estático que se sirve desde la raíz, sin paso de compilación:

1. Sube el contenido de esta carpeta a la rama `main` de un repositorio público en GitHub.
2. En el repositorio, entra en **Settings → Pages**.
3. En **Build and deployment**, elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`. Guarda.
4. En unos minutos el sitio queda en `https://<usuario>.github.io/<repositorio>/`.

El archivo `.nojekyll` evita que GitHub Pages procese la carpeta con Jekyll. Las rutas del proyecto son relativas, por lo que funciona tanto en la raíz de un dominio como en un subdirectorio (`/maxcode/`).

## Alcance y trabajo futuro

Esta versión es intencionalmente pequeña y no incluye:

- **Cuentas de usuario** ni inicio de sesión.
- **Cursos de lenguajes adicionales** (Python, JavaScript, etc.). Los datos y la pantalla ya admiten varios cursos: añadir uno consiste en agregar otro objeto a `cursos` en el JSON; el avance se calcula por separado para cada uno.
- **Ejecución real de código** en el navegador.
- **Ranking** o comparación entre usuarios.
- **Modo oscuro** y estilos visuales alternativos adicionales (la v1 es Arcade).
- **Sincronización** entre dispositivos, servidor o base de datos.
- **Racha de días** practicando.
- Reutilizar código, diseño o textos de otras aplicaciones (la beta `clon-app` o Codedex solo sirvieron como referencia de pantallas y flujos).

## Documentación del proceso (SDD)

El proyecto se construyó con Spec-Driven Development: constitución → especificación → clarificación → plan → tareas → implementación → validación.

- [`docs/constitution.md`](docs/constitution.md): principios innegociables.
- [`specs/001-lecciones-cortas/spec.md`](specs/001-lecciones-cortas/spec.md): requisitos funcionales, no funcionales y criterios de aceptación.
- [`specs/001-lecciones-cortas/plan.md`](specs/001-lecciones-cortas/plan.md): arquitectura, funciones y decisiones justificadas.
- [`specs/001-lecciones-cortas/tasks.md`](specs/001-lecciones-cortas/tasks.md): tareas T1–T10 y su estado.
- [`specs/001-lecciones-cortas/contenido.md`](specs/001-lecciones-cortas/contenido.md): contenido aprobado de las 8 lecciones.
- [`docs/pruebas.md`](docs/pruebas.md): pruebas automáticas y funcionales con evidencia.
