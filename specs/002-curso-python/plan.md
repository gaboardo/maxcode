# Plan 002 — Curso «Python básico» y regla de código

Estado: **aprobado e implementado** (18/12/2026; T16 ejecutada en local y pendiente solo de publicación)
Spec vigente: [`spec.md`](spec.md) — estado: aprobada por el autor
Contenido aprobado: [`contenido-python.md`](contenido-python.md)

## 1. Resumen de la solución

Cambio incremental sobre la base publicada (spec 001 + rediseño Arcade). No hay arquitectura nueva: se extienden datos, lógica pura e interfaz.

- `contenido.json` recibe un segundo curso `python` (10 lecciones × 3 ejercicios) construido a partir de `contenido-python.md`.
- `js/logica.js` gana la regla `codigo` y su normalizador, con pruebas unitarias.
- `js/app.js` pinta **todas** las tarjetas de curso apiladas y calcula el **avance global** del hero; la descripción de lección pasa a ser opcional.
- `styles.css` no cambia (las tarjetas ya existen; solo se repiten).
- `sw.js` sube a `maxcode-1.2.0` al publicar.

## 2. Archivos y responsabilidades (delta)

| Archivo | Cambio |
| --- | --- |
| `contenido.json` | Segundo curso `python` con 10 lecciones, `descripcion` por lección y 30 ejercicios `codigo`. Las lecciones de `logica` conservan su forma actual (sin `descripcion`). |
| `js/logica.js` | Nueva función pura `normalizarCodigo` y rama `codigo` en `compararRespuesta`; se exporta en la API. En T15 se añade `calcularProgresoGlobal(cursos, resueltos)` (misma forma que `calcularProgresoCurso`, tolerante a cursos inválidos o vacíos). |
| `js/app.js` | `renderizarInicio` recorre `cursos` y pinta una tarjeta por curso con su barra; el hero muestra el avance global; `renderizarLeccion` omite la descripción si no existe y pinta ejemplos multilínea en `<pre>`; el kicker del hero deja de asumir «Curso 01». En T15 se restauran `<form novalidate>`, el aviso `.leccion-cabecera__estado`, el contador de ejercicios y los ids de los paneles. |
| `styles.css` | Cambio mínimo: separación entre tarjetas apiladas, margen de la barra por curso, estilos de `.panel__codigo` (bloque de código con `pre-wrap`) y del aviso de lección completada. |
| `tests/logica.test.js` | Pruebas de `normalizarCodigo`, de la regla `codigo` y de `calcularProgresoGlobal`. |
| `tests/contenido.test.js` | Validación de los dos cursos contra sus respectivos `contenido.md` / `contenido-python.md`, unicidad de ids de lección y 54 ejercicios totales. |
| `tests/interfaz.test.js` | Regresión estática de contratos de `js/app.js` y `styles.css` (formulario, aviso, ids de paneles, tarjetas y bloque de código). |
| `sw.js` | `CACHE = 'maxcode-1.2.0'`. |
| `README.md`, `MEMORY.md`, `docs/pruebas.md` | Documentación del curso nuevo y su evidencia. |

## 3. Datos

### 3.1 Curso nuevo en `contenido.json`

```json
{
  "id": "python",
  "nombre": "Python básico",
  "lecciones": [
    {
      "id": "py-print",
      "titulo": "Tu primer programa",
      "descripcion": "Muestra mensajes en pantalla con print().",
      "explicacion": "…",
      "ejemplo": "print(\"Hola Mundo\") …",
      "ejercicios": [
        { "id": "1.1", "enunciado": "…", "respuestaCorrecta": "print(\"Hola\")", "comparacion": "codigo", "pista": "…" }
      ]
    }
  ]
}
```

- Los ids de lección usan el prefijo `py-` (únicos entre cursos).
- Los ids de ejercicio se reinician por lección (`1.1`…`10.3`), como en el curso de lógica; la clave `python/py-print/1.1` los hace únicos.
- El texto exacto de explicaciones, ejemplos, enunciados, respuestas y pistas sale de `contenido-python.md` (aprobado por el autor).

### 3.2 Progreso

No cambia: `{"version":1,"resueltos":["python/py-print/1.1", …]}` bajo `maxcode_progreso_v1`. El progreso existente del curso de lógica sigue siendo válido.

## 4. La regla `codigo` (algoritmo)

```
normalizarCodigo(texto):
  si no es string → ''
  recortar extremos
  recorrer carácter a carácter:
    - al abrir comilla (" o '): copiar literal hasta la comilla de cierre (incluidas)
    - fuera de comillas: colapsar espacios repetidos a uno
  segunda pasada (fuera de comillas):
    - quitar el espacio cuando el carácter vecino (anterior o siguiente,
      ignorando espacios) es uno de: = + - * / % < > ! , : ( ) [ ] { } .
  devolver el resultado SIN cambiar mayúsculas/minúsculas

compararRespuesta(entrada, correcta, 'codigo'):
  normalizarCodigo(entrada) === normalizarCodigo(correcta)
```

- Sensible a mayúsculas (Python real): `print` ≠ `Print`.
- `x = 1` ≡ `x=1` ≡ `x  =  1`; `print( "Hola" )` ≡ `print("Hola")`.
- El contenido y el estilo de comillas son exactos: `"Hola"` ≠ `'Hola'` ≠ `"hola"`.
- Los ejercicios son de una línea; no se maneja sangría.

## 5. Interfaz

