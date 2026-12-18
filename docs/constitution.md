# Constitución de Maxcode

> Estado: **aprobada** (17/12/2026); **enmienda del principio 7 aprobada** el 18/12/2026 (spec 003).

Principios innegociables: un cambio que viole alguno no se aprueba, aunque "funcione".

1. **Stack mínimo.** HTML, CSS y JavaScript puros, sin frameworks, librerías, npm, bundler ni recursos externos (CDN, fuentes, APIs). Verificación: no existe `package.json` ni imports/peticiones externas; la carpeta se puede servir como sitio estático.
2. **Spec antes de código.** Cada funcionalidad o cambio de alcance nace en una spec (`specs/NNN-nombre/spec.md`); si falta una decisión, se para y se pregunta antes de avanzar. Verificación: cada requisito implementado se rastrea a una tarea y a su prueba.
3. **Lógica separada de la interfaz.** La corrección de respuestas y el cálculo de progreso viven en funciones puras que reciben datos y devuelven un resultado, sin tocar el DOM ni localStorage. Verificación: esas funciones se ejecutan con `node --test` sin `document`.
4. **Pruebas como puerta.** La lógica se prueba con `node --test`; la interfaz se verifica a mano en el navegador. Verificación: la suite de lógica pasa en verde antes de cerrar cada tarea de lógica.
5. **Datos solo locales.** El progreso vive en localStorage del navegador; sin servidor, sin cuentas y sin envío de datos a terceros. Verificación: cero peticiones de red y claves de almacenamiento documentadas en el plan.
6. **Contenido separado y propio.** Las lecciones y ejercicios viven en un archivo JSON aparte de la lógica; los textos son del autor y no se copian de la beta `clon-app` ni de Codedex. Verificación: la interfaz y la corrección leen el contenido desde ese JSON.
7. **Ejecución aislada y acotada.** La corrección oficial de un ejercicio sigue siendo comparar la respuesta escrita con la respuesta correcta según su regla (`texto`, `expresion`, `numero`, `codigo`). Cuando la lección ofrece «Ejecutar», el código del alumno se interpreta en un intérprete propio escrito en JavaScript puro, sin `eval`, sin `new Function`, sin librerías externas y sin red, con límite de pasos y de salida, y solo para el subconjunto enseñado en el curso.
8. **Español en todo.** Interfaz, mensajes, contenido, documentación y nombres legibles en español. Verificación: no hay textos visibles en inglés.
