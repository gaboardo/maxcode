# Plan 004 — Navegación por curso sin barra lateral

Estado: **aprobado e implementado en local por el autor (18/12/2026)**, junto con la spec 004 y sus textos nuevos. Tareas T27–T29 completadas (T26, enmienda 01 de Terminal transparente, completada en la spec 003); `node --test` 99/99. Publicación en pausa hasta autorización del autor.
Spec: [`spec.md`](spec.md) — aprobada por el autor (18/12/2026)
Spec 003 relacionada: [`../003-editor-y-navegacion/spec.md`](../003-editor-y-navegacion/spec.md) (sustituida solo en navegación, inicio y menciones laterales)
Constitución: [`docs/constitution.md`](../../docs/constitution.md) (principio 7 enmendado)

## 1. Resumen de la solución

Se elimina la navegación lateral (barra fija, drawer, telón y botón «Cursos») y se sustituye por una navegación en dos niveles:

- **Inicio `#/`**: hero actual + una tarjeta por curso con **«Iniciar»** (sin ejercicios resueltos) o **«Continuar»** (con al menos un ejercicio resuelto) como acción primaria hacia la primera lección pendiente, y **«Ver lecciones»** como acción secundaria hacia la vista del curso.
- **Vista de curso `#/curso/<id>`**: enlace «← Inicio», nombre del curso, porcentaje, barra con ancho real, «N de M lecciones completadas» y lista ordenada `<ol>` con todas las lecciones (número, título y estado textual «Completada ✓»/«Pendiente»).
- **Lección `#/leccion/<id>`**: se conserva la vista tipo IDE de la spec 003; se añade el enlace «← {nombre del curso}» al principio de instrucciones y se mantiene el resto sin cambios.
- **Lógica pura nueva** en `js/logica.js`: `cursoTieneProgreso`, `buscarCursoPorId` y `parsearHash` ampliado con `#/curso/<id>`.
- **Caché** `maxcode-1.4.0` (15 entradas, sin archivos nuevos), compartida con la enmienda 01 de Terminal transparente.

No cambian: contenido aprobado, reglas de corrección, claves de progreso (`cursoId/leccionId/ejercicioId`), `localStorage['maxcode_progreso_v1']`, editor, atajos, diálogo, intérprete, ni la vista de lección salvo el enlace de vuelta.

## 2. Archivos y responsabilidades

| Archivo | Cambio |
| --- | --- |
| `js/logica.js` | Nuevas funciones puras `cursoTieneProgreso(curso, resueltos)` y `buscarCursoPorId(cursos, cursoId)`; `parsearHash(hash)` reconoce `#/curso/<id>` y conserva `#/leccion/<id>`; se exportan en `MaxcodeLogica`. |
| `index.html` | Cáscara sin `#barra-lateral`, `#telon` ni `#boton-cursos`. Cabecera visible en todos los anchos con la marca-enlace «Maxcode». Se conservan `<main id="app">`, el diálogo de atajos y los 5 scripts en orden. |
| `js/app.js` | Se elimina toda la lógica de sidebar/drawer (`renderizarBarraLateral`, `abrirDrawer`, `cerrarDrawer`, `inert`, `matchMedia`, listeners). Nuevo `crearBarraProgreso(porcentaje, etiqueta)` reutilizado por hero, tarjetas y curso. Tarjetas de inicio con dos acciones. Nueva `renderizarCurso(curso)`. Enrutado con `curso`. Enlace «← {nombre del curso}» en la lección. Se conserva el resto de la vista IDE. |
| `styles.css` | Se eliminan los estilos de `.barra-lateral*`, `.telon`, `body.drawer-abierto`, `.btn--menu` y las media queries de sidebar/cabecera oculta. Estilos nuevos para `.tarjeta-curso__acciones`, `.enlace-volver`, `.curso-vista*`, `.curso-lecciones`, `.curso-leccion*`. La cabecera queda visible en todos los anchos. |
| `sw.js` | `CACHE = 'maxcode-1.4.0'`; mismas 15 entradas. |
| `tests/logica.test.js` | Pruebas nuevas (primero en rojo) de `cursoTieneProgreso`, `buscarCursoPorId` y `parsearHash` con `#/curso/<id>`. |
| `tests/interfaz.test.js` | Se reescriben las pruebas de sidebar/drawer/inicio para la nueva cáscara, tarjetas de dos acciones, vista de curso, rutas y enlace de vuelta; se añaden las de Terminal transparente (T26) y caché 1.4.0. |
| `tests/sw.test.js` | Exige `maxcode-1.4.0` y limpieza de `maxcode-1.3.1`; mismas 15 entradas. |
| `README.md`, `docs/pruebas.md`, `MEMORY.md` | Documentación de la versión 1.4.0, T26–T29 y CA-27 a CA-31. |

