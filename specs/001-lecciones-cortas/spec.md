# Spec 001 — Maxcode: página web de lecciones cortas para aprender a programar

Estado: implementada (aprobada el 17/12/2026; validada el 17/12/2026)

> **Nota de sustitución (18/12/2026):** la experiencia de interfaz de esta spec (inicio con la lista de lecciones, lección con los ejercicios simultáneos en campos de texto y el RNF-3 de «no se ejecuta código del usuario») queda sustituida por la [spec 003](../003-editor-y-navegacion/spec.md), que añade barra lateral fija, inicio compacto, lección tipo editor con terminal y un intérprete Python propio aislado (principio 7 de la constitución enmendado). Siguen vigentes el contenido aprobado, las reglas de comparación, el progreso en `localStorage`, las rutas y el funcionamiento sin conexión.

## Contexto y objetivo

Página web para que una persona que empieza desde cero aprenda a programar practicando unos minutos al día. Cada lección es corta: explicación breve, ejemplo y ejercicios que se corrigen solos. El avance queda guardado en el navegador para que el usuario vea cuánto lleva.

La primera versión incluye un curso completo, **Lógica de programación**, que enseña lógica sin un lenguaje concreto (sin sintaxis de Python, JavaScript u otro). Los datos y la pantalla se organizan desde el inicio para admitir varios cursos por lenguaje; en la v1 solo existe el curso de lógica. Los demás cursos quedan como trabajo futuro (se agregarían como contenido JSON).

Nombre elegido: **Maxcode**. Estilo visual elegido: **Arcade** (inspirado en la cultura 8-bit y el retro-gaming, con acentos pixel y paleta de alto contraste).

Proyecto final de Introducción a la Programación. Esta versión se construye desde cero a partir de esta especificación. La beta en `clon-app` (inspirada en Codedex) solo sirvió como referencia inicial de pantallas y flujos; no se reutiliza código ni diseño de la misma. El diseño actual se basa en el laboratorio de diseño realizado en la Fase 4.

## Usuarios

- Persona principiante sin experiencia previa en programación.
- Estudia desde el celular o la computadora en sesiones de 10 a 15 minutos.
- No crea cuenta ni instala nada.

## Problema

Muchos principiantes abandonan porque los cursos son largos y no ven su avance. Lecciones cortas con ejercicio inmediato y progreso visible facilitan practicar todos los días.

## Historias de usuario

- HU-1. Como principiante, quiero ver los cursos disponibles con su avance y la lista de lecciones de cada uno, para saber dónde estoy y qué sigue.
- HU-2. Como principiante, quiero leer una explicación breve con un ejemplo, para entender el concepto en pocos minutos.
- HU-3. Como principiante, quiero escribir mi respuesta, pulsar "Comprobar" y recibir acierto o error con una pista, para practicar sin esperar a nadie.
- HU-4. Como principiante, quiero que mi avance se guarde en el navegador, para retomar después donde dejé.
- HU-5. Como principiante, quiero ver el porcentaje de avance de cada curso, para notar que estoy progresando.
- HU-6. (Diferida a trabajo futuro, fuera de la primera versión) Como principiante, quiero mantener una racha de días practicando, para motivarme a volver cada día.

## Definiciones

- **Lección**: unidad de contenido con explicación breve, un ejemplo y de 2 a 3 ejercicios.
- **Curso**: conjunto ordenado de lecciones de un mismo tema o lenguaje. La v1 incluye solo el curso **Lógica de programación** (sin lenguaje concreto); la estructura admite varios cursos en los datos.
- **Ejercicio**: pregunta de respuesta corta; el usuario escribe en un campo y el sistema compara con la respuesta correcta. No se ejecuta código.
- **Pista**: texto de apoyo que se muestra cuando la respuesta es incorrecta.
- **Lección completada**: lección con todos sus ejercicios resueltos correctamente.
- **Progreso**: registro local de los ejercicios resueltos.
- **Avance del curso**: lecciones completadas del curso dividido entre el total de lecciones del curso.

## Requisitos funcionales

### Pantalla de inicio

- RF-1: CUANDO el usuario abre la página, EL SISTEMA muestra en la pantalla de inicio los cursos disponibles (en la v1, solo «Lógica de programación»). Por cada curso muestra su nombre, su porcentaje de avance y la lista ordenada de sus lecciones indicando cuáles están completadas y cuáles no.

### Lección y ejercicios

