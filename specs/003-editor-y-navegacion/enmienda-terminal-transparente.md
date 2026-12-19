# Enmienda 01 a la spec 003 — Terminal transparente al ejecutar Python

Estado: **aprobada por el autor** (18/12/2026), incluidos los textos de la sección 3. Lista para plan, tareas, pruebas y código.
Spec base: [`spec.md`](spec.md) (aprobada el 18/12/2026) · Enfoque elegido por el autor el 18/12/2026: **mostrar programa y salida**.

## 1. Motivo

La spec 003 (RF-22) aprobó que la plantilla de ejecución (`ejecucion.plantilla`) fuera «contexto de prueba oculto»: el editor solo muestra la línea del alumno y la Terminal solo la salida. Al revisar la versión 1.3.x, el autor detectó que eso induce a error:

- En `py-variables/2.3` el alumno escribe `jugador = "Ana"`, pulsa `▶ Ejecutar` y la Terminal muestra `Ana`, porque el ejercicio añade en secreto `print(jugador)`. Parece que asignar una variable imprime.
- En total, **22 de los 30** ejercicios de Python añaden código oculto (contexto, `print`, cuerpo de bloque o llamada); 3 usan además `entrada` simulada para `input()` (en `py-input/5.1`, escribir `ciudad = input()` imprime `Madrid` sin que se vea de dónde sale).

El intérprete (`js/python.js`), las plantillas y las salidas son correctos; el problema es que la Terminal oculta el programa que realmente se ejecutó. El autor eligió el 18/12/2026 la opción de **mostrar el programa ejecutado y la salida** (y la entrada simulada cuando exista).

## 2. Cambios propuestos a la spec 003

### RF-18 (enmendado)

La Terminal es un panel monoespaciado oscuro bajo el editor, con título «Terminal», scroll propio y `aria-live="polite"`. Estado inicial: mensaje de ayuda («Pulsa ▶ Ejecutar para ver la salida de tu código.» en Python; homólogo en Lógica). En Python, al pulsar `▶ Ejecutar`:

1. Se limpia el contenido anterior de la Terminal.
2. Se ejecuta el programa (plantilla + código del editor) en el intérprete propio, como hasta ahora (cada ejecución independiente, sin estado previo; entrada simulada de `ejecucion.entrada`; límites de pasos y salida sin cambios).
3. La Terminal muestra, en este orden:
   - la etiqueta **«Programa ejecutado»** y, debajo, el **programa completo que se ejecutó** (el texto de la plantilla con el código del alumno insertado en `{{codigo}}`, tal cual, en monoespaciado y en un bloque con scroll horizontal propio si una línea es larga);
   - si el ejercicio declara `ejecucion.entrada` con elementos, la línea **«Entrada simulada: <valores>»** (valores unidos por `, `; hoy hay un único valor);
   - la etiqueta **«Salida»** y, debajo, el resultado: las líneas de salida (`print`), o el error en español con estilo de error, o «(El código se ejecutó sin errores y sin salida)» si terminó sin salida y sin error.

En Lógica no cambia nada: no hay «Programa ejecutado» ni `▶ Ejecutar`; la Terminal sigue mostrando el resultado de «Comprobar» y la ayuda inicial correspondiente.

### RF-22 (enmendado)

Los ejercicios de Python siguen siendo fragmentos de una línea; `contenido.json` conserva `ejecucion.plantilla`, `ejecucion.entrada` y `ejecucion.salida` sin cambios y el editor sigue mostrando **solo la línea del alumno** (la plantilla no se muestra en el editor ni se edita). La diferencia es que la plantilla **deja de ser oculta en la Terminal**: al pulsar `▶ Ejecutar`, la Terminal muestra el programa completo ejecutado (RF-18) para que el alumno vea qué líneas añade el ejercicio y por qué se produce la salida.

### CA-22 (enmendado)

`▶ Ejecutar` en Python ejecuta de verdad en el intérprete propio y la Terminal muestra primero el programa ejecutado («Programa ejecutado») y después la salida («Salida»):

- `py-variables/2.3` con `jugador = "Ana"`: se ven las líneas `jugador = "Ana"` y `print(jugador)` bajo «Programa ejecutado», y `Ana` bajo «Salida».
- `py-input/5.1` con `ciudad = input()`: se ven `ciudad = input()` y `print(ciudad)`, «Entrada simulada: Madrid» y `Madrid` bajo «Salida».
- `py-print/1.1` con `print("Hola")`: se ve `print("Hola")` y `Hola`.
- Código con error (p. ej. `print("Hola"`): se ve el programa y el error en español bajo «Salida», sin colgar la página ni tocar el progreso.
- Código sin salida (p. ej. `x = 1` en un ejercicio cuya plantilla sea `{{codigo}}`): se ve el programa y «(El código se ejecutó sin errores y sin salida)» bajo «Salida».

