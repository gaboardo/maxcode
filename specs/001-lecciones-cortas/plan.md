# Plan 001 — Maxcode: curso de lógica con lecciones cortas

Estado: **aprobado** (17/12/2026)
Spec vigente: [`spec.md`](spec.md) — estado: aprobada (17/12/2026)
Contenido aprobado: [`contenido.md`](contenido.md)

## 1. Resumen de la solución

Aplicación web estática de una sola página (SPA ligera) en HTML, CSS y JavaScript puros, sin dependencias ni paso de compilación:

- `index.html` sirve de cáscara; `js/app.js` renderiza dos vistas según el hash de la URL: **inicio** (`#/`) y **lección** (`#/leccion/<id>`).
- El contenido (cursos, lecciones, ejercicios, respuestas, pistas y mensajes) vive en `contenido.json`, separado de la lógica y de la interfaz.
- La lógica de corrección y de progreso está en `js/logica.js` como **funciones puras**, probables con `node --test` sin DOM.
- La persistencia en `localStorage` vive en `js/almacen.js` y aísla los fallos (modo privado, datos corruptos).
- La interfaz de `js/app.js` solo pinta estado y conecta eventos.
- Un service worker (`sw.js`) cachea los archivos locales para que la página cargue sin conexión tras la primera visita.
- Publicación estática en GitHub Pages (o servidor local); no hay servidor propio ni backend.

## 2. Archivos y responsabilidades

| Archivo | Responsabilidad | Requisitos que cubre |
| --- | --- | --- |
| `contenido.json` | Datos del curso «Lógica de programación» (8 lecciones × 3 ejercicios) y mensajes, volcados desde `contenido.md`. | RF-1 a RF-13, RNF-4, RNF-8 |
| `index.html` | Estructura: `<main id="app">`, meta viewport, título «Maxcode», aviso `<noscript>`, carga ordenada de scripts (`logica.js`, `almacen.js`, `app.js`). | RNF-1, RNF-6, RNF-8 |
| `styles.css` | Diseño **Arcade** responsive (inspirado en cultura 8-bit/retro-gaming), estados visuales (éxito, error, pista, resuelto), foco accesible. | RNF-6, RNF-8 |
| `js/logica.js` | Funciones puras: normalización y comparación de respuestas, evaluación, claves de ejercicio, normalización de progreso, cálculo de lección completada y avance por curso, búsqueda de lección y parseo de ruta. | RF-4 a RF-8b, RF-12, RF-13, RNF-5 |
| `js/almacen.js` | Leer y guardar progreso en `localStorage` con lectura defensiva; acepta un `storage` inyectable para pruebas. | RF-10, RF-11, RF-13 |
| `js/app.js` | Estado en memoria, `fetch('contenido.json')`, render de inicio y lección, eventos, mensajes, navegación por hash, registro del service worker. | RF-1 a RF-13, RNF-2, RNF-7 |
| `sw.js` | Caché cache-first de los archivos de la app para carga sin conexión tras la primera visita. | RNF-7 |
| `tests/logica.test.js` | Pruebas unitarias de `js/logica.js` con `node --test`. | RF-4 a RF-8b, RF-12, RF-13 |
| `tests/almacen.test.js` | Pruebas de persistencia con un `storage` falso en memoria. | RF-10, RF-11, RF-13 |
| `README.md` | Cómo ejecutar en local, cómo correr las pruebas, cómo publicar en GitHub Pages, alcance y trabajo futuro. | Entrega y publicación |

No se crea `package.json`, no hay dependencias externas, CDNs, fuentes remotas ni imágenes externas. El logo es texto.

## 3. Datos

### 3.1 `contenido.json`

```json
{
  "mensajes": {
    "acierto": "¡Correcto! Muy bien.",
    "error": "Aún no es correcto. Lee la pista e inténtalo de nuevo.",
    "vacio": "Escribe una respuesta antes de comprobar.",
    "prefijoPista": "Pista: "
  },
  "cursos": [
    {
      "id": "logica",
      "nombre": "Lógica de programación",
      "lecciones": [
        {
          "id": "algoritmos",
          "titulo": "Algoritmos y secuencia",
          "explicacion": "…",
          "ejemplo": "…",
          "ejercicios": [
            {
              "id": "1.1",
              "enunciado": "…",
              "respuestaCorrecta": "BCA",
              "comparacion": "expresion",
              "pista": "…"
            }
          ]
        }
      ]
    }
  ]
}
```

- Los textos y mensajes salen tal cual de `contenido.md` (aprobado).
- Cada ejercicio declara su regla en `comparacion`: `texto`, `expresion` o `numero`.
- La estructura es una lista de cursos; añadir otro curso solo requiere agregar otro objeto en `cursos`.

