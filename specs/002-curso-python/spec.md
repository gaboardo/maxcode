# Spec 002 — Maxcode: segundo curso «Python básico» con regla de código

Estado: aprobada por el autor (18/12/2026)

> **Nota de sustitución (18/12/2026):** la experiencia de interfaz de esta spec (tarjetas de cursos apiladas con listas de lecciones, ejercicios simultáneos y la exclusión de ejecutar Python) queda sustituida por la [spec 003](../003-editor-y-navegacion/spec.md): barra lateral fija, inicio compacto con tarjetas resumen, lección tipo editor con un ejercicio a la vez, terminal e intérprete Python propio aislado («Ejecutar»). Siguen vigentes el contenido aprobado (`contenido-python.md`), la regla `codigo`, las claves y el guardado de progreso, las rutas y el funcionamiento sin conexión; los metadatos técnicos de ejecución se añaden en la spec 003.

## Contexto y objetivo

El proyecto Maxcode ya cumple la spec 001 (curso de lógica sin lenguaje concreto, publicado y validado). Esta segunda especificación añade el **primer curso de un lenguaje real: Python**, para que quien terminó el curso de lógica dé el paso natural a la sintaxis que se escribe en un editor como VS Code.

Cada lección sigue siendo corta: explicación breve, ejemplo con código real y 3 ejercicios que se corrigen solos comparando el texto escrito con la respuesta correcta (la página **no ejecuta** Python: es estática, sin servidor).

## Decisiones ya confirmadas (clarificación, 17/12/2026)

- Lenguaje: **Python** (el autor lo confirmó).
- Navegación: **tarjetas de cursos apiladas** en el inicio, una por curso, cada una con su % de avance y sus lecciones debajo.
- Regla de comparación nueva **`codigo`**: aprobada tal como se define abajo.
- Contenido: redactado con ayuda de IA y revisado/aprobado por el autor antes de implementarse (`contenido-python.md`).
- Diseño pedagógico (cantidad de lecciones y progresión de temas): delegado al asistente con la instrucción de priorizar la calidad de la enseñanza práctica.

## La regla `codigo` (definición exacta)

Imita cómo Python distingue lo importante de lo cosmético:

1. Se recortan los espacios de los extremos de la respuesta.
2. **Fuera de comillas**: se eliminan todos los espacios alrededor de operadores y signos (`=`, `==`, `!=`, `+`, `-`, `*`, `/`, `//`, `%`, `<`, `>`, `<=`, `>=`, `,`, `:`, `(`, `)`, `[`, `]`). Así `x = 1` ≡ `x=1` ≡ `x  =  1`.
3. **Dentro de comillas** (`"..."` o `'...'`): nada se toca. El contenido del string es exacto y sensible.
4. **Sensible a mayúsculas** siempre (Python lo es): `print` ≠ `Print`.
5. Los ejercicios son de **una línea de código** (sin textarea, sin sangría que comparar).

Ejemplos que cuentan como acierto para `respuestaCorrecta: 'x = 1'`:
- `x = 1` ✓ · `x=1` ✓ · `x  =  1` ✓
- `X = 1` ✗ (mayúscula) · `x = 2` ✗ (valor) · `x = '1'` ✗ (comillas)

## Alcance

- Nuevo curso `python` con **10 lecciones × 3 ejercicios (30 ejercicios)**, cada ejercicio pide escribir **una línea de código Python real**.
- Cada ejercicio usa la regla `codigo` con su `respuestaCorrecta` y su `pista`.
- El inicio muestra **todas las tarjetas de curso apiladas**, cada una con nombre, % de avance y sus lecciones.
- El «Tu avance» del hero pasa a ser el **avance global** (lecciones completadas de todos los cursos ÷ total de lecciones de todos los cursos).
- Los ids de lección son únicos entre cursos (`py-…` para Python) y la ruta `#/leccion/<id>` sigue buscando en todos los cursos.
- El service worker pasa a la caché `maxcode-1.2.0` al publicar (contenido nuevo ya cacheado en `contenido.json`).

### Progresión de temas (10 lecciones, 3 ejercicios cada una)

Cada lección: explicación breve, ejemplo con bloque de código real y 3 ejercicios en progresión pedagógica (1: reconocer/completar, 2: modificar, 3: escribir desde cero).

