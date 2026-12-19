# Enmienda 01 a la spec 004 — Ajustes de interfaz aprobados tras revisión del autor

Estado: **aprobada por el autor** (18/12/2026). Se implementa como T30–T31 de la spec 004.

Spec base: [`spec.md`](spec.md) (aprobada el 18/12/2026)
Plan: [`plan.md`](plan.md) (sección 13) · Tareas: [`tasks.md`](tasks.md) (T30–T31)

## 1. Contexto

El 18/12/2026 el autor envió tres capturas de la versión 1.4.0 con esta retroalimentación:

1. El botón «Empezar la lección 1»/«Continuar» bajo la frase del hero parece sobrar; tras explicarle que lleva a la primera lección pendiente en el orden global (Lógica antes que Python) y que la barra de avance global del hero se ve irregular frente a la de las tarjetas, decidió: **quitarlo y quitar también la barra global del hero**.
2. Las barras de progreso deben verse iguales en todas las vistas, sin bloques que cambian de tamaño según el porcentaje.
3. Los botones de las lecciones y ejercicios («▶ Ejecutar», «Comprobar», «Reiniciar», «Atajos», «← Anterior», «Siguiente →», «Iniciar»/«Continuar», «Ver lecciones», «Cerrar») deben ser más legibles y con mejor jerarquía visual.
4. La lección debe ofrecer un botón/enlace directo al inicio («← Inicio») además del de vuelta al curso.
5. El logotipo «Maxcode» de la cabecera está demasiado pegado a la esquina y debe alinearse con el contenido y tener más aire.

El autor aprobó explícitamente el paquete completo de mejoras (barras, logo, botones y doble vuelta con «← Inicio»).

## 2. Requisitos funcionales (añadidos a la spec 004)

### RF-30. Hero sin botón ni avance global
- El hero de `#/` conserva el kicker «Tu ruta de aprendizaje», el título, el lead aprobado y el arte Arcade decorativo (`aria-hidden="true"`).
- El hero **ya no muestra**: el botón «Empezar la lección 1»/«Continuar», el bloque «Tu avance» con porcentaje, la barra de progreso global ni el texto «N de M lecciones completadas» global.
- Las tarjetas de curso conservan su porcentaje, barra, «N de M lecciones completadas» y las acciones «Iniciar»/«Continuar» + «Ver lecciones» (RF-25 sin cambios). La vista de curso conserva su resumen de avance (RF-26 sin cambios).
- `Logica.calcularProgresoGlobal` y `Logica.buscarPrimeraLeccionPendiente` se conservan como funciones puras probadas; el inicio deja de usar el cálculo global y el botón del hero desaparece.

### RF-31. Barras de progreso con bloques de tamaño fijo
- El relleno de `.progreso-nivel__bar i` usa un patrón de bloques de **tamaño fijo en píxeles** (bloque de 9 px y hueco de 3 px, `repeating-linear-gradient` en `px`), independiente del porcentaje y del ancho de la barra.
- Todas las barras (tarjetas de curso y vista de curso; el hero ya no tiene) se ven idénticas en cualquier porcentaje y ancho de pantalla.
- El relleno sigue ocupando exactamente el porcentaje (`style="width: <porcentaje>%"`), las barras conservan `role="progressbar"`, `aria-valuenow`, `aria-valuemin="0"`, `aria-valuemax="100"` y `aria-label` propio; a 0 % el relleno mide 0 px.

### RF-32. Botones legibles y jerarquía clara
- Los botones `.btn` (acciones de tarjetas, ejercicios, navegación entre ejercicios, diálogo «Cerrar») usan la tipografía de interfaz **Space Grotesk** a **14 px, peso 700**, sin mayúsculas forzadas, `line-height: 1.2`, con área táctil mínima de 44 px (48 px en botones principales) y `padding` suficiente.
- Jerarquía visual:
  - Primario (`.btn--primary`: «Iniciar»/«Continuar», «▶ Ejecutar» en Python): fondo lima `var(--mc-accent)`, texto oscuro, borde oscuro y sombra dura.
  - Cielo (`.btn--cielo`: «Comprobar»): fondo azul cielo `var(--mc-accent-dim)`, texto oscuro, borde oscuro y sombra dura.
  - Secundario/ghost (`.btn--ghost`: «Ver lecciones», «Reiniciar», «Atajos», «← Anterior», «Siguiente →»): fondo `#101a38`, borde `var(--mc-line)`, texto hueso y sombra dura; en hover el fondo pasa a `var(--mc-line)` y el borde a `var(--mc-accent-dim)`.
- Se conservan hover/active, estado `:disabled` atenuado sin hover, foco visible (contorno lima de 2 px), textos aprobados y atajos de teclado. En pantallas estrechas los botones envuelven o se apilan sin desbordar ni provocar scroll horizontal desde 320 px.

### RF-33. Vuelta al inicio desde la lección
- Al principio de la columna de instrucciones de la lección (`#/leccion/<id>`) se muestra una fila `.leccion-vuelta` con dos enlaces de vuelta, antes de la etiqueta curso/lección:
  1. **«← Inicio»** → `#/` (texto ya aprobado en la spec 004).
  2. **«← {nombre del curso}»** → `#/curso/<id>` (texto ya aprobado en la spec 004).