### 3.2 Progreso en `localStorage`

- Clave única: `maxcode_progreso_v1`.
- Forma guardada:

```json
{ "version": 1, "resueltos": ["logica/algoritmos/1.1", "logica/algoritmos/1.2"] }
```

- Cada ejercicio se identifica con la clave compuesta `cursoId/leccionId/ejercicioId` (`claveEjercicio`), para que dos cursos futuros no choquen aunque repitan ids locales.
- Solo se guarda lo resuelto; el porcentaje y la lección completada se **derivan** siempre de `resueltos` y el contenido actual (no se persisten).

## 4. Funciones puras (`js/logica.js`)

Patrón de compatibilidad: IIFE que expone `MaxcodeLogica` en el navegador y `module.exports` en Node (CommonJS, sin `package.json`).

| Función | Entrada / salida | Qué hace |
| --- | --- | --- |
| `normalizarTexto(texto)` | string → string | Recorta extremos, colapsa espacios internos y pasa a minúsculas. Conserva tildes. |
| `normalizarExpresion(texto)` | string → string | Quita todos los espacios y pasa a minúsculas. |
| `esNumeroValido(texto)` | string → boolean | Acepta decimal con punto y signo opcional: `/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/` sobre el texto recortado. |
| `compararRespuesta(entrada, correcta, regla)` | (string, string, string) → boolean | Aplica `texto` / `expresion` / `numero`. Regla desconocida → `false`. En `numero` exige ambos válidos y compara `Number(...)`. |
| `evaluarRespuesta(entrada, ejercicio)` | (string, objeto) → `"vacio" \| "correcto" \| "incorrecto"` | Si `entrada.trim() === ""` → `vacio`; si `compararRespuesta` → `correcto`; si no → `incorrecto`. |
| `claveEjercicio(cursoId, leccionId, ejercicioId)` | strings → string | Devuelve `cursoId/leccionId/ejercicioId`. |
| `crearProgresoVacio()` | — → `{version:1, resueltos:[]}` | Progreso inicial. |
| `normalizarProgreso(valor)` | cualquiera → progreso válido | Si no es objeto, `version !== 1` o `resueltos` no es arreglo → progreso vacío. Filtra strings no vacíos, deduplica y devuelve copia nueva. |
| `agregarResuelto(progreso, clave)` | (progreso, string) → progreso nuevo | Devuelve una copia con la clave añadida si no estaba; no muta la entrada. Ignora claves vacías o que no sean string. |
| `estaResuelto(clave, resueltos)` | (string, string[]) → boolean | Búsqueda en el arreglo/Set. |
| `calcularLeccionCompletada(cursoId, leccion, resueltos)` | → boolean | `true` solo si la lección tiene ejercicios y **todos** sus ejercicios están en `resueltos`. |
| `calcularProgresoCurso(curso, resueltos)` | → `{totalLecciones, completadas, porcentaje}` | Cuenta lecciones completadas; `porcentaje = total === 0 ? 0 : Math.round(completadas * 100 / total)`. |
| `buscarLeccionPorId(cursos, leccionId)` | → `{curso, leccion} \| null` | Recorre cursos y lecciones por id. |
| `parsearHash(hash)` | string → `{vista:"inicio"} \| {vista:"leccion", leccionId}` | `#/leccion/<id>` (decodificado con `decodeURIComponent`); cualquier otro valor → inicio. |

No hay reglas que dependan de fechas en la v1, por lo que no se requieren funciones con el parámetro «hoy».

## 5. Algoritmo en pseudocódigo

### 5.1 Arranque

```text
AL CARGAR LA PÁGINA:
  progreso ← leerProgreso(localStorage)
  cursos ← esperar fetch("contenido.json")
  SI falla la carga:
    mostrar mensaje de error con botón "Reintentar"
    TERMINAR
  escuchar evento hashchange → renderizar()
  renderizar()
  registrar service worker "sw.js" (si el navegador lo soporta)

RENDERIZAR():
  ruta ← parsearHash(location.hash)
  SI ruta.vista == "leccion":
    resultado ← buscarLeccionPorId(cursos, ruta.leccionId)
    SI resultado es null: mostrar inicio
    SI NO: renderizarLeccion(resultado.curso, resultado.leccion)
  SI NO:
    renderizarInicio()
```

### 5.2 Comprobar una respuesta

