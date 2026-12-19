# Spec 004 — Navegación por curso sin barra lateral

Estado: **aprobada por el autor** (18/12/2026), incluidos los textos nuevos de la sección 6. **Enmienda 01 (ajustes de interfaz) aprobada e implementada el 18/12/2026** (T30–T31): ver [`enmienda-01-ajustes-interfaz.md`](enmienda-01-ajustes-interfaz.md). T27–T31 completadas.

Specs relacionadas: [`spec 003`](../003-editor-y-navegacion/spec.md) (aprobada; esta spec sustituye su navegación lateral y su inicio compacto) · Enmienda de Terminal transparente: [`enmienda-terminal-transparente.md`](../003-editor-y-navegacion/enmienda-terminal-transparente.md) (aprobada aparte el 18/12/2026; se implementa como T26 de la spec 003 y compartió la caché `maxcode-1.4.0`; la versión vigente es la 1.4.1 con caché `maxcode-1.4.1`).

## 1. Contexto y objetivo

La spec 003 implementó una barra lateral fija en escritorio y un drawer en móvil para navegar entre cursos y lecciones, y un inicio compacto con una tarjeta por curso y un solo botón «Continuar».

Al revisar la versión 1.3.x, el autor propuso simplificar la navegación:

- Quitar la barra lateral fija y el drawer (el botón «Cursos» y el telón desaparecen).
- Al elegir un curso, entrar a una **vista del curso** con todas sus lecciones para elegir una desde ahí.
- En el inicio, cada tarjeta de curso muestra dos acciones: **«Continuar» o «Iniciar»** (según si ya hay avance) y **«Ver lecciones»**.

Esta spec define ese cambio de interfaz sin tocar el contenido, las reglas de corrección, las claves de progreso ni la vista de lección tipo IDE.

## 2. Relación con la spec 003

**Se sustituye:**
- RF-1, RF-2 y RF-3 (barra lateral fija, drawer, botón «Cursos», telón, `inert`).
- RF-4 (tarjeta de inicio con un solo botón «Continuar»): pasa a RF-25 con «Iniciar»/«Continuar» + «Ver lecciones».
- CA-17 (barra lateral/drawer) y CA-18 (inicio compacto): pasan a CA-27, CA-28 y CA-30.
- Las menciones a la barra lateral en RF-6, RF-9, RNF-5 y CA-24, el caso límite del drawer y las referencias de la estrategia de pruebas.
- RNF-7 (caché `maxcode-1.3.0`): pasa a `maxcode-1.4.0` (RNF-12).

**Se conserva sin cambios:**
- RF-5 (rutas `#/` y `#/leccion/<id>`, ruta desconocida → inicio), ampliado con `#/curso/<id>` (RF-28).
- RF-6 a RF-23 (vista de lección tipo IDE, un ejercicio a la vez, editor, atajos, diálogo, Reiniciar, Terminal e intérprete, metadatos `archivoEditor`/`lenguaje`/`ejecucion`), salvo el enlace de vuelta al curso que añade RF-27.
- La enmienda del principio 7 de la constitución, todo el contenido aprobado, las reglas (`texto`, `expresion`, `numero`, `codigo`), las claves `cursoId/leccionId/ejercicioId`, la clave `maxcode_progreso_v1` y las rutas existentes.

## 3. Decisiones confirmadas con el autor (18/12/2026)

- **Sin barra lateral ni drawer:** se eliminan por completo; la cabecera con la marca «Maxcode» queda visible en todos los anchos.
- **Botones de la tarjeta de curso:** «Continuar» o «Iniciar» (según si ya hay avance) abre **directamente la primera lección pendiente** del curso (o la primera si está completo); «Ver lecciones» abre la **vista del curso**.
- **Vista de curso:** lista todas las lecciones con su estado y enlaza a cada una.
- **Rutas:** `#/` inicio, `#/curso/<id>` curso, `#/leccion/<id>` lección.
- **Textos nuevos:** «Iniciar», «Ver lecciones», «← Inicio» y «← {nombre del curso}» (sección 6); requieren la aprobación explícita del autor junto con esta spec.

