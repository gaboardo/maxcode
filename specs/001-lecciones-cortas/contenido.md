# Contenido aprobado — Curso de Lógica de programación

> Estado: **aprobado por el autor** (17/12/2026). Redactado con ayuda de IA y revisado por el autor.
> Curso de la primera versión: **Lógica de programación** (sin lenguaje concreto). 8 lecciones, 3 ejercicios por lección (24 ejercicios en total).

## Mensajes generales propuestos

- **Acierto:** "¡Correcto! Muy bien."
- **Error:** "Aún no es correcto. Lee la pista e inténtalo de nuevo."
- **Campo vacío:** "Escribe una respuesta antes de comprobar."
- **Prefijo de pista:** "Pista: "

Los mensajes de acierto y error son generales; la pista es propia de cada ejercicio.

## Lección 1 — Algoritmos y secuencia (id: `algoritmos`)

**Explicación:** Un algoritmo es una lista de pasos ordenados para resolver un problema. Cada paso debe ser claro y el orden importa: si cambias los pasos de lugar, el resultado puede ser distinto.

**Ejemplo:** Para preparar un vaso de agua con limón: 1) Llena el vaso de agua. 2) Corta el limón. 3) Exprime el limón en el vaso. 4) Revuelve.

### Ejercicio 1.1

- **Enunciado:** Ordena los pasos para calcular el doble de un número. Escribe solo las letras en orden: (A) Muestra el resultado, (B) Toma un número, (C) Multiplícalo por 2.
- **Respuesta correcta:** `BCA`
- **Regla de comparación:** `expresion`
- **Pista:** Primero necesitas un número; después operas con él y al final muestras el resultado.

### Ejercicio 1.2

- **Enunciado:** Sigue el algoritmo: 1) Toma 4. 2) Súmale 3. 3) Multiplica el resultado por 2. ¿Cuál es el resultado final?
- **Respuesta correcta:** `14`
- **Regla de comparación:** `numero`
- **Pista:** Primero suma 4 + 3; después multiplica ese resultado por 2.

### Ejercicio 1.3

- **Enunciado:** Sigue el algoritmo: 1) Toma 10. 2) Réstale 6. 3) Multiplica el resultado por 3. ¿Cuál es el resultado final?
- **Respuesta correcta:** `12`
- **Regla de comparación:** `numero`
- **Pista:** Primero resta 10 - 6; después multiplica ese resultado por 3.

## Lección 2 — Variables y tipos de datos (id: `variables`)

**Explicación:** Una variable es un nombre que guarda un dato para usarlo más adelante. Los datos básicos son números, textos (entre comillas) y valores de verdad: verdadero o falso (también llamados booleanos).

**Ejemplo:** edad = 25 guarda el número 25 en la variable edad. nombre = "Ana" guarda un texto. activo = verdadero guarda un valor de verdad.

### Ejercicio 2.1

- **Enunciado:** Escribe una asignación que guarde el número 7 en una variable llamada `puntos`.
- **Respuesta correcta:** `puntos = 7`
- **Regla de comparación:** `expresion`
- **Pista:** Escribe el nombre de la variable, el signo = y el número 7.

### Ejercicio 2.2

- **Enunciado:** ¿Qué tipo de dato es `"hola"`? Responde con una palabra: número, texto o booleano.
- **Respuesta correcta:** `texto`
- **Regla de comparación:** `texto`
- **Pista:** Está entre comillas: representa palabras, no un número ni verdadero/falso.

### Ejercicio 2.3

- **Enunciado:** Si base = 4 y resultado = base + 2, ¿qué valor guarda la variable resultado?
- **Respuesta correcta:** `6`
- **Regla de comparación:** `numero`
- **Pista:** resultado suma 2 al valor que ya tenía base.

## Lección 3 — Operadores y expresiones (id: `operadores`)

**Explicación:** Una expresión combina números y operadores como + (suma), - (resta), * (multiplicación) y / (división). Primero se resuelven la multiplicación y la división, y después las sumas y las restas. Los paréntesis mandan: lo que está dentro se calcula primero.

**Ejemplo:** 2 + 3 * 4 = 14 porque primero se hace 3 * 4 = 12 y luego 2 + 12 = 14. (2 + 3) * 4 = 20 porque primero se hace el paréntesis.

