# Contenido 002 — Curso «Python básico» (10 lecciones × 3 ejercicios)

Estado: **aprobado por el autor** (18/12/2026)

Reglas aplicadas a todo el curso:

- Cada ejercicio pide escribir **una línea de Python real** con la regla `codigo` (sensible a mayúsculas; los espacios alrededor de operadores, paréntesis y comas no importan; el contenido entre comillas es exacto).
- Todos los ejercicios usan **comillas dobles** para los textos (así la respuesta es única y determinista).
- Progresión pedagógica por lección: ejercicio 1 = **reconocer/elegir**, ejercicio 2 = **modificar**, ejercicio 3 = **escribir desde cero**.
- Los ids de lección llevan el prefijo `py-` para no chocar con los del curso de lógica.

---

## Lección 1 — `py-print` · Tu primer programa

**Descripción:** muestra mensajes en pantalla con la función `print()`.

**Explicación:** `print()` muestra algo en la pantalla. Lo que quieres mostrar va entre paréntesis y, si es texto (un string), entre comillas dobles. Todo se escribe en minúsculas: Python distingue `print` de `Print`.

**Ejemplo:**
```python
print("Hola Mundo")
print('Mi primera línea')
```

| id | Enunciado | Respuesta correcta | Pista |
| --- | --- | --- | --- |
| 1.1 | ¿Cuál de estas líneas muestra `Hola` en pantalla? Escríbela tal cual: A) `print("Hola")` B) `print(Hola)` C) `Print("Hola")` | `print("Hola")` | La opción B no tiene comillas y la C usa mayúscula en print; en Python eso es un error. |
| 1.2 | La línea `print("Adiós")` muestra Adiós. Escribe la misma línea pero para mostrar `Python`. | `print("Python")` | Cambia solo el texto entre comillas: `print("Python")`. |
| 1.3 | Escribe desde cero la línea que muestra el mensaje `Hola Mundo` en pantalla. | `print("Hola Mundo")` | Empieza con `print(`, luego el texto entre comillas dobles, y cierra el paréntesis. |

---

## Lección 2 — `py-variables` · Variables

**Descripción:** guarda datos con nombres para usarlos después.

**Explicación:** una variable guarda un dato con un nombre para usarlo más adelante. Se asigna con un solo signo `=` (el doble `==` sirve para comparar). El nombre va a la izquierda y el valor a la derecha.

**Ejemplo:**
```python
edad = 15
nombre = "Lucía"
print(nombre)
```

| id | Enunciado | Respuesta correcta | Pista |
| --- | --- | --- | --- |
| 2.1 | ¿Qué línea guarda el número 7 en la variable `puntaje`? Escríbela tal cual: A) `puntaje == 7` B) `puntaje = 7` C) `7 = puntaje` | `puntaje = 7` | Para guardar se usa un solo `=`, y el nombre de la variable va primero. |
| 2.2 | Ya tienes `nivel = 3`. Escribe la línea que guarda 10 en `nivel`. | `nivel = 10` | Es una reasignación: el mismo nombre, otro valor: `nivel = 10`. |
| 2.3 | Guarda el nombre Ana en la variable `jugador` como texto (con comillas dobles). | `jugador = "Ana"` | El texto va entre comillas dobles: `jugador = "Ana"`. |

---

## Lección 3 — `py-numeros` · Números y operaciones

**Descripción:** calcula con `+`, `-`, `*`, `/`, `//` y `%`.

**Explicación:** Python calcula con `+` (suma), `-` (resta), `*` (multiplicación), `/` (división con decimales), `//` (división entera, sin decimales) y `%` (resto de la división). Los paréntesis se calculan primero.

**Ejemplo:**
```python
print(7 + 3)   # 10
print(7 / 2)   # 3.5
print(7 // 2)  # 3
print(7 % 2)   # 1
```

| id | Enunciado | Respuesta correcta | Pista |
| --- | --- | --- | --- |
| 3.1 | ¿Qué línea muestra el resto de dividir 10 entre 3? Escríbela tal cual: A) `print(10 / 3)` B) `print(10 % 3)` C) `print(10 // 3)` | `print(10 % 3)` | El resto se calcula con el signo `%`; la división entera es `//` y la normal es `/`. |
| 3.2 | El código `print(2 * 3)` muestra 6. Escríbelo para mostrar el resultado de multiplicar por 4 la suma de 2 + 3 (usa paréntesis). | `print((2 + 3) * 4)` | Primero la suma entre paréntesis: `(2 + 3)`, y después `* 4`. |
| 3.3 | Escribe la línea que muestra el resultado de dividir 100 entre 4 con división entera. | `print(100 // 4)` | La división entera usa doble barra: `100 // 4` dentro de `print()`. |

---

## Lección 4 — `py-strings` · Trabajar con strings