- RF-2: CUANDO el usuario selecciona una lección, EL SISTEMA muestra su explicación corta y un ejemplo.
- RF-3: EL SISTEMA muestra cada ejercicio de la lección con un campo de respuesta y el botón "Comprobar".
- RF-4: CUANDO el usuario pulsa "Comprobar" con una respuesta no vacía, EL SISTEMA compara la respuesta con la respuesta correcta aplicando la regla de comparación indicada para ese ejercicio y muestra un mensaje de acierto si coincide o de error si no coincide.
- RF-5: SI la respuesta no coincide, ENTONCES EL SISTEMA muestra el mensaje de error con la pista del ejercicio y permite volver a intentarlo.
- RF-6: CUANDO la respuesta coincide, EL SISTEMA marca el ejercicio como resuelto y muestra el mensaje de acierto.
- RF-7: CUANDO todos los ejercicios de una lección están resueltos, EL SISTEMA marca la lección como completada.
- RF-8: SI el usuario pulsa "Comprobar" con el campo vacío o solo con espacios, ENTONCES EL SISTEMA muestra un aviso para que escriba una respuesta y no marca el ejercicio como resuelto ni como fallado.
- RF-8b: EL SISTEMA permite volver a intentar la respuesta de un ejercicio incorrecto las veces que el usuario quiera; un error nunca marca el ejercicio como resuelto.
- RF-9: EL SISTEMA permite volver a la pantalla de inicio desde la página de la lección.

### Regla de comparación de respuestas

Decisión confirmada: **cada ejercicio indica su propia regla de comparación**, porque depende de lo que se esté estudiando. El autor eligió esta opción frente a una regla global.

Catálogo aprobado para la primera versión:

- `texto`: recorta espacios al inicio y al final, colapsa espacios repetidos internos y pasa a minúsculas. Diferencia las tildes.
- `expresion`: quita todos los espacios y pasa a minúsculas; compara el resto exactamente (así `puntos = 7`, `puntos=7` y `Puntos = 7` cuentan igual).
- `numero`: convierte ambas respuestas a valor numérico y compara su valor (`5`, `5.0` y `05` cuentan igual). Si alguna no es un número válido, no coincide.

Si una respuesta no cumple la regla del ejercicio, cuenta como incorrecta.

### Progreso y persistencia

- RF-10: CUANDO el usuario resuelve un ejercicio, EL SISTEMA actualiza y guarda el progreso en localStorage.
- RF-11: CUANDO el usuario recarga o vuelve a abrir la página, EL SISTEMA recupera el progreso guardado y muestra las lecciones ya completadas.
- RF-12: EL SISTEMA muestra el avance de cada curso como porcentaje igual a lecciones completadas del curso dividido entre el total de lecciones del curso.
- RF-13: SI no hay progreso guardado o los datos guardados no son válidos, ENTONCES EL SISTEMA muestra el curso sin lecciones completadas y sigue funcionando.

### Racha de días (fuera de la primera versión)

- Decisión confirmada: la racha de días practicando queda como trabajo futuro y se documentará en el README. No se implementa en la primera versión.

## Requisitos no funcionales

- RNF-1: HTML, CSS y JavaScript puros, sin frameworks, librerías ni recursos externos.
- RNF-2: Sin servidor, sin base de datos y sin cuentas de usuario.
- RNF-3: La página no ejecuta el código del usuario: solo compara su respuesta con la correcta.
- RNF-4: El contenido de los cursos y sus lecciones va en un archivo JSON separado de la lógica; el archivo admite varios cursos.
- RNF-5: La lógica de corrección y de progreso va separada de la interfaz y se puede probar sin navegador (en Node).
- RNF-6: Diseño adaptable a celular y computadora.
- RNF-7: Una vez cargada, la página no depende de servicios externos; todo su contenido y recursos son locales.
- RNF-8: Todos los textos de interfaz, mensajes y contenido están en español.

## Datos y contenido

- Lenguaje que se enseña: lógica de programación sin lenguaje concreto (confirmado).
- Curso de la v1: **Lógica de programación**, con **8 lecciones** y **3 ejercicios por lección** (24 ejercicios). Temas: algoritmos, variables, operadores, decisiones, condiciones compuestas, bucles, listas y funciones. Contenido aprobado en `contenido.md`.
- Estructura multi-curso: el JSON guarda una lista de cursos; la v1 trae solo el curso de lógica. Añadir más cursos (por ejemplo, de otros lenguajes) no debe requerir cambiar la lógica de corrección ni la de progreso.
- Mensajes aprobados: acierto, error, campo vacío y prefijo de pista (definidos en `contenido.md`).
- Nombre: **Maxcode** (confirmado). Estilo visual: **Arcade** (aprobado tras laboratorio de diseño en Fase 4).
- Datos guardados: progreso en localStorage (clave y forma se definen en el plan).

## Casos límite

- Respuesta vacía o solo con espacios: RF-8 (aviso, no cuenta como acierto).
- Respuesta con diferencias de espacios, mayúsculas o tildes (cada ejercicio usa su regla: `texto`, `expresion` o `numero`).
- Recargar la página después de resolver ejercicios.
- Progreso guardado inexistente o corrupto.
- Más de un curso en el JSON: cada curso muestra su lista y su porcentaje de avance por separado.
- JavaScript desactivado: aviso estático (opcional, no prioritario).