### Ejercicio 3.1

- **Enunciado:** ¿Cuál es el resultado de 6 + 4 * 2?
- **Respuesta correcta:** `14`
- **Regla de comparación:** `numero`
- **Pista:** Primero resuelve la multiplicación 4 * 2; después suma 6.

### Ejercicio 3.2

- **Enunciado:** ¿Cuál es el resultado de (6 + 4) * 2?
- **Respuesta correcta:** `20`
- **Regla de comparación:** `numero`
- **Pista:** Lo que está entre paréntesis se resuelve primero.

### Ejercicio 3.3

- **Enunciado:** ¿Cuál es el resultado de 20 / 4 + 3?
- **Respuesta correcta:** `8`
- **Regla de comparación:** `numero`
- **Pista:** Primero resuelve la división 20 / 4; después suma 3.

## Lección 4 — Decisiones (id: `decisiones`)

**Explicación:** Una decisión elige entre dos o más caminos según una condición. La condición es una pregunta que se responde con verdadero o falso: si es verdadera se hace una acción; si es falsa se hace otra o ninguna.

**Ejemplo:** SI la temperatura es mayor que 30, usa polo. SI NO, usa casaca. Si la temperatura es 25, la condición es falsa y se usa casaca.

### Ejercicio 4.1

- **Enunciado:** Con edad = 15, ¿la condición «edad es mayor o igual que 18» da verdadero o falso? Responde con una palabra.
- **Respuesta correcta:** `falso`
- **Regla de comparación:** `texto`
- **Pista:** 15 todavía no llega a 18.

### Ejercicio 4.2

- **Enunciado:** ¿Cuál es el menor número entero que hace verdadera la condición «edad es mayor o igual que 18»?
- **Respuesta correcta:** `18`
- **Regla de comparación:** `numero`
- **Pista:** Busca el número exacto donde empieza a cumplirse la condición.

### Ejercicio 4.3

- **Enunciado:** Un algoritmo dice: SI puntos >= 10 ENTONCES muestra «Aprobado»; SI NO, muestra «Sigue practicando». Si puntos = 7, ¿qué mensaje se muestra?
- **Respuesta correcta:** `Sigue practicando`
- **Regla de comparación:** `texto`
- **Pista:** 7 es menor que 10, así que se ejecuta la rama del SI NO.

## Lección 5 — Condiciones compuestas (id: `condiciones`)

**Explicación:** Puedes combinar varias condiciones en una sola. La palabra Y exige que las dos sean verdaderas. La palabra O pide que al menos una sea verdadera. La palabra NO invierte el valor: lo verdadero pasa a falso y lo falso a verdadero.

**Ejemplo:** Si edad es mayor o igual que 18 Y tienes_entrada es verdadero, entonces puedes entrar. Con 20 años y entrada, ambas condiciones son verdaderas y se cumple. Con 15 años, la primera es falsa y la condición completa es falsa.

### Ejercicio 5.1

- **Enunciado:** Si A es verdadero y B es falso, ¿cuánto vale «A Y B»? Responde: verdadero o falso.
- **Respuesta correcta:** `falso`
- **Regla de comparación:** `texto`
- **Pista:** Para que Y sea verdadero, las dos partes deben ser verdaderas.

### Ejercicio 5.2

- **Enunciado:** Si A es verdadero y B es falso, ¿cuánto vale «A O B»? Responde: verdadero o falso.
- **Respuesta correcta:** `verdadero`
- **Regla de comparación:** `texto`
- **Pista:** Con O basta que una de las dos partes sea verdadera.

### Ejercicio 5.3

- **Enunciado:** Si A es verdadero, ¿cuánto vale «NO A»? Responde: verdadero o falso.
- **Respuesta correcta:** `falso`
- **Regla de comparación:** `texto`
- **Pista:** NO cambia el valor por su opuesto.

## Lección 6 — Repetición: bucles (id: `repeticion`)

**Explicación:** Un bucle repite uno o varios pasos varias veces. Puede indicar un número fijo de repeticiones o repetir mientras una condición siga siendo verdadera.