## 4. Requisitos funcionales

### RF-24. Cáscara sin barra lateral ni drawer
- No existe barra lateral fija, ni drawer, ni telón, ni botón «Cursos»: se eliminan `#barra-lateral`, `#boton-cursos`, `#telon`, la clase `drawer-abierto`, `inert` y toda su lógica y estilos.
- La cabecera (`.cabecera`) es visible en todos los anchos (escritorio y móvil), con la marca «Maxcode» como enlace a `#/` (`aria-label="Maxcode, volver al inicio"`) y sin botón de menú.
- El área principal ocupa una sola columna con el contenedor actual (`max-width: 1180px`, centrado) y sin desplazamiento lateral de la página.
- No hay scroll bloqueado ni estados de drawer que limpiar al cambiar de ruta.

### RF-25. Inicio `#/` con tarjetas de dos acciones
- El hero conserva el kicker «Tu ruta de aprendizaje», el título, el lead aprobado y el arte Arcade decorativo con `aria-hidden="true"`. **Enmienda 01 (RF-30):** el hero ya no muestra botón ni bloque de avance global (porcentaje, barra ni «N de M lecciones completadas»).
- Debajo del hero hay una tarjeta por curso en el orden del JSON, sin listas de lecciones. Cada tarjeta muestra: kicker «Curso NN», nombre del curso como encabezado, porcentaje, barra de progreso (`role="progressbar"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, `aria-label` propio, con el ancho real del porcentaje), texto «N de M lecciones completadas» y **dos acciones**:
  - **Acción primaria** (enlace con estilo primario): texto **«Iniciar»** si el curso no tiene ningún ejercicio resuelto; texto **«Continuar»** si ya tiene al menos uno (también si está completo). Destino: `#/leccion/<id>` de la primera lección pendiente del curso (`buscarPrimeraLeccionPendiente([curso], resueltos)`); si el curso está completo, la primera lección. Si el curso no tiene lecciones, no se muestra esta acción.
  - **Acción secundaria** (enlace con estilo secundario/ghost): texto **«Ver lecciones»**, destino `#/curso/<id>`. Si el curso no tiene lecciones, sigue abriendo la vista del curso (lista vacía).
- «Tiene avance» significa: al menos una clave de ejercicio existente del curso está en `resueltos` (nueva función pura `cursoTieneProgreso(curso, resueltos)` en `js/logica.js`; las claves obsoletas o de otro curso no cuentan).
- Las dos acciones son enlaces reales (`<a>` con `href`), con área táctil mínima de 44 px, foco visible y texto accesible propio; en pantallas estrechas se apilan o envuelven sin desbordar.
- Un curso sin lecciones no rompe el inicio: 0 %, «0 de 0 lecciones completadas», sin acción primaria y con «Ver lecciones».

### RF-26. Vista de curso `#/curso/<id>`
- `Logica.parsearHash(hash)` reconoce `#/curso/<id>` (id no vacío, decodificado con `decodeURIComponent`; si la decodificación falla, inicio). Nueva función pura `buscarCursoPorId(cursos, cursoId)` en `js/logica.js` que devuelve el curso o `null` y tolera datos inválidos.
- El enrutado muestra la vista de curso cuando la ruta es `curso` y el curso existe; si el id no existe, muestra el inicio (mismo comportamiento que una lección inexistente), sin errores en consola.
- La vista de curso tiene una sola columna y contiene, en este orden:
  1. Enlace de vuelta **«← Inicio»** (`href="#/"`), visible al principio.
  2. Kicker «Curso NN» y nombre del curso como `<h1>`; `document.title = curso.nombre + ' — Maxcode'`.
  3. Resumen de avance: porcentaje, barra de progreso accesible con el ancho real y texto «N de M lecciones completadas».
  4. Lista ordenada `<ol>` con **todas** las lecciones del curso en orden. Cada lección es un enlace `#/leccion/<id>` de fila completa (altura mínima 44 px, foco visible) con: número de dos dígitos (`01`, `02`…), título de la lección y estado textual **«Completada ✓»** o **«Pendiente»** (además de color). No hay lección «actual» que marcar: la vista es un listado.
- Sin lecciones: la lista queda vacía; no se añaden textos nuevos.
- La vista se recalcula con el progreso guardado cada vez que se entra; al volver desde una lección resuelta, los estados, el porcentaje y la barra están actualizados.

### RF-27. Lección `#/leccion/<id>` sin barra lateral
- En la columna de instrucciones, antes de la etiqueta curso/lección, se muestra un enlace de vuelta **«← {nombre del curso}»** (p. ej. «← Python básico», «← Lógica de programación») con `href="#/curso/<id>"`.
- Todo lo demás de la vista de lección de la spec 003 se mantiene igual: layout IDE 40/60, etiqueta, título, «Lección completada ✓», explicación, ejemplo, enunciado «Ejercicio N de 3», editor con pestaña y resaltado, terminal, atajos, diálogo, «Reiniciar», «← Anterior»/«Siguiente →», un ejercicio a la vez, resueltos en solo lectura, borradores en memoria y gestión del foco.
- Al resolver los tres ejercicios se actualiza la lección y se guarda el progreso como hasta ahora; al volver a la vista de curso o al inicio, los porcentajes, barras, estados y el botón «Iniciar»/«Continuar» reflejan el progreso.

### RF-28. Rutas y navegación
- Rutas válidas: `#/` (inicio), `#/curso/<id>` (curso) y `#/leccion/<id>` (lección). Cualquier otra ruta o hash vacío muestra el inicio.
- Los enlaces usan `href` con hash; al cambiar la ruta se vuelve a pintar la vista, se restablece el scroll al inicio y el foco pasa a `#app` (comportamiento actual, sin drawer que cerrar).
- Los botones Atrás/Adelante del navegador y abrir directamente una URL con `#/curso/...` o `#/leccion/...` funcionan.
- La vuelta al inicio está disponible desde la marca de la cabecera en todas las vistas y desde «← Inicio» en la vista de curso; la vuelta al curso está disponible desde «← {nombre del curso}» en la lección.

### RF-29. Accesibilidad y responsive
- Sin barra lateral: la cabecera y el contenido se adaptan a escritorio y móvil; desde 320 px no hay scroll horizontal de página.
- Foco visible en todos los enlaces y botones; controles táctiles de al menos 44 px; estados con texto además de color; `prefers-reduced-motion` respetado.
- Las barras de progreso conservan `role="progressbar"` y sus atributos accesibles; las listas de lecciones usan `<ol>`.
- La consola queda limpia en todas las vistas.

## 5. Requisitos no funcionales

- **RNF-8. Stack mínimo intacto:** HTML, CSS y JavaScript puros; sin frameworks, librerías, npm, bundler ni recursos externos; sin peticiones de red nuevas.
- **RNF-9. Lógica pura separada:** `cursoTieneProgreso`, `buscarCursoPorId` y la ampliación de `parsearHash` viven en `js/logica.js`, sin DOM, y se prueban con `node --test` antes de usarse en la interfaz.
- **RNF-10. Contenido y progreso intactos:** no cambian los textos aprobados de `contenido.json` (ni siquiera `ejecucion`), ni las reglas de corrección, ni las claves, ni `maxcode_progreso_v1`.
- **RNF-11. Pruebas como puerta:** `node --test` en verde tras cada tarea; se reescriben las pruebas de interfaz de sidebar/drawer y se añaden las de rutas, tarjetas y vista de curso.
- **RNF-12. Caché y documentación:** `sw.js` subió a `maxcode-1.4.0` con las mismas 15 entradas y limpió cachés anteriores para la versión 1.4.0; con la enmienda 01 la caché vigente es **`maxcode-1.4.1`** (RNF-13, CA-33). El sitio funciona sin conexión; `README.md`, `docs/pruebas.md` y `MEMORY.md` se actualizan a la versión vigente (1.4.1).

## 6. Textos visibles nuevos propuestos (requieren aprobación expresa)

| Texto | Dónde se muestra |
| --- | --- |
| `Iniciar` | Acción primaria de la tarjeta de curso cuando el curso no tiene ningún ejercicio resuelto. |
| `Ver lecciones` | Acción secundaria de la tarjeta de curso; abre la vista del curso. |
| `← Inicio` | Enlace de vuelta al inicio al principio de la vista de curso. |
| `← {nombre del curso}` | Enlace de vuelta al curso al principio de las instrucciones de la lección (p. ej. `← Python básico`). |

- Se reutilizan sin cambios: «Continuar», «Empezar la lección 1», «Curso NN», «N de M lecciones completadas», «Completada ✓», «Pendiente», «Lección completada ✓», «← Anterior», «Siguiente →» y el resto de textos aprobados de la spec 003.
- Título del documento en la vista de curso: `{nombre del curso} — Maxcode` (no es texto visible en la página; sigue el patrón existente `{título} — Maxcode`).

## 7. Casos límite

- Curso completo (100 %): acción primaria «Continuar» hacia la primera lección; todas las lecciones en «Completada ✓».
- Curso con un ejercicio resuelto pero sin lecciones completadas (0 %): acción primaria «Continuar» (ya hay avance) hacia la primera lección pendiente.
- `resueltos` con claves obsoletas o de otro curso: no cuentan como avance del curso.
- Curso inexistente, id vacío o con codificación inválida (`#/curso/%`): muestra el inicio sin errores.
- Curso sin lecciones: tarjeta con 0 %, «0 de 0 lecciones completadas», sin «Iniciar»/«Continuar» y con «Ver lecciones»; la vista de curso muestra la lista vacía.
- Lección sin ejercicios o sin descripción: se mantiene el comportamiento defensivo actual.
- Abrir o recargar directamente `#/curso/python` o `#/leccion/py-variables`: pinta la vista correcta.
- Resolver el tercer ejercicio y volver con «← Python básico» o con Atrás: la vista de curso muestra la lección en «Completada ✓» y el porcentaje actualizado.
- 320 px: los dos botones de la tarjeta caben o se apilan sin scroll horizontal; la lista de lecciones no desborda.

## 8. Fuera de alcance

- Barra lateral, drawer, menú hamburguesa, telón o cualquier navegación lateral.
- Breadcrumbs de más de un nivel, buscador, filtros u ordenación distinta de la del JSON.
- Animaciones de transición entre vistas, imágenes por curso o nuevos datos de contenido (los cursos no tienen `descripcion` y no se añade).
- Cambios en la vista de lección distintos del enlace «← {nombre del curso}».
- Enmienda de Terminal transparente (se tramita aparte en la spec 003).
- Publicación (`push`) hasta autorización expresa del autor.

## 9. Estrategia de pruebas

1. **`tests/logica.test.js`** (primero en rojo): `parsearHash` con `#/curso/<id>` válido, id vacío, codificación inválida, segmentos extra y hash sin `#`; `buscarCursoPorId` con curso existente, inexistente y datos inválidos; `cursoTieneProgreso` sin avance, con un ejercicio resuelto, con lección completa, con claves obsoletas/de otro curso y con datos inválidos.
2. **`tests/interfaz.test.js`** (primero en rojo): cáscara sin sidebar/telón/botón Cursos ni reglas de drawer; cabecera con marca; tarjetas con «Iniciar»/«Continuar» + «Ver lecciones»; funciones de vista de curso y enrutado; enlace «← Inicio» y `aria-label`; enlace «← {nombre del curso}» en la lección; caché `maxcode-1.4.0`. Se conservan las pruebas de lección IDE, atajos, diálogo y Reiniciar.
3. **`tests/sw.test.js`**: 15 entradas sin cambios; `CACHE = 'maxcode-1.4.0'`; limpieza de `maxcode-1.3.1`.
4. **Navegador (manual):** 1280, 768, 375 y 320 px; inicio con «Iniciar» a 0 %; resolver una lección y volver (tarjeta en «Continuar», % actualizado); «Iniciar»/«Continuar» abre la primera lección pendiente; «Ver lecciones» abre la vista de curso; elegir lecciones, estados y vuelta; «← {nombre del curso}» y «← Inicio»; Atrás/Adelante; URL directa; rutas inexistentes; teclado y foco; consola limpia; offline con el servidor detenido.
5. **`docs/pruebas.md`:** evidencia de las tareas de la spec 004 y CA-27 a CA-31.

## 10. Criterios de aceptación

- **CA-27:** En el inicio no hay barra lateral, drawer, telón ni botón «Cursos»; cada tarjeta de curso muestra «Iniciar» (sin ejercicios resueltos) o «Continuar» (con alguno) y «Ver lecciones»; la acción primaria abre la primera lección pendiente y «Ver lecciones» abre la vista del curso.
- **CA-28:** `#/curso/<id>` muestra nombre, porcentaje, barra con ancho real, «N de M lecciones completadas» y todas las lecciones en orden con número, título y estado «Completada ✓»/«Pendiente»; cada lección abre su vista; «← Inicio» vuelve al inicio; un id inexistente cae al inicio; los estados se actualizan tras resolver una lección.
- **CA-29:** La vista de lección conserva todo lo aprobado en la spec 003 (IDE 40/60, un ejercicio a la vez, editor, terminal, atajos, Reiniciar) y añade el enlace «← {nombre del curso}» que vuelve a la vista del curso.
- **CA-30:** Responsive desde 320 px sin scroll horizontal en inicio, curso y lección; foco visible; controles táctiles ≥ 44 px; estados con texto además de color; consola limpia.
- **CA-31:** Caché `maxcode-1.4.0` con 15 entradas y limpieza de `maxcode-1.3.1`; inicio, vista de curso y lección funcionan sin conexión; `node --test` en verde; README y docs actualizados. (Sustituido en su parte de caché y documentación por CA-33 con la enmienda 01.)
- **CA-32 y CA-33 (enmienda 01):** hero sin botón ni avance global; barras con bloques fijos; botones legibles con jerarquía; «← Inicio» + «← {nombre del curso}» en la lección; logo alineado con el contenido; caché `maxcode-1.4.1` con 15 entradas que limpia `maxcode-1.4.0`; ver [`enmienda-01-ajustes-interfaz.md`](enmienda-01-ajustes-interfaz.md) §6.

## 11. Enmienda de documentos

Al aprobarse esta spec:
- Se añadió a `specs/003-editor-y-navegacion/spec.md` una nota de que RF-1–RF-4, RF-5 (ampliado), las menciones laterales de RF-6/RF-9, CA-17–CA-19, la mención de CA-24, RNF-5 y RNF-7 quedan sustituidos por esta spec 004; el resto de la spec 003 sigue vigente.
- Se crearon `specs/004-navegacion-por-curso/plan.md` y `tasks.md` (tareas T26 en adelante) y se actualizaron `README.md`, `docs/pruebas.md`, `MEMORY.md` y `sw.js` al implementarla.
- **Enmienda 01 (18/12/2026):** se añadió `enmienda-01-ajustes-interfaz.md`, se amplió el plan (sección 13) y las tareas (T30–T31), y se actualizó `sw.js` a `maxcode-1.4.1`, README, `docs/pruebas.md` y `MEMORY.md`.
- No se modifica el contenido aprobado de `contenido.json`.

## 12. Autoría y revisión

El rediseño fue propuesto por el autor el 18/12/2026 (quitar barra lateral, vista de curso con todas las lecciones y tarjetas de inicio con dos botones). La spec 004, sus textos nuevos de la sección 6 (`Iniciar`, `Ver lecciones`, `← Inicio`, `← {nombre del curso}`), y el plan y tareas derivados fueron **aprobados explícitamente por el autor el 18/12/2026**. Cualquier cambio posterior se consulta antes de aplicarlo.