## Fuera de alcance (primera versión / trabajo futuro del README)

- Cuentas de usuario.
- Cursos de lenguajes adicionales (Python, JavaScript, etc.): la estructura queda lista, pero la v1 solo incluye el curso de lógica. Los demás cursos se agregarían como JSON.
- Ejecución de código real en el navegador.
- Ranking.
- Modo oscuro y estilos visuales alternativos adicionales (la v1 es Arcade).
- Servidor, base de datos o sincronización entre dispositivos.
- Racha de días practicando (confirmado como trabajo futuro).
- Reutilizar código, diseño o textos de la beta `clon-app` o de Codedex.

## Criterios de finalización

- [x] La pantalla de inicio muestra el curso «Lógica de programación» con su % de avance y sus 8 lecciones en orden, indicando cuáles están completadas.
- [x] Cada lección muestra explicación, ejemplo y sus 3 ejercicios.
- [x] "Comprobar" responde según la regla de comparación de cada ejercicio (`texto`, `expresion`, `numero`).
- [x] El error muestra pista y permite reintentar.
- [x] El progreso persiste tras recargar y el % de avance se actualiza.
- [x] Pruebas de lógica en verde con `node --test` (incluye comparación de reglas y cálculo de progreso).
- [x] Prueba con un JSON de ejemplo de dos cursos: ambos se listan y calculan su avance por separado sin cambiar la lógica.
- [x] Al menos una prueba de funcionamiento documentada (qué se probó, esperado, obtenido).
- [x] Contenido propio de las 8 lecciones cargado desde JSON y aprobado por el autor.
- [x] Repositorio con README y especificación; versión desplegada accesible.

## Criterios de aceptación (pruebas)

| Caso | Entrada o acción | Resultado esperado | Estado |
| --- | --- | --- | --- |
| CA-1 | Abrir la página sin progreso | Se ve el curso «Lógica de programación» con sus 8 lecciones en orden, avance 0 % y ninguna completada | Cumple |
| CA-2 | Seleccionar una lección | Se ven explicación, ejemplo y sus 3 ejercicios con campo y botón "Comprobar" | Cumple |
| CA-3 | Escribir la respuesta correcta y pulsar "Comprobar" | Mensaje de acierto; ejercicio marcado como resuelto | Cumple |
| CA-4 | Escribir una respuesta incorrecta y pulsar "Comprobar" | Mensaje de error + pista; el ejercicio no queda resuelto | Cumple |
| CA-5 | Resolver los 3 ejercicios de una lección | La lección aparece completada y el % de avance aumenta | Cumple |
| CA-6 | Recargar la página | El progreso y las lecciones completadas se conservan | Cumple |
| CA-7 | Pulsar "Comprobar" con el campo vacío | Aviso para escribir una respuesta; no cuenta como acierto | Cumple |
| CA-8 | Probar reglas de comparación: `puntos=7` y `Puntos = 7` (`expresion`), `18` y `18.0` (`numero`), `FALSO` y `falso` (`texto`) | Todas esas variantes cuentan como acierto según la regla del ejercicio | Cumple |
| CA-9 | Ver la página a 320 px de ancho | Se puede usar sin desplazamiento horizontal | Cumple |
| CA-10 | Cargar un JSON de prueba con dos cursos | Ambos cursos se listan y cada uno tiene su propio % de avance | Cumple |

## Dudas abiertas

Ninguna. Todas las decisiones fueron confirmadas por el autor el 17/12/2026.

## Decisiones confirmadas

- Nombre: **Maxcode**. Estilo visual: **Arcade** (aprobado tras laboratorio de diseño en Fase 4).
- Lenguaje/curso de la v1: **Lógica de programación** (sin lenguaje concreto), 8 lecciones × 3 ejercicios (24 ejercicios), contenido aprobado.
- Estructura multi-curso: los datos y la pantalla admiten varios cursos por lenguaje; la v1 incluye solo el curso de lógica; otros lenguajes quedan como JSON a futuro.
- Regla de comparación: cada ejercicio declara su propia regla; catálogo aprobado: `texto`, `expresion`, `numero`.
- Lección completada: todos sus ejercicios resueltos. % de avance: lecciones completadas del curso / total de lecciones del curso.
- Campo vacío: aviso y no cuenta como acierto. Reintentos permitidos siempre. Progreso inválido = curso sin completadas.
- Contenido y mensajes: redactados con ayuda de IA, revisados y aprobados por el autor.
- Racha de días: fuera de la primera versión; queda como trabajo futuro en el README.
- Restricciones técnicas: HTML, CSS y JS puros; sin servidor, sin cuentas; contenido en JSON; lógica separada de la interfaz; no se ejecuta código del usuario; progreso en localStorage; publicación local o GitHub Pages.