1. **Tu primer programa** — `print()`, cadenas con comillas.
2. **Variables** — asignar y reasignar valores.
3. **Números y operaciones** — `+`, `-`, `*`, `/`, `//`, `%`.
4. **Trabajar con strings** — concatenar, repetir, `len()`.
5. **Entrada del usuario** — `input()` y `int(input())`.
6. **Decisiones con if/else** — escribir la línea de condición.
7. **Comparaciones y lógicos** — `==`, `!=`, `>`, `and`, `or`, `not`.
8. **Bucles for** — `for i in range(n):` (la línea de control).
9. **Listas** — crear, indexar, `append`, `len`.
10. **Funciones** — `def nombre(parametro):` y `return`.

## Requisitos funcionales

- RF-1: `contenido.json` guarda los dos cursos; el nuevo curso `python` cumple la misma estructura que `logica`.
- RF-2: cada ejercicio de Python declara `comparacion: "codigo"`.
- RF-3: el catálogo de reglas queda: `texto`, `expresion`, `numero`, `codigo`.
- RF-4: el inicio lista todos los cursos del JSON, en orden, cada uno con su tarjeta de avance.
- RF-5: el hero muestra el avance global (lecciones completadas totales ÷ lecciones totales).
- RF-6: el progreso de cada curso es independiente (claves `cursoId/leccionId/ejercicioId` ya lo garantizan) y persiste.
- RF-7: la corrección de `codigo` sigue sin ejecutar código: solo normaliza y compara.
- RF-8: los mensajes de la interfaz (acierto, error, vacío, pista) se reutilizan para ambos cursos.

## Requisitos no funcionales

- RNF-1: sin frameworks, librerías, CDNs ni ejecución de código; todo local.
- RNF-2: el diseño del nuevo curso reutiliza el estilo Arcade existente (sin nuevos componentes visuales).
- RNF-3: responsive desde 320 px; el input de código es monoespaciado (ya lo es).
- RNF-4: `node --test` en verde tras cada tarea; los tests existentes no se degradan.

## Casos límite

- Respuesta de código vacía → aviso (RF-8, regla `vacio` ya existente).
- `print("Hola")` con mayúscula distinta o comillas distintas (`"Hugo"` vs `"hugo"`) → incorrecto.
- Espacios de más alrededor de operadores o paréntesis → acierto.
- Un curso sin lecciones no rompe el cálculo global del hero.
- Progreso guardado antes del rediseño/migración sigue siendo válido (la forma de la clave no cambia).

## Fuera de alcance

- Ejecutar Python (navegador o servidor); verificar con un intérprete real.
- Ejercicios multilínea con sangría (requerirían textarea y normalización de indentación).
- Un tercer curso; mostrar más de dos cursos (la estructura lo permite, la UI se probara con dos).
- Tipado avanzado, POO, archivos, módulos externos, entornos virtuales.

## Criterios de aceptación

- CA-11: El inicio muestra las tarjetas de «Lógica de programación» (8 lecciones) y «Python básico» (10 lecciones), cada una con su % y sus lecciones en orden; un curso recién agregado muestra 0 % sin romper al otro.
- CA-12: El hero muestra el avance global correcto (p. ej., con 1 de 8 y 0 de 10: 1 de 18 ≈ 6 %).
- CA-13: Un ejercicio `codigo` acepta variantes de espacios (`x = 1` ≡ `x=1` ≡ `x  =  1`) y rechaza mayúsculas o valores distintos.
- CA-14: Un ejercicio `codigo` rechaza strings distintos (comillas o contenido) aunque el resto coincida.
- CA-15: El progreso de los dos cursos es independiente y persiste tras recargar (completar lecciones de cada curso y verificar).
- CA-16: Tras publicar con caché `maxcode-1.2.0`, el sitio sigue funcionando sin conexión y los textos de la primera visita no cambian.

## Decisiones pendientes de la spec 001 que aquí se concretan

- «Estructura multi-curso: los datos y la pantalla admiten varios cursos» → esta spec concreta el segundo curso y la UI apilada de tarjetas.

## Autoría y revisión

El contenido completo (10 lecciones, 30 ejercicios con respuestas y pistas) se redactará en `contenido-python.md` con ayuda de IA y **el autor lo revisará y aprobará antes de implementarse**, como exige `AGENTS.md`.