```text
AL ENVIAR FORMULARIO DE EJERCICIO (curso, leccion, ejercicio, input):
  estado ← evaluarRespuesta(input.value, ejercicio)
  SI estado == "vacio":
    mostrar en la zona de mensaje: mensajes.vacio (estilo aviso)
    marcar input inválido; no tocar progreso
  SI NO, SI estado == "incorrecto":
    mostrar: mensajes.error + salto de línea + mensajes.prefijoPista + ejercicio.pista
    enfocar input; no tocar progreso
  SI NO (correcto):
    clave ← claveEjercicio(curso.id, leccion.id, ejercicio.id)
    progreso ← agregarResuelto(progreso, clave)
    guardarProgreso(progreso)        // si falla el guardado, la app sigue en memoria
    renderizarLeccion(curso, leccion) // el ejercicio queda resuelto y bloqueado
```

### 5.3 Cálculo de avance

```text
CALCULAR PROGRESO DEL CURSO:
  para cada leccion del curso:
    completada ← todos sus ejercicios tienen claveEjercicio(curso.id, leccion.id, ejercicio.id) en progreso.resueltos
  porcentaje ← totalLecciones == 0 ? 0 : redondear(completadas * 100 / totalLecciones)
```

## 6. Interfaz (estilo Arcade, responsive)

- **Marca:** «Maxcode» con tipografía de acento pixel (Press Start 2P) para el punto y elementos de marca; textos principales en Space Grotesk (sans moderna) y monoespaciada JetBrains Mono para datos numéricos y ejemplos tipo código.
- **Paleta Arcade:** fondo noche `#0a0f24`, panel `#141d3f`, tinta hueso `#f5f1e6`, texto secundario `#9aa6cf`, acento lima `#c6ff4a`, acento tinta `#0a0f24`, coral error `#ff7a59`, línea `#2b3a72`, superficie `#141d3f`. Sin modo oscuro (la v1 ya es oscura por defecto).
- **Estructura:** contenedor centrado de máximo 1180 px, layout de dos columnas en hero (copia + arte) y una columna en lecciones; tarjetas con borde 2px, esquinas marcadas (4px–8px), sombras "hard" 4px/4px `#050814`; foco visible con contorno lima.
- **Pantalla de inicio (`#/`):**
  - Barra superior con marca, navegación y chip de avance; fondo con patrón de puntos y gradientes radiales sutiles.
  - Hero a dos columnas: copia (kicker pixel, título grande con text-shadow y subrayado pixel, lead, botones CTA con Press Start 2P, barra de progreso estilo "nivel" con gradiente escalonado) + arte decorativo (tile central con nivel, chips flotantes, estrellas, grid rotado).
  - Lista de lecciones en grid 2 columnas (desktop): tarjetas con número en pixel, hover con sombra dura y desplazamiento, estado "Completada" en lima, "Siguiente" en azul cielo.
- **Pantalla de lección (`#/leccion/<id>`):**
  - Enlace «← Volver» estilo terminal, cabecera de lección, paneles de explicación y ejemplo con bordes duros y sombras.
  - Tarjetas de ejercicio: cabecera con número pixel, enunciado, input monoespaciado en fondo oscuro, botón primario lima con sombra dura y texto pixel, retroalimentación con acentos lima/coral.
  - Estados: acierto (lima), error (coral + pista), vacío (aviso ámbar), resuelto (borde lima, input y botón deshabilitados con opacidad).
- **Responsive:** a partir de 320 px sin scroll horizontal; hero pasa a una columna (arte abajo), botones a ancho completo, grid de lecciones a 1 columna, navegación superior oculta; botones y campos con altura táctil ≥ 48 px.
- **Accesibilidad:** HTML semántico (`header`, `main`, `section`, `ol`, `form`, `label`), estados no solo por color (texto «Resuelto» / «Completada», mensajes, iconos), `aria-live="polite"` en mensajes, foco visible con contorno lima, botones con `type`, contraste AA en todos los textos.
- **Movimiento:** transiciones cortas (150 ms), animación de pulso en indicador de arte, respeto por `prefers-reduced-motion`.

## 7. Decisiones justificadas (y alternativa descartada)