- **Inicio:** el hero se mantiene (kicker genérico «Tu ruta de aprendizaje» en lugar de «Curso 01 · …»); «Tu avance» pasa a **global**: suma de lecciones completadas de todos los cursos ÷ total de lecciones de todos los cursos (redondeo igual que hoy; con total 0 → 0 %).
- Debajo del hero: una `seccion-cursos` por curso, en el orden del JSON, cada una con su título, su nota «De 5 a 10 minutos cada una», su barra (`aria-label` propio) y su lista de lecciones.
- **Lección:** si `leccion.descripcion` no existe (curso de lógica), no se renderiza el párrafo (hoy queda un `<p>` vacío). Los ejemplos con saltos de línea (Python) se renderizan en `<pre class="panel__codigo"><code>…</code></pre>` para conservar líneas e indentación; los de una línea siguen en `<p>`.
- CSS: solo adiciones mínimas (separación de secciones, `.progreso-nivel--curso`, `.panel__codigo` y `.leccion-cabecera__estado`); los componentes visuales son los existentes.

## 6. Decisiones justificadas

| Decisión | Motivo | Alternativa descartada |
| --- | --- | --- |
| Regla `codigo` propia (no reutilizar `expresion`) | `expresion` pasa todo a minúsculas y quita todos los espacios; rompería la sensibilidad a mayúsculas de Python y el contenido de los strings. | Usar `expresion` para Python: aceptaría `PRINT("hola")` como correcto, falso pedagógicamente. |
| Tarjetas apiladas | Cero CSS nuevo, accesible, escala a más cursos, y cada curso conserva su barra. | Pestañas: requieren estado nuevo, ARIA de tabs y más pruebas. |
| Avance global en el hero | El hero ya no pertenece a un curso concreto; evita mostrar «13 %» de un curso mientras se ve otro. | Mantener el avance del primer curso: confuso al haber dos. |
| `descripcion` opcional | El curso de lógica no la tiene y no hace falta reescribir su contenido aprobado. | Añadir descripciones a las 8 lecciones de lógica: cambio de contenido no solicitado. |
| Ids `py-…` | Evita colisiones en `#/leccion/<id>` y en las claves de progreso. | Prefijar el curso en la ruta: cambio de formato de URL innecesario. |

## 7. Estrategia de pruebas (`node --test`)

1. **`tests/logica.test.js`** (primero en rojo):
   - `normalizarCodigo`: recorta extremos; colapsa espacios fuera de strings; no toca el interior de `"…"` ni `'…'`; conserva mayúsculas; devuelve `''` con no-strings.
   - `compararRespuesta` con `codigo`: variantes de espacios → `true`; mayúsculas distintas → `false`; string distinto (contenido o comillas) → `false`; caso válido idéntico → `true`.
   - `evaluarRespuesta` con `codigo`: vacío → `'vacio'`; correcto/incorrecto.
2. **`tests/contenido.test.js`**:
   - 2 cursos (`logica` 8 lecciones/24 ejercicios; `python` 10/30), 54 ejercicios totales.
   - Textos exactos contra `contenido.md` y `contenido-python.md`.
   - Todos los ejercicios de `python` con `comparacion: "codigo"`; catálogo de reglas `texto|expresion|numero|codigo`.
   - Ids de lección únicos entre cursos.
3. **Manual en navegador:** inicio con 2 tarjetas y avance global correcto; ejercicio `codigo` con variantes de espacios (acierto), mayúscula (error) y string distinto (error); progreso independiente persistente; responsive 320/375 px sin scroll horizontal; consola limpia.

## 8. Orden de construcción

1. Regla `codigo` en lógica pura (tests primero).
2. Contenido de Python en `contenido.json` + pruebas de contenido.
3. Interfaz (tarjetas apiladas, avance global, descripción opcional).
4. Caché `maxcode-1.2.0`, verificación offline, documentación y publicación.

## 9. Notas de implementación (T15, 18/12/2026)

- **Avance global:** se implementó como función pura `calcularProgresoGlobal` en `js/logica.js` con pruebas (1/18 → 6 %, 6/18 → 33 %, listas vacías o inválidas → 0 %).
- **Bloque de código:** los ejemplos multilínea de Python se muestran en `<pre>`; a 320 px `white-space: pre-wrap` evita desbordes y conserva la sangría.
- **Regresiones de T11 corregidas al verificar con clics reales:**
  1. Los ejercicios eran `<div class="ejercicio">` con listener `submit`: el botón «Comprobar» y Enter no hacían nada. Se restauró `<form novalidate>` (como en la v1).
  2. `actualizarEstadoLeccion` buscaba `.leccion-cabecera__estado`, eliminado en el rediseño: el aviso «Lección completada ✓» no aparecía. Se restauró el nodo con `role="status"` y su estilo.
  3. Los paneles tenían `aria-labelledby="titulo-explicacion"` / `titulo-ejemplo` sin elementos con esos ids. Se añadieron los ids a las etiquetas.
  4. El chip de ejercicios resueltos quedaba fijo; ahora se actualiza en vivo.
- **Pruebas de regresión:** `tests/interfaz.test.js` (5 pruebas estáticas) evita que estos contratos vuelvan a romperse. `node --test` → 51/51.

## 10. Notas de implementación (T16, 18/12/2026)

- `sw.js` sube a `maxcode-1.2.0`; caché con 13 entradas (HTML, CSS, fuentes, JSON y JS).
- Verificación offline en local con el servidor detenido: recarga del inicio desde caché y resolución de `python/py-print/1.1` sin conexión, consola limpia.
- Textos de título, meta description y lead del hero actualizados a «lógica de programación y Python» con aprobación del autor (18/12/2026).
- `tests/interfaz.test.js` ampliado a 7 pruebas (título/lead y versión de caché); `node --test` → 53/53.
- `README.md` y `docs/pruebas.md` actualizados. **Sin `push` por indicación del autor:** commit local en `main`; la publicación y la verificación de CA-16 en GitHub Pages quedan pendientes de autorización.