## 3. Lógica pura (`js/logica.js`)

| Función | Comportamiento |
| --- | --- |
| `cursoTieneProgreso(curso, resueltos)` | `true` si existe al menos una clave `claveEjercicio(curso.id, leccion.id, ejercicio.id)` de un ejercicio actual del curso dentro de `resueltos`. `false` con datos inválidos, curso sin lecciones/ejercicios, ids vacíos, claves obsoletas o de otro curso. |
| `buscarCursoPorId(cursos, cursoId)` | Devuelve el primer curso con `id === cursoId`; `null` si no existe o los datos son inválidos (lista no arreglo, id vacío o no texto). Tolera entradas nulas. |
| `parsearHash(hash)` | `#/leccion/<id>` → `{ vista: 'leccion', leccionId }`; `#/curso/<id>` → `{ vista: 'curso', cursoId }`; `#/`, hash vacío o cualquier otra ruta → `{ vista: 'inicio' }`. Usa `decodeURIComponent` sobre el id; si falla o queda vacío → inicio. Rechaza segmentos extra (`#/curso/a/b`) y barras finales. |

## 4. Cáscara e inicio

### 4.1 `index.html`

```html
<body>
  <a class="saltar" href="#app">Saltar al contenido</a>
  <div class="app-shell">
    <div class="app-principal">
      <header class="cabecera">
        <a class="marca" href="#/" aria-label="Maxcode, volver al inicio">Maxcode</a>
      </header>
      <main id="app" class="contenedor" tabindex="-1">…</main>
    </div>
  </div>
  <dialog id="dialogo-atajos" …>…</dialog>
  <script src="js/logica.js"></script> …
</body>
```

Sin barra lateral, sin telón, sin botón «Cursos», sin `drawer-abierto` ni `inert`.

### 4.2 Tarjetas de inicio

- Se conserva el hero (kicker, título, lead, botón principal al primer pendiente global, avance global con barra real y arte Arcade `aria-hidden="true"`).
- Una tarjeta por curso en el orden del JSON:
  - `avance = Logica.calcularProgresoCurso(curso, resueltos)` y `tieneProgreso = Logica.cursoTieneProgreso(curso, resueltos)`.
  - Cabecera con kicker «Curso NN», nombre (`h2`) y porcentaje; barra con `role="progressbar"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, `aria-label` «Avance de {curso}» y `el('i', { estilo: 'width:' + porcentaje + '%' })`; texto «N de M lecciones completadas».
  - **Acción primaria** (`.btn.btn--primary`): texto «Iniciar» si `!tieneProgreso`; «Continuar» si `tieneProgreso`; destino `#/leccion/<id>` de la primera lección pendiente del curso (`buscarPrimeraLeccionPendiente([curso], resueltos)`) o de la primera lección si el curso está completo. Si el curso no tiene lecciones válidas, no se muestra. Lleva flecha decorativa `aria-hidden="true"`.
  - **Acción secundaria** (`.btn.btn--ghost`): texto «Ver lecciones», destino `#/curso/<id>`. Se muestra incluso si el curso no tiene lecciones.
  - Ambas dentro de `.tarjeta-curso__acciones` (flex con salto de línea), área táctil mínima 44 px y foco visible.

## 5. Vista de curso (`renderizarCurso`)

`renderizar()` resuelve `Logica.parsearHash(window.location.hash)`:

- `leccion`: `buscarLeccionPorId`; si existe, `renderizarLeccion`; si no, inicio.
- `curso`: `buscarCursoPorId`; si existe, `renderizarCurso`; si no, inicio.
- inicio: `renderizarInicio()`.

`renderizarCurso(curso)` limpia `estado.leccionActual` y `estado.ui`, calcula el índice del curso para «Curso NN» (`numeroLeccion`), `avance = calcularProgresoCurso(curso, resueltos)` y pinta una columna:

1. Enlace `<a class="enlace-volver" href="#/">← Inicio</a>`.
2. Kicker «Curso NN», `<h1 id="titulo-curso">` con el nombre y `document.title = curso.nombre + ' — Maxcode'`.
3. Resumen de avance: «Tu avance» + porcentaje, barra accesible con ancho real (`crearBarraProgreso`) y «N de M lecciones completadas».
4. `<ol class="curso-lecciones" aria-label="Lecciones de {curso}">` con todas las lecciones en orden. Cada `<li>` contiene un enlace `#/leccion/<id>` de fila completa con:
   - número de dos dígitos (`01`, `02`…) con `numeroLeccion(indice)`;
   - título de la lección;
   - estado textual «Completada ✓» o «Pendiente» (con clase visual además del texto).

Sin lecciones: `<ol>` vacío, 0 % y «0 de 0 lecciones completadas»; sin textos nuevos. Cada entrada recalcula estados y porcentaje desde `estado.progreso.resueltos`.

## 6. Lección y rutas

- En `renderizarLeccionActual`, antes de la etiqueta curso/lección se añade:
  `<a class="enlace-volver" href="#/curso/<id>">← {nombre del curso}</a>`.
- Todo el resto de la vista IDE queda igual (RF-6 a RF-23 con la enmienda 01 de Terminal).
- `hashchange`: sin drawer que cerrar; `renderizar()`, `window.scrollTo(0, 0)` y foco en `#app` con `preventScroll`.
- Atrás/Adelante y carga directa funcionan al ser enlaces con hash y enrutado por `hashchange`.

## 7. Estilos y responsive

- Eliminar de `styles.css`: `.barra-lateral*`, `.telon*`, `body.drawer-abierto`, `.btn--menu`, las media queries de sidebar (`@media (min-width: 960px)` con grid 260px, ocultar `.cabecera`, sticky sidebar; `@media (max-width: 959px)` con `.barra-lateral__cerrar`).
- `.cabecera` visible en todos los anchos; `.app-shell` de una columna; `.contenedor` conserva `max-width: 1180px` y centrado.
- Estilos nuevos:
  - `.tarjeta-curso__acciones`: flex, `flex-wrap: wrap`, `gap: 10px`; botones ≥ 44 px.
  - `.enlace-volver`: enlace táctil de ≥ 44 px, fuente monoespaciada, color con contraste AA, hover/subrayado y foco visible.
  - `.curso-vista`, `.curso-vista__cabecera`, `.curso-vista__titulo`, `.curso-vista__progreso`.
  - `.curso-lecciones` (`list-style: none`, una columna), `.curso-leccion` (enlace de fila, grid `auto minmax(0, 1fr) auto`, min-height ≥ 44 px, borde, fondo, hover/foco), `.curso-leccion__num`, `.curso-leccion__titulo` (permite salto de línea y `overflow-wrap: anywhere`), `.curso-leccion__estado`, `.curso-leccion--completada` (estado en color acento además del texto).
- Desde 320 px sin scroll horizontal de página: títulos y estados envuelven dentro de la fila; botones de tarjeta se apilan si no caben. `prefers-reduced-motion` se conserva.

## 8. Terminal transparente (enmienda 01, T26)

Se implementa antes de la spec 004 y comparte su caché:

- `mostrarResultadoPython(resultado, programa, entrada)` recibe el programa real y la entrada simulada desde `ejecutarPythonActual()`.
- Pinta en `.terminal__salida` en este orden:
  1. `<p class="terminal__etiqueta">Programa ejecutado</p>` + `<pre class="terminal__programa">` con el texto exacto de `programa`.
  2. Si `entrada` tiene valores: `<p class="terminal__entrada">Entrada simulada: <valores unidos por ", "></p>`.
  3. `<p class="terminal__etiqueta">Salida</p>` + la salida (`partirLineas` en `.terminal__linea`), o el error con `.terminal__linea--error`, o «(El código se ejecutó sin errores y sin salida)» si terminó sin salida ni error.
- El bloque del programa conserva espacios y saltos (`white-space: pre`), es monoespaciado y hace scroll horizontal interno (`overflow-x: auto`) sin ensanchar la página.
- Se conservan la ayuda inicial, «Reiniciar», `role="status"`, `aria-live="polite"`, `aria-atomic="true"`, el catálogo de errores y el comportamiento de Lógica.