| Decisión | Alternativa descartada | Por qué |
| --- | --- | --- |
| SPA con hash (`#/`, `#/leccion/<id>`) | Un HTML por lección | Mantiene los datos cargados y el progreso en memoria, permite atrás/adelante del navegador y evita duplicar estructura. |
| Contenido en `contenido.json` con `fetch` y servidor estático | Contenido incrustado en un `.js` | Cumple «contenido en JSON separado»; el requisito de servidor local se documenta y se cubre con service worker para uso sin conexión. |
| Módulos con IIFE + `module.exports` | `<script type="module">` / bundler | Funciona con scripts clásicos en navegador y con `require` en Node sin configuración ni `package.json`. |
| Claves de progreso `curso/leccion/ejercicio` | Usar solo el id local del ejercicio | Evita colisiones cuando se agreguen cursos futuros; el progreso por curso queda separado. |
| Ejercicio resuelto bloqueado (input y botón deshabilitados) | Permitir reescribir tras acertar | Estado simple y sin ambigüedad: lo resuelto no se pierde ni se contradice; los reintentos son para respuestas incorrectas. |
| Una sola clave de `localStorage` (`maxcode_progreso_v1`) | Una clave por ejercicio | Guardado atómico, fácil de respaldar/borrar y de validar. |
| `Math.round` al porcentaje entero | Porcentaje con decimales | Lectura simple en pantalla (12.5 % → 13 %); suficiente para el propósito del curso. |
| Service worker cache-first | Sin caché offline | Cumple «funcionar sin conexión una vez cargada»; el costo es recordar subir la versión de caché al cambiar archivos. |
| Lectura defensiva del progreso | Confiar en el JSON guardado | Un dato corrupto o un modo privado no rompen la página (RF-13). |

## 8. Estrategia de pruebas (`node --test`)

Se ejecuta `node --test` desde la raíz del proyecto; Node descubre `tests/*.test.js`. No se agrega `package.json`.

### 8.1 Pruebas unitarias de `js/logica.js`

- **Comparación `texto`:** mayúsculas/minúsculas (`"FALSO"` = `"falso"`), espacios extremos e internos repetidos (`"  sigue   practicando "` = `"Sigue practicando"`), tildes distintas (`"funcion"` ≠ `"función"`), texto incorrecto.
- **Comparación `expresion`:** `"Puntos = 7" = "puntos = 7" = "puntos=7"`; `"B C A" = "BCA"`; contenido distinto → `false`.
- **Comparación `numero`:** `"18" = "18.0" = "018" = " 18 "`; `"18,0"`, `"18a"`, `"abc"`, `""` → `false`; negativos y decimales válidos.
- **`evaluarRespuesta`:** entrada vacía o solo espacios → `"vacio"`; acierto → `"correcto"`; fallo → `"incorrecto"`; regla desconocida → `"incorrecto"`.
- **Progreso:** `crearProgresoVacio`, `normalizarProgreso` con `null`, `{}`, versión distinta, `resueltos` no arreglo, elementos no string, duplicados; `agregarResuelto` añade sin duplicar y sin mutar la entrada.
- **Cálculo:** `calcularLeccionCompletada` con 2/3 y 3/3 ejercicios; `calcularProgresoCurso` con 0/8 (0 %), 4/8 (50 %), 8/8 (100 %), 1/8 (13 %) y curso vacío (0 %, sin `NaN`).
- **Multi-curso:** dos cursos de prueba con lecciones y ejercicios de mismos ids locales no comparten progreso gracias a la clave compuesta; cada uno calcula su porcentaje.
- **Ruta:** `parsearHash` con `""`, `"#/"`, `"#/leccion/algoritmos"`, id inexistente (el parseo devuelve el id; `buscarLeccionPorId` devuelve `null`).

### 8.2 Pruebas de `js/almacen.js`

- `leerProgreso(storage)` con JSON válido, con JSON inválido, con `null`, con `getItem` que lanza error y sin storage → progreso vacío cuando corresponde.
- `guardarProgreso(progreso, storage)` escribe la clave `maxcode_progreso_v1` con JSON normalizado; devuelve `false` sin lanzar cuando `setItem` falla.

### 8.3 Pruebas manuales (validación)

- Recorrido completo en el navegador: inicio → lección → respuesta incorrecta (error + pista) → respuesta correcta → recarga → progreso conservado; completar las 8 lecciones de una y ver 100 %.
- Prueba documentada del informe: al menos una (qué se probó, esperado, obtenido).
- Vista móvil a 320 px sin scroll horizontal; teclado (Tab/Enter); consola sin errores.
- Service worker: tras primera carga, DevTools → Network Offline → recargar y comprobar que la página sigue funcionando.
- `node --test` en verde.

## 9. Orden de construcción y verificación

1. Base de datos de contenido `contenido.json` + lógica de comparación con sus tests.
2. Lógica de progreso y persistencia con sus tests.
3. Estructura HTML/CSS y vista de inicio.
4. Vista de lección con comprobación de respuestas y estados.
5. Guardado de progreso, porcentaje y recarga.
6. Estilos minimalistas responsive, accesibilidad y service worker.
7. README y revisión final contra la spec.

> Este plan no escribe código todavía. La fase siguiente es redactar `tasks.md` (tareas de 20–30 min, en orden de dependencia) y pedir su aprobación antes de implementar.