**Ejemplo:** REPETIR 3 VECES: aplaudir. El paso se ejecuta 3 veces. MIENTRAS queden monedas: saca una moneda. El paso se repite hasta que no queden monedas.

### Ejercicio 6.1

- **Enunciado:** Un contador empieza en 0. El bucle dice: REPETIR 4 VECES: suma 2 al contador. ¿Cuánto vale el contador al final?
- **Respuesta correcta:** `8`
- **Regla de comparación:** `numero`
- **Pista:** Empieza en 0 y suma 2 en cada una de las 4 vueltas.

### Ejercicio 6.2

- **Enunciado:** El contador empieza en 1. MIENTRAS el contador sea menor que 4: muestra el contador y súmale 1. ¿Cuántas veces se muestra el contador?
- **Respuesta correcta:** `3`
- **Regla de comparación:** `numero`
- **Pista:** Se muestra mientras el contador vale 1, 2 o 3.

### Ejercicio 6.3

- **Enunciado:** Un contador empieza en 0. MIENTRAS el contador sea menor que 5: suma 1 al contador. ¿Cuántas veces se repite el paso?
- **Respuesta correcta:** `5`
- **Regla de comparación:** `numero`
- **Pista:** Se repite con el contador en 0, 1, 2, 3 y 4; cuando llega a 5 el bucle termina.

## Lección 7 — Listas o colecciones (id: `listas`)

**Explicación:** Una lista guarda varios datos en orden dentro de una sola variable. Cada elemento tiene una posición que empieza a contarse desde 0: el primero está en la posición 0, el segundo en la 1 y así.

**Ejemplo:** frutas = ["manzana", "pera", "uva"]. frutas[0] es "manzana"; frutas[2] es "uva". La lista tiene 3 elementos.

### Ejercicio 7.1

- **Enunciado:** Si colores = ["rojo", "verde", "azul", "negro"], ¿qué color está en la posición 1?
- **Respuesta correcta:** `verde`
- **Regla de comparación:** `texto`
- **Pista:** La posición 0 es el primer elemento; la posición 1 es el segundo.

### Ejercicio 7.2

- **Enunciado:** ¿Cuántos elementos tiene la lista colores = ["rojo", "verde", "azul", "negro"]?
- **Respuesta correcta:** `4`
- **Regla de comparación:** `numero`
- **Pista:** Cuenta cada valor separado por comas entre los corchetes.

### Ejercicio 7.3

- **Enunciado:** Si numeros = [10, 20, 30], ¿cuánto vale numeros[0] + numeros[2]?
- **Respuesta correcta:** `40`
- **Regla de comparación:** `numero`
- **Pista:** numeros[0] es 10 y numeros[2] es 30; después súmalos.

## Lección 8 — Funciones o subalgoritmos (id: `funciones`)

**Explicación:** Una función (o subalgoritmo) es un bloque de pasos con nombre que puedes usar varias veces. Puede recibir datos de entrada (parámetros) y devolver un resultado. Así evitas repetir el mismo procedimiento.

**Ejemplo:** La función doble(numero) devuelve numero * 2. Si llamas a doble(5), el resultado es 10. Si llamas a doble(8), el resultado es 16.

### Ejercicio 8.1

- **Enunciado:** Si la función doble(numero) devuelve numero * 2, ¿cuál es el resultado de doble(9)?
- **Respuesta correcta:** `18`
- **Regla de comparación:** `numero`
- **Pista:** Multiplica 9 por 2.

### Ejercicio 8.2

- **Enunciado:** La función suma(a, b) devuelve a + b. ¿Cuál es el resultado de suma(4, 6)?
- **Respuesta correcta:** `10`
- **Regla de comparación:** `numero`
- **Pista:** Sustituye a por 4 y b por 6; después suma.

### Ejercicio 8.3

- **Enunciado:** La función esPar(numero) devuelve verdadero si el número se puede dividir entre 2 sin que sobre nada, y falso si no. ¿Cuánto devuelve esPar(7)? Responde: verdadero o falso.
- **Respuesta correcta:** `falso`
- **Regla de comparación:** `texto`
- **Pista:** 7 no se puede dividir exactamente entre 2: sobra 1.