**Descripción:** une y repite textos; mide su largo con `len()`.

**Explicación:** los strings se pueden unir con `+` (concatenar) y repetir con `*`. La función `len()` devuelve cuántos caracteres tiene un texto. Todo lo que va entre comillas es texto, aunque parezca un número.

**Ejemplo:**
```python
saludo = "Hola"
print(saludo + " Ana")   # Hola Ana
print(len(saludo))       # 4
```

| id | Enunciado | Respuesta correcta | Pista |
| --- | --- | --- | --- |
| 4.1 | ¿Qué línea muestra `Python2026`? Escríbela tal cual: A) `print("Python" + 2026)` B) `print("Python" + "2026")` C) `print(Python2026)` | `print("Python" + "2026")` | Para unir dos strings, ambos deben ir entre comillas. |
| 4.2 | Escribe la línea que muestra `Hola` repetido 3 veces seguidas (usa el asterisco). | `print("Hola" * 3)` | Repetir un texto usa `*` con la cantidad después del string: `"Hola" * 3`. |
| 4.3 | Escribe la línea que muestra la cantidad de letras de la variable `nombre` usando `len`. | `print(len(nombre))` | La función `len()` va dentro de `print()`: `print(len(nombre))`. |

---

## Lección 5 — `py-input` · Entrada del usuario

**Descripción:** pregunta datos con `input()` y conviértelos con `int()`.

**Explicación:** `input()` pregunta algo al usuario y devuelve siempre un texto. Si necesitas un número entero, envuélvelo con `int(...)`. Lo que escribes entre paréntesis de `input()` es el mensaje de la pregunta.

**Ejemplo:**
```python
nombre = input("¿Cómo te llamas? ")
edad = int(input("¿Tu edad? "))
```

| id | Enunciado | Respuesta correcta | Pista |
| --- | --- | --- | --- |
| 5.1 | ¿Qué línea guarda lo que el usuario escriba en la variable `ciudad`? Escríbela tal cual: A) `ciudad = input()` B) `ciudad = input` C) `input = ciudad()` | `ciudad = input()` | `input` es una función: necesita paréntesis, y el resultado se guarda con `=`. |
| 5.2 | La línea `apellidos = input()` guarda texto. Escríbela para guardar un número entero en la variable `anios` (usa `int`). | `anios = int(input())` | Envuelve `input()` con `int(...)`: `int(input())`. |
| 5.3 | Escribe la línea que hace la pregunta `¿Cómo te llamas? ` (con espacio final) y guarda la respuesta en la variable `nombre`. | `nombre = input("¿Cómo te llamas? ")` | La pregunta completa va entre comillas dobles dentro de `input()`, con su espacio final antes de la comilla de cierre. |

---

## Lección 6 — `py-condicionales` · Decisiones con if/else

**Descripción:** elige un camino según una condición escrita en la línea `if`.

**Explicación:** una decisión usa la palabra `if` seguida de una condición y dos puntos `:`. Lo que se ejecuta va con sangría en las líneas siguientes; `else:` cubre el camino contrario. En este curso escribes solo la línea de control.

**Ejemplo:**
```python
if edad >= 18:
    print("Puedes entrar")
else:
    print("No puedes entrar")
```

| id | Enunciado | Respuesta correcta | Pista |
| --- | --- | --- | --- |
| 6.1 | Completa la línea de control que verifica si `edad` es mayor o igual que 18: `if edad ___ 18:` (escribe la línea completa). | `if edad >= 18:` | «Mayor o igual» se escribe `>=`, y la línea termina en dos puntos. |
| 6.2 | El código `if nota > 11:` deja fuera al que sacó exactamente 11. Escríbela con el operador correcto para incluir el 11. | `if nota >= 11:` | «11 o más» se escribe `>=`, no `>`. |
| 6.3 | Escribe la línea de control que se cumple cuando `puntos` es menor que 10. | `if puntos < 10:` | Empieza con `if`, la condición `puntos < 10` y cierra con dos puntos. |

---

## Lección 7 — `py-logicos` · Comparaciones y lógicos

**Descripción:** compara valores y combina condiciones con `and`, `or` y `not`.

**Explicación:** para comparar usa `==` (igual), `!=` (distinto), `>`, `<`, `>=`, `<=`. La palabra `and` exige que todo se cumpla; `or` basta con uno; `not` invierte. Ojo: `=` guarda datos, `==` compara.

**Ejemplo:**
```python
if edad >= 18 and entrada == "si":
    print("Pasa")
```