## 3. Textos visibles nuevos propuestos (requieren aprobación expresa)

| Texto | Dónde se muestra |
| --- | --- |
| `Programa ejecutado` | Etiqueta encima del programa completo, en la Terminal tras `▶ Ejecutar` en Python. |
| `Entrada simulada: <valores>` | Línea entre el programa y la salida, solo si `ejecucion.entrada` tiene valores (p. ej. `Entrada simulada: Madrid`). |
| `Salida` | Etiqueta encima de la salida, del error o del mensaje de ejecución sin salida. |

Se conservan sin cambios los textos ya aprobados de la Terminal: título `Terminal`, ayuda inicial `Pulsa ▶ Ejecutar para ver la salida de tu código.`, `(El código se ejecutó sin errores y sin salida)`, el mensaje de Lógica `Pulsa Comprobar para ver el resultado de tu respuesta.` y el catálogo de errores del intérprete.

### Ejemplo visual propuesto (ejercicio 2.3)

```text
Programa ejecutado
jugador = "Ana"
print(jugador)

Salida
Ana
```

### Ejemplo con entrada simulada (ejercicio 5.1)

```text
Programa ejecutado
ciudad = input()
print(ciudad)

Entrada simulada: Madrid

Salida
Madrid
```

El título del panel («Terminal») y la ayuda inicial no cambian; los ejemplos muestran solo el contenido que sustituye a la salida actual.

## 4. Comportamiento y accesibilidad

- Cada nueva pulsación de `▶ Ejecutar` sustituye el contenido anterior (programa, entrada simulada y salida) por el de la nueva ejecución.
- «Reiniciar» vuelve a dejar la Terminal con el mensaje de ayuda inicial (como hasta ahora).
- «Comprobar» en Python no modifica la Terminal (el acierto/aviso sigue en el bloque de feedback); en Lógica, la Terminal mantiene su comportamiento actual.
- El panel conserva `role="status"`, `aria-live="polite"` y `aria-atomic="true"`: al ejecutar se anuncia el programa y la salida. Las etiquetas son texto real (no decorativo).
- El bloque del programa usa monoespaciado, conserva espacios y saltos y, si una línea es más ancha que el panel, hace scroll horizontal dentro de la Terminal sin generar scroll horizontal en la página (320 px incluidos). Contraste AA.
- No hay controles nuevos ni atajos nuevos; el editor no cambia.

## 5. Impacto técnico y pruebas

- `js/app.js`: `ejecutarPythonActual()` ya construye `programa`; se pasa junto con `entrada` a `mostrarResultadoPython()`, que pinta el bloque «Programa ejecutado» + «Entrada simulada» + «Salida». `js/python.js`, `js/editor.js`, `js/logica.js`, `contenido.json`, `index.html` y las reglas de corrección no cambian.
- `styles.css`: estilos del bloque de programa, etiquetas y entrada simulada dentro de `.terminal` (monoespaciado, scroll interno, contraste AA).
- `tests/interfaz.test.js`: pruebas de regresión escritas antes del código para el orden programa → entrada simulada → salida, las tres etiquetas y el mensaje de ejecución sin salida.
- `tests/python.test.js` y `tests/contenido.test.js`: sin cambios (el intérprete y las plantillas no se tocan).
- `sw.js`: la caché sube a `maxcode-1.4.0` si esta enmienda se implementa junto con la spec 004 (o a `maxcode-1.3.2` si se implementa sola), con las mismas 15 entradas.
- `README.md`, `docs/pruebas.md`, `MEMORY.md` y `tasks.md` (nueva tarea) se actualizan al implementarla.

## 6. Fuera de alcance

- Mostrar la plantilla en el editor, hacerla editable o cambiar su contenido.
- Cambiar el intérprete, las plantillas, las entradas simuladas, las salidas o los textos aprobados de `contenido.json`.
- Terminal interactiva con entrada en vivo, depurador o traza paso a paso.
- Cambiar el comportamiento de Lógica.

## 7. Autoría y revisión

El enfoque (mostrar programa, salida y entrada simulada) fue elegido por el autor el 18/12/2026. La enmienda completa, incluidos los textos de la sección 3 (`Programa ejecutado`, `Salida`, `Entrada simulada: <valores>`) y el formato de la sección 2, fue **aprobada explícitamente por el autor el 18/12/2026**. Se implementa como T26 de la spec 003.