## 9. Estrategia de pruebas

1. **`tests/logica.test.js`** (primero en rojo): `cursoTieneProgreso` (sin avance, un ejercicio, lección completa, claves obsoletas/de otro curso, datos inválidos), `buscarCursoPorId` (existente, inexistente, vacío, datos inválidos, entradas nulas) y `parsearHash` con `#/curso/<id>` válido/codificado/vacío/inválido y rutas de lección/inicio existentes.
2. **`tests/interfaz.test.js`** (primero en rojo): cáscara sin sidebar/telón/botón «Cursos»; cabecera con marca; CSS sin drawer/sidebar y con tarjetas/curso; tarjetas con «Iniciar»/«Continuar» + «Ver lecciones»; `cursoTieneProgreso` y `buscarCursoPorId` usados; vista de curso con «← Inicio», `<ol>`, número, título, «Completada ✓»/«Pendiente»; enlace «← {nombre del curso}» en la lección; `parsearHash` con ruta `curso`; barras con ancho real vía `crearBarraProgreso`; Terminal transparente (etiquetas y orden); caché `maxcode-1.4.0`; se conservan las pruebas de lección IDE, editor, atajos, diálogo y Reiniciar.
3. **`tests/sw.test.js`**: 15 entradas sin cambios, `CACHE = 'maxcode-1.4.0'` y limpieza de `maxcode-1.3.1`.
4. **Navegador (manual):** 1280, 768, 375 y 320 px; inicio con «Iniciar» a 0 %; resolver una lección y volver («Continuar» y % actualizado); «Iniciar»/«Continuar» abre la primera lección pendiente; «Ver lecciones» abre la vista de curso; elegir lecciones, estados y vuelta; «← {nombre del curso}» y «← Inicio»; Atrás/Adelante; URL directa; rutas inexistentes; Terminal transparente en `py-print/1.1`, `py-variables/2.3`, `py-input/5.1` y error; teclado y foco; consola limpia; offline con el servidor detenido.
5. **`docs/pruebas.md`:** evidencia de T26–T29 y CA-27 a CA-31.

## 10. Orden de construcción

1. **T26** (spec 003, enmienda 01): Terminal transparente + pruebas de interfaz + verificación en navegador.
2. **T27** (spec 004): `cursoTieneProgreso`, `buscarCursoPorId`, `parsearHash` + pruebas en rojo y verdes.
3. **T28** (spec 004): cáscara sin sidebar/drawer, tarjetas de dos acciones, vista de curso, enlace de vuelta y enrutado + pruebas de interfaz + verificación en navegador.
4. **T29** (spec 004): caché `maxcode-1.4.0`, verificación completa y offline, documentación y commit local (sin `push`).

Cada tarea de lógica termina con `node --test` en verde y marcada antes de pasar a la siguiente; la interfaz se verifica en navegador antes de marcar.

## 11. Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| Enlaces del inicio ambiguos para lectores de pantalla | Texto visible propio («Iniciar»/«Continuar», «Ver lecciones») sin pseudo-elementos; flechas decorativas con `aria-hidden`; tarjeta etiquetada con `aria-labelledby`. |
| Curso sin lecciones o datos raros | `cursoTieneProgreso`, `buscarCursoPorId` y `parsearHash` toleran datos inválidos; la vista usa `Array.isArray(lecciones) ? … : []`; la tarjeta omite la acción primaria si no hay destino. |
| Regresión en la vista IDE o en el progreso | Solo se añade el enlace de vuelta y se quita la llamada a la sidebar; se conservan todas las pruebas de lección/editor/atajos y se verifica en navegador. |
| Caché obsoleta | Subir `CACHE` a `maxcode-1.4.0`; probar con SW desregistrado y luego con la caché nueva; verificar offline. |
| Scroll horizontal a 320 px | `min-width: 0`, títulos con `overflow-wrap: anywhere`, grid flexible y comprobación de `scrollWidth <= innerWidth` en navegador. |

## 12. Autoría y aprobación

El rediseño fue propuesto por el autor el 18/12/2026. La spec 004, sus textos nuevos (`Iniciar`, `Ver lecciones`, `← Inicio`, `← {nombre del curso}`) y este plan fueron aprobados explícitamente por el autor el 18/12/2026. Cualquier cambio posterior se consulta antes de aplicarlo.