| id | Enunciado | Respuesta correcta | Pista |
| --- | --- | --- | --- |
| 7.1 | Escribe la línea de control que comprueba si la variable `clave` es igual al texto `123` (con comillas dobles). | `if clave == "123":` | Para comparar usa el doble signo `==` y el texto entre comillas: `clave == "123"`. |
| 7.2 | El código `if nombre != "Ana":` deja pasar a todos menos a Ana. Escribe la línea que deja pasar **solo** a Ana. | `if nombre == "Ana":` | Cambia `!=` (distinto) por `==` (igual). |
| 7.3 | Escribe la línea de control que se cumple cuando `nota` es 11 o más **y** la variable `asistio` es verdadera (usa `and`, sin comparar `asistio`). | `if nota >= 11 and asistio:` | Une las dos condiciones con `and`; la variable verdadera se pone tal cual, sin `==`. |

---

## Lección 8 — `py-bucles` · Bucles for

**Descripción:** repite acciones n veces con `for` y `range()`.

**Explicación:** el bucle `for i in range(n):` repite un bloque `n` veces. `range(n)` genera los números desde 0 hasta n-1. La línea de control termina en dos puntos y lo que se repite va con sangría.

**Ejemplo:**
```python
for i in range(5):
    print(i)   # 0, 1, 2, 3, 4
```

| id | Enunciado | Respuesta correcta | Pista |
| --- | --- | --- | --- |
| 8.1 | Completa la línea que repite un bloque 4 veces: `for i in ______:` (escribe la línea completa). | `for i in range(4):` | Dentro de `range()` va la cantidad de repeticiones: `range(4)`. |
| 8.2 | El bucle `for i in range(3):` se repite 3 veces. Escribe la línea para que se repita 10 veces. | `for i in range(10):` | Cambia el número dentro de `range`: `range(10)`. |
| 8.3 | Escribe la línea que repite un bloque 25 veces. | `for i in range(25):` | La estructura es `for i in range(cantidad):` con la cantidad entre paréntesis. |

---

## Lección 9 — `py-listas` · Listas

**Descripción:** guarda varios valores en orden; usa índices, `append` y `len`.

**Explicación:** una lista guarda varios valores entre corchetes y separados por comas. El primer elemento está en la posición 0. `lista.append(valor)` agrega al final y `len(lista)` cuenta cuántos hay.

**Ejemplo:**
```python
frutas = ["manzana", "pera", "uva"]
print(frutas[0])       # manzana
frutas.append("kiwi")
print(len(frutas))     # 4
```

| id | Enunciado | Respuesta correcta | Pista |
| --- | --- | --- | --- |
| 9.1 | ¿Qué línea crea una lista vacía llamada `colores`? Escríbela tal cual: A) `colores = []` B) `colores = ()` C) `colores = ""` | `colores = []` | Una lista vacía son solo corchetes, sin nada dentro. |
| 9.2 | La lista `numeros = [1, 2, 3]`. Escribe la línea que agrega el 4 al final de la lista. | `numeros.append(4)` | El método `append` va con punto después del nombre: `numeros.append(4)`. |
| 9.3 | Escribe la línea que muestra cuántos elementos tiene la lista `dias` usando `len`. | `print(len(dias))` | La lista va dentro de `len()` y todo dentro de `print()`. |

---

## Lección 10 — `py-funciones` · Funciones

**Descripción:** define bloques reutilizables con `def` y `return`.

**Explicación:** la palabra `def` crea una función con un nombre y sus parámetros entre paréntesis, terminando en dos puntos. La palabra `return` devuelve un resultado. Las líneas internas van con sangría.

**Ejemplo:**
```python
def doble(numero):
    return numero * 2

print(doble(5))   # 10
```

| id | Enunciado | Respuesta correcta | Pista |
| --- | --- | --- | --- |
| 10.1 | ¿Qué línea define la función `saludar` sin parámetros? Escríbela tal cual: A) `function saludar():` B) `def saludar():` C) `def saludar()` | `def saludar():` | Python usa `def` (no `function`) y la línea termina en dos puntos. |
| 10.2 | Ya tienes `def triple(numero):`. Escribe su línea `return` para que devuelva el número multiplicado por 3. | `return numero * 3` | El `return` va seguido de la operación: `numero * 3`. |
| 10.3 | Escribe la línea que define la función `area` con los parámetros `base` y `altura`. | `def area(base, altura):` | Los parámetros van entre paréntesis separados por coma, y la línea cierra con dos puntos. |

---

## Registro de decisiones de contenido

- 10 lecciones × 3 ejercicios = **30 ejercicios**, todos con `comparacion: "codigo"` y de una sola línea.
- El ejercicio 5.3 incluye el texto de la pregunta exacto (con espacio final) para que la respuesta sea determinista.
- El ejercicio 7.3 usa la variable verdadera sin comparar (`asistio`), que es la forma pitónica, y la pista lo aclara.
- Las pistas muestran siempre la forma canónica con espacios (`puntaje = 7`), aunque variantes de espacios también cuenten como acierto.
- Nombres de variables en español y sin tildes (`anios`) para evitar confusión con el teclado.