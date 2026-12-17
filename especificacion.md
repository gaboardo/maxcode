# Especificación — Maxcode: página web para aprender a programar con lecciones cortas

> Primera pasada de producto (skill `inicia-tu-proyecto`). Estado: **aprobada** (17/12/2026).
> El detalle formal de requisitos y criterios de aceptación vive en [`specs/001-lecciones-cortas/spec.md`](specs/001-lecciones-cortas/spec.md).
>
> **Nombre:** Maxcode. **Estilo visual de la primera versión:** minimalista (más estilos a explorar más adelante).

## Propósito

Página web para principiantes que quieren aprender a programar practicando unos minutos al día. Ofrece lecciones cortas con explicación breve, ejemplo y ejercicios que se corrigen solos; guarda el avance en el navegador para que el usuario vea cuánto lleva.

La primera versión incluye un curso completo, **Lógica de programación**, que enseña lógica sin un lenguaje concreto (sin sintaxis de Python, JavaScript u otro). Los datos y la pantalla admiten varios cursos por lenguaje; en la v1 solo existe el curso de lógica.

## Usuarios

- Personas que empiezan desde cero.
- La usan desde el celular o la computadora en sesiones de 10 a 15 minutos.
- No crean cuenta ni instalan nada.

## Alcance de la primera versión

1. Pantalla de inicio con los cursos disponibles (v1: «Lógica de programación»), su porcentaje de avance y la lista de lecciones de cada uno con cuáles están completadas.
2. Página de lección con una explicación corta y un ejemplo.
3. Ejercicio con campo de respuesta, botón "Comprobar" y mensaje de acierto o de error (con una pista si falla).
4. Progreso guardado en el navegador (localStorage).
5. Porcentaje de avance por curso.

**Curso de la v1:** «Lógica de programación» con 8 lecciones (algoritmos, variables, operadores, decisiones, condiciones compuestas, bucles, listas y funciones) y 3 ejercicios por lección (24 ejercicios). Contenido aprobado en `specs/001-lecciones-cortas/contenido.md`.

**Fuera de la primera versión:** la racha de días practicando queda como trabajo futuro (decisión confirmada); se documentará en el README.

## Qué queda para después

Cuentas de usuario, cursos de lenguajes adicionales (la estructura queda lista para agregarlos como JSON), ejecución de código real en el navegador, ranking, modo oscuro y otros estilos visuales, servidor/base de datos/sincronización y racha de días practicando. Se listarán en el README como trabajo futuro.

## Flujo principal (entrada → proceso → salida)

1. **Entrada:** el usuario abre la página y elige una lección.
2. **Proceso:** lee la explicación y el ejemplo; escribe su respuesta en un ejercicio y pulsa "Comprobar". El sistema compara la respuesta con la respuesta correcta según la regla de comparación indicada para ese ejercicio.
3. **Salida:** recibe mensaje de acierto o de error con pista; si acierta, el ejercicio y la lección se marcan como resueltos; el progreso se guarda y el porcentaje de avance se actualiza.

## Reglas del proyecto

- **Regla de comparación:** **confirmado** que cada ejercicio indica su propia regla. Catálogo aprobado: `texto` (ignora mayúsculas y espacios sobrantes, distingue tildes), `expresion` (quita espacios e ignora mayúsculas) y `numero` (compara valor numérico: 5 = 5.0 = 05). Detalle en `specs/001-lecciones-cortas/spec.md`.
- **Lección completada:** cuando todos sus ejercicios están resueltos (3).
- **Porcentaje de avance:** lecciones completadas del curso / total de lecciones del curso.
- **Campo vacío:** muestra un aviso y no cuenta como acierto; los reintentos están permitidos siempre.

## Datos y contenido aprobado

- **Contenido:** 8 lecciones con 3 ejercicios cada una (24 ejercicios) en `specs/001-lecciones-cortas/contenido.md`, redactado con ayuda de IA y aprobado por el autor.
- **Mensajes:** mensajes de acierto, error, campo vacío y prefijo de pista en el mismo archivo; aprobados.

## Decisiones confirmadas

- Nombre: **Maxcode**. Estilo visual de la primera versión: **minimalista**; probar más estilos queda como trabajo futuro.
- Curso y lenguaje de la v1: **Lógica de programación** (lógica sin lenguaje concreto), 8 lecciones × 3 ejercicios.
- Multi-curso: los datos y la pantalla admiten varios cursos; la v1 incluye solo el curso de lógica; otros cursos de lenguajes quedan como JSON a futuro.
- Regla de comparación: cada ejercicio declara su propia regla; catálogo aprobado: `texto`, `expresion`, `numero`.
- Contenido: redactado con ayuda de IA, revisado y aprobado por el autor antes de usarlo.
- Racha de días practicando: fuera de la primera versión, como trabajo futuro en el README.
- HTML, CSS y JavaScript puros; sin servidor, sin cuentas.
- La página no ejecuta el código del usuario: solo compara su respuesta con la correcta.
- El contenido de los cursos y lecciones va en un archivo JSON aparte, separado de la lógica.
- La lógica de corrección y de progreso va separada de la interfaz para poder probarla.
- Debe verse bien en celular y funcionar sin conexión una vez cargada.
- Se publica en local o con GitHub Pages, en un repositorio que incluya README y la especificación.
- No se reutiliza código, diseño ni textos de la beta `clon-app` ni de Codedex.

## Criterios de aceptación

- Abrir la página muestra el curso «Lógica de programación» con sus 8 lecciones en orden, su estado (completada o no) y su % de avance.
- Entrar a una lección muestra explicación, ejemplo y sus 3 ejercicios con campo y botón "Comprobar".
- Respuesta correcta → mensaje de acierto y ejercicio resuelto.
- Respuesta incorrecta → mensaje de error + pista y posibilidad de reintentar.
- Todos los ejercicios resueltos → lección completada y porcentaje de avance actualizado.
- Recargar la página conserva el progreso.
- Las reglas de comparación aprobadas (`texto`, `expresion`, `numero`) se cumplen en sus casos de prueba.
- Un JSON de prueba con dos cursos se lista correctamente y calcula el avance por separado.
- El detalle completo de casos está en `specs/001-lecciones-cortas/spec.md`.