- En la vista de curso se conserva el enlace único «← Inicio» → `#/`.
- Los enlaces `.enlace-volver` se estilizan como botones secundarios compactos (borde 2 px `var(--mc-line)`, fondo `#101a38`, texto `var(--mc-accent-dim)` en Space Grotesk 13 px peso 600, `padding: 0 12px`, altura mínima 44 px, sombra dura y hover con borde `var(--mc-accent-dim)` y texto lima). Envuelven en varias filas si no caben.
- No se añade ningún texto visible nuevo: se reutilizan «← Inicio» y «← {nombre del curso}».

### RF-34. Logotipo alineado con el contenido
- La cabecera `.cabecera` mantiene su fondo, borde inferior y la marca-enlace «Maxcode» (`aria-label="Maxcode, volver al inicio"`), visible en todos los anchos.
- El `padding` lateral de `.cabecera` coincide con el inicio de la columna de contenido: `calc(max(0px, (100% - 1180px) / 2) + clamp(20px, 4vw, 52px))`, de modo que «Maxcode» queda alineado con el contenido de `.contenedor` en cualquier ancho (en 1366 px, a ~138 px del borde).
- La cabecera gana aire vertical: `padding-top` y `padding-bottom` de 14 px (la marca conserva 44 px de alto táctil).

## 3. Requisitos no funcionales

- **RNF-13. Caché `maxcode-1.4.1`:** `sw.js` sube `CACHE` a `maxcode-1.4.1` con las mismas 15 entradas y limpia `maxcode-1.4.0` y anteriores; el sitio funciona sin conexión; `tests/sw.test.js` y `tests/interfaz.test.js` exigen la caché nueva; `README.md`, `docs/pruebas.md` y `MEMORY.md` documentan la versión 1.4.1.
- **RNF-14. Resto intacto:** no cambian `contenido.json`, las reglas de corrección, las claves de progreso, `maxcode_progreso_v1`, el intérprete, el editor, los atajos, el diálogo (salvo heredar el estilo de botón), la Terminal transparente, las rutas ni la lógica pura. Sin recursos externos ni peticiones de red nuevas. Publicación (`push`) en pausa hasta autorización expresa.

## 4. Textos visibles

- **No hay textos visibles nuevos.** Se reutilizan «← Inicio» y «← {nombre del curso}» (ya aprobados en la spec 004, sección 6).
- **Textos que dejan de mostrarse en el hero:** «Empezar la lección 1», «Continuar» (en el hero; se conserva en las tarjetas), «Tu avance» (en el hero; se conserva en la vista de curso), «N de M lecciones completadas» global y el `aria-label` «Avance global de todos los cursos» (la función pura y sus pruebas permanecen).
- Se conservan sin cambios todos los demás textos aprobados.

## 5. Casos límite

- Inicio a 0 % y con avance: en ambos casos el hero no muestra botón ni barra; las tarjetas muestran «Iniciar» o «Continuar» según corresponda.
- Curso completo o sin lecciones: las tarjetas y la vista de curso se comportan como en la spec 004.
- 320 px: la fila «← Inicio» + «← {nombre del curso}» envuelve sin desbordar; los botones de acciones y navegación caben o se apilan; los enlaces de vuelta miden al menos 44 px de alto.
- Barra al 0 % (relleno de 0 px), a porcentajes pequeños (1–13 %) y al 100 %: el patrón de bloques mide siempre 9 px + 3 px.
- Lección sin ejercicios: la fila de vuelta se muestra igual.
- Navegador con caché `maxcode-1.4.0`: al activarse el service worker nuevo se borra y queda solo `maxcode-1.4.1`.

## 6. Criterios de aceptación

- **CA-32:** El hero de `#/` no muestra botón «Empezar la lección 1»/«Continuar», porcentaje, barra ni texto de avance global y conserva kicker, título, lead y arte; todas las barras visibles usan bloques fijos de 9 px + 3 px con ancho real; los botones de lección/ejercicios/tarjetas usan Space Grotesk 14 px 700 con jerarquía primario/cielo/ghost y ≥ 44 px; la lección muestra «← Inicio» (→ `#/`) y «← {nombre del curso}» (→ `#/curso/<id>`) antes de la etiqueta; el logo «Maxcode» queda alineado con el contenido en 1280/1366 px y con la columna en 768/375/320 px, con 14 px de aire vertical; sin scroll horizontal desde 320 px; consola limpia.
- **CA-33:** Caché `maxcode-1.4.1` con 15 entradas que limpia `maxcode-1.4.0`; inicio, vista de curso y lección (incluida la Terminal transparente) funcionan sin conexión; `node --test` en verde; README, `docs/pruebas.md`, `MEMORY.md`, plan y tareas actualizados; commit local sin `push`.

## 7. Autoría y aprobación

Retroalimentación del autor el 18/12/2026 (tres capturas). El autor decidió explícitamente quitar el botón y la barra global del hero, y aprobó el paquete completo: barras con bloques fijos, botones más legibles, fila «← Inicio» + «← {nombre del curso}» en la lección y alineación del logo con más aire en la cabecera. Sin textos visibles nuevos.
