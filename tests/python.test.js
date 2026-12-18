'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.join(__dirname, '..');
const RUTA_PYTHON = path.join(RAIZ, 'js', 'python.js');
const CODIGO_PYTHON = fs.existsSync(RUTA_PYTHON) ? fs.readFileSync(RUTA_PYTHON, 'utf8') : '';
const Python = CODIGO_PYTHON ? require(RUTA_PYTHON) : { ejecutar: () => { throw new Error('js/python.js no existe todavía'); } };

function ejecutarOk(codigo, opciones) {
  const resultado = Python.ejecutar(codigo, opciones);
  assert.equal(resultado.error, null, 'No se esperaba error: ' + resultado.error);
  assert.equal(resultado.ok, true);
  return resultado.salida;
}

function ejecutarError(codigo, opciones) {
  const resultado = Python.ejecutar(codigo, opciones);
  assert.equal(resultado.ok, false, 'Se esperaba un error y se obtuvo la salida: ' + JSON.stringify(resultado.salida));
  assert.equal(typeof resultado.error, 'string');
  assert.ok(resultado.error.length > 0);
  return resultado;
}

test('aritmética, precedencia, paréntesis y operadores de división', () => {
  assert.equal(ejecutarOk('print(2 + 3 * 4)'), '14\n');
  assert.equal(ejecutarOk('print((2 + 3) * 4)'), '20\n');
  assert.equal(ejecutarOk('print(2 + 3 * 4 - 5)'), '9\n');
  assert.equal(ejecutarOk('print(7 / 2)'), '3.5\n');
  assert.equal(ejecutarOk('print(6 / 2)'), '3.0\n');
  assert.equal(ejecutarOk('print(7 // 2)'), '3\n');
  assert.equal(ejecutarOk('print(7 % 2)'), '1\n');
  assert.equal(ejecutarOk('print(-7 // 2)'), '-4\n');
  assert.equal(ejecutarOk('print(-7 % 2)'), '1\n');
  assert.equal(ejecutarOk('print(-3 + 5)'), '2\n');
  assert.equal(ejecutarOk('print(1.5 + 2.5)'), '4.0\n');
  assert.equal(ejecutarOk('print(10 % 3)'), '1\n');
  assert.equal(ejecutarOk('print(100 // 4)'), '25\n');
});

test('textos: comillas, escapes, concatenación, repetición y len', () => {
  assert.equal(ejecutarOk('print("Hola")'), 'Hola\n');
  assert.equal(ejecutarOk("print('Mundo')"), 'Mundo\n');
  assert.equal(ejecutarOk('print("A" + "B")'), 'AB\n');
  assert.equal(ejecutarOk('print("A" * 3)'), 'AAA\n');
  assert.equal(ejecutarOk('print(3 * "A")'), 'AAA\n');
  assert.equal(ejecutarOk('print("A" * 0)'), '\n');
  assert.equal(ejecutarOk('print("A" * -2)'), '\n');
  assert.equal(ejecutarOk('print("a\\nb")'), 'a\nb\n');
  assert.equal(ejecutarOk('print("a\\tb")'), 'a\tb\n');
  assert.equal(ejecutarOk('print("dice \\"hola\\"")'), 'dice "hola"\n');
  assert.equal(ejecutarOk('print(len("hola"))'), '4\n');
  assert.equal(ejecutarOk('print("Hola" + " " + "Ana")'), 'Hola Ana\n');
});

test('listas: literales, índices, longitud, append y formato de impresión', () => {
  assert.equal(
    ejecutarOk('lista = [1, 2, 3]\nprint(lista[0])\nprint(lista[-1])\nprint(len(lista))'),
    '1\n3\n3\n'
  );
  assert.equal(
    ejecutarOk('numeros = [1, 2, 3]\nnumeros.append(4)\nprint(numeros)'),
    '[1, 2, 3, 4]\n'
  );
  assert.equal(ejecutarOk('print(["a", "b"])'), "['a', 'b']\n");
  assert.equal(ejecutarOk('print([1, True, None, "x"])'), "[1, True, None, 'x']\n");
  assert.equal(ejecutarOk('vacia = []\nprint(len(vacia))'), '0\n');
  assert.equal(ejecutarOk('print("hola"[1])'), 'o\n');
  assert.equal(
    ejecutarOk('dias = ["lunes", "martes", "miércoles"]\nprint(len(dias))'),
    '3\n'
  );
});

test('variables, reasignación, comentarios y líneas en blanco', () => {
  const codigo = 'nivel = 3 # nivel inicial\n\n# línea de comentario\nnivel = 10\nprint(nivel)\nprint(nivel + 1)';
  assert.equal(ejecutarOk(codigo), '10\n11\n');
  assert.equal(ejecutarOk('x = 1\ny = x\nx = 2\nprint(y)\nprint(x)'), '1\n2\n');
  assert.equal(ejecutarOk('mensaje = "no # es comentario"\nprint(mensaje)'), 'no # es comentario\n');
});

test('print con varios argumentos y formatos de Python', () => {
  assert.equal(ejecutarOk('print(1, "hola", True, False, None)'), '1 hola True False None\n');
  assert.equal(ejecutarOk('print()'), '\n');
  assert.equal(ejecutarOk('print(3.0)'), '3.0\n');
  assert.equal(ejecutarOk('print(-0.5)'), '-0.5\n');
  assert.equal(ejecutarOk('print(True)\nprint(False)\nprint(None)'), 'True\nFalse\nNone\n');
});

test('int y str con números, textos, booleanos y errores', () => {
  assert.equal(ejecutarOk('print(int("20") + 1)'), '21\n');
  assert.equal(ejecutarOk('print(int("  -42 "))'), '-42\n');
  assert.equal(ejecutarOk('print(int(3.7))'), '3\n');
  assert.equal(ejecutarOk('print(int(-3.7))'), '-3\n');
  assert.equal(ejecutarOk('print(str(12) + "!")'), '12!\n');
  assert.equal(ejecutarOk('print(str(3.0))'), '3.0\n');
  assert.equal(ejecutarOk('print(str(True) + str(None))'), 'TrueNone\n');
  assert.equal(ejecutarOk('print(str([1, "a"]))'), "[1, 'a']\n");

  const invalido = ejecutarError('print(int("abc"))');
  assert.match(invalido.error, /^Error de valor: int\(\) no pudo convertir "abc" en un número entero\.$/);
  const tipo = ejecutarError('print(int([1]))');
  assert.match(tipo.error, /^Error de tipo:/);
});

test('input: mensaje, orden de entradas, conversión con int y sin entradas restantes', () => {
  assert.equal(
    ejecutarOk('nombre = input("¿Cómo te llamas? ")\nprint(nombre)', { entrada: ['Lucía'] }),
    '¿Cómo te llamas? Lucía\n'
  );
  assert.equal(
    ejecutarOk('a = input()\nb = input()\nprint(a + "-" + b)', { entrada: ['uno', 'dos'] }),
    'uno-dos\n'
  );
  assert.equal(
    ejecutarOk('anios = int(input())\nprint(anios + 1)', { entrada: ['20'] }),
    '21\n'
  );
  assert.equal(
    ejecutarOk('print("[" + input() + "]")', { entrada: [] }),
    '[]\n'
  );
  assert.equal(
    ejecutarOk('if not False:\n    print("sí")'),
    'sí\n'
  );
});

test('if / elif / else, verdad, lógicos y bloques anidados', () => {
  const plantilla = (nota) =>
    'nota = ' + nota + '\nif nota >= 18:\n    print("A")\nelif nota >= 11:\n    print("B")\nelse:\n    print("C")';
  assert.equal(ejecutarOk(plantilla(20)), 'A\n');
  assert.equal(ejecutarOk(plantilla(18)), 'A\n');
  assert.equal(ejecutarOk(plantilla(12)), 'B\n');
  assert.equal(ejecutarOk(plantilla(11)), 'B\n');
  assert.equal(ejecutarOk(plantilla(9)), 'C\n');

  const edad = 'edad = 18\nif edad >= 18:\n    print("Puedes entrar")\nelse:\n    print("No puedes entrar")';
  assert.equal(ejecutarOk(edad), 'Puedes entrar\n');

  const anidado =
    'edad = 20\nentrada = True\nif edad >= 18:\n    if entrada:\n        print("Pasa")\n    else:\n        print("Sin entrada")\nelse:\n    print("Menor")';
  assert.equal(ejecutarOk(anidado), 'Pasa\n');

  assert.equal(ejecutarOk('print(True and False)\nprint(True or False)\nprint(not False)'), 'False\nTrue\nTrue\n');
  assert.equal(ejecutarOk('print(0 and 5)\nprint("" or "hola")\nprint(0 or 0)'), '0\nhola\n0\n');
  assert.equal(ejecutarOk('if 0:\n    print("no")\nelse:\n    print("sí")'), 'sí\n');
  assert.equal(ejecutarOk('if "":\n    print("no")\nelse:\n    print("sí")'), 'sí\n');
  assert.equal(ejecutarOk('if []:\n    print("no")\nelse:\n    print("sí")'), 'sí\n');
  assert.equal(
    ejecutarOk('nota = 12\nasistio = True\nif nota >= 11 and asistio:\n    print("Cumple")'),
    'Cumple\n'
  );
  assert.equal(ejecutarOk('if 1 < 2 and not (3 == 4):\n    print("ok")'), 'ok\n');
});

test('for con range: 1, 2 y 3 argumentos, acumulador y bucles anidados', () => {
  assert.equal(
    ejecutarOk('total = 0\nfor i in range(4):\n    total = total + 1\nprint(total)'),
    '4\n'
  );
  assert.equal(ejecutarOk('for i in range(3):\n    print(i)'), '0\n1\n2\n');
  assert.equal(ejecutarOk('for i in range(2, 5):\n    print(i)'), '2\n3\n4\n');
  assert.equal(ejecutarOk('for i in range(5, 0, -2):\n    print(i)'), '5\n3\n1\n');
  assert.equal(ejecutarOk('for i in range(3, 3):\n    print(i)\nprint("fin")'), 'fin\n');
  assert.equal(
    ejecutarOk('total = 0\nfor i in range(3):\n    for j in range(2):\n        total = total + 1\nprint(total)'),
    '6\n'
  );
  const noRange = ejecutarError('for x in [1, 2]:\n    print(x)');
  assert.match(noRange.error, /^Error de tipo: for solo puede recorrer un range\(\.\.\.\)\.$/);
});

test('def, parámetros, return, pass, ámbito local y recursión', () => {
  assert.equal(
    ejecutarOk('def doble(numero):\n    return numero * 2\nprint(doble(5))'),
    '10\n'
  );
  assert.equal(
    ejecutarOk('def area(base, altura):\n    return base * altura\nprint(area(3, 4))'),
    '12\n'
  );
  assert.equal(
    ejecutarOk('def saludar():\n    print("Hola")\nsaludar()'),
    'Hola\n'
  );
  assert.equal(
    ejecutarOk('def nada():\n    pass\nprint(nada())'),
    'None\n'
  );
  assert.equal(
    ejecutarOk('x = 1\ndef f():\n    x = 2\n    return x\nprint(f())\nprint(x)'),
    '2\n1\n'
  );
  assert.equal(
    ejecutarOk(
      'def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)\nprint(factorial(5))'
    ),
    '120\n'
  );
  assert.equal(
    ejecutarOk('def mayor(a, b):\n    if a > b:\n        return a\n    else:\n        return b\nprint(mayor(3, 9))'),
    '9\n'
  );
  assert.equal(ejecutarOk('def f():\n    "sin return"\nprint(f())'), 'None\n');

  const aridad = ejecutarError('def f(a):\n    return a\nprint(f())');
  assert.match(aridad.error, /^Error de tipo: la función f espera 1 argumento y recibió 0\.$/);

  const noFuncion = ejecutarError('x = 3\nx()');
  assert.match(noFuncion.error, /^Error de tipo:/);

  const retornoFuera = ejecutarError('return 3');
  assert.equal(retornoFuera.error, "Error de sintaxis: 'return' solo puede usarse dentro de una función.");
});

test('errores de sintaxis e indentación en español', () => {
  const sinDosPuntos = ejecutarError('if True\n    print(1)');
  assert.equal(sinDosPuntos.error, "Error de sintaxis: falta ':' al final de la línea 1.");

  const comillas = ejecutarError('print("hola)');
  assert.equal(comillas.error, 'Error de sintaxis: falta cerrar las comillas en la línea 1.');

  const sinBloque = ejecutarError('if True:\nprint(1)');
  assert.equal(sinBloque.error, 'Error de sintaxis: se esperaba un bloque con sangría después de la línea 1.');

  const sobraSangria = ejecutarError('x = 1\n    y = 2');
  assert.equal(sobraSangria.error, 'Indentación incorrecta: sobra sangría en la línea 2.');

  const sangriaMala = ejecutarError('if True:\n    x = 1\n  y = 2');
  assert.equal(
    sangriaMala.error,
    'Indentación incorrecta: la línea 3 no coincide con ninguna sangría anterior.'
  );

  const elseSuelto = ejecutarError('else:\n    print(1)');
  assert.equal(elseSuelto.error, "Error de sintaxis: 'elif' o 'else' sin un if que lo preceda en la línea 1.");

  const raro = ejecutarError('print(1 $ 2)');
  assert.equal(raro.error, 'Error de sintaxis: no se entiende la línea 1.');

  const sinCerrar = ejecutarError('print(1');
  assert.equal(sinCerrar.error, 'Error de sintaxis: no se entiende la línea 1.');

  const asignacionInvalida = ejecutarError('1 = 2');
  assert.equal(asignacionInvalida.error, 'Error de sintaxis: no se entiende la línea 1.');

  const passSuelto = ejecutarError('for i in range(2):\nprint(i)');
  assert.equal(passSuelto.error, 'Error de sintaxis: se esperaba un bloque con sangría después de la línea 1.');
});

test('errores en tiempo de ejecución en español y salida parcial', () => {
  const nombre = ejecutarError('print(edad)');
  assert.equal(nombre.error, 'Nombre no definido: edad');

  const suma = ejecutarError('print(1 + "a")');
  assert.equal(suma.error, 'Error de tipo: no se puede sumar un número y un texto.');

  const comparar = ejecutarError('print(1 < "a")');
  assert.match(comparar.error, /^Error de tipo: no se pueden comparar un número y un texto\.$/);

  for (const op of ['/', '//', '%']) {
    const div = ejecutarError('print(1 ' + op + ' 0)');
    assert.equal(div.error, 'División entre cero.');
  }

  const indiceLista = ejecutarError('x = [1, 2]\nprint(x[5])');
  assert.equal(indiceLista.error, 'Error de índice: la posición 5 no existe en la lista de 2 elementos.');

  const indiceTexto = ejecutarError('print("hola"[9])');
  assert.equal(indiceTexto.error, 'Error de índice: la posición 9 no existe en el texto de 4 caracteres.');

  const longitud = ejecutarError('print(len(5))');
  assert.equal(longitud.error, 'Error de tipo: len() solo funciona con textos o listas.');

  const append = ejecutarError('x = 3\nx.append(1)');
  assert.equal(append.error, 'Error de tipo: solo las listas tienen el método append.');

  const parcial = ejecutarError('print(1)\nprint(1 / 0)');
  assert.equal(parcial.salida, '1\n');
  assert.equal(parcial.error, 'División entre cero.');

  const desconocida = ejecutarError('print(desconocida(1))');
  assert.equal(desconocida.error, 'Nombre no definido: desconocida');
});

test('límites de pasos, de salida, recursión y aislamiento del entorno', () => {
  const pasos = ejecutarError('for i in range(1000):\n    pass', { maxPasos: 30 });
  assert.equal(pasos.error, 'La ejecución superó el límite permitido.');

  const salida = ejecutarError('print("12345678901")', { maxSalida: 10 });
  assert.equal(salida.error, 'La ejecución superó el límite permitido.');
  assert.equal(salida.salida, '');

  const enorme = ejecutarError('for i in range(1000000):\n    pass');
  assert.equal(enorme.error, 'La ejecución superó el límite permitido.');

  const recursion = ejecutarError('def f():\n    return f()\nprint(f())');
  assert.equal(recursion.error, 'La ejecución superó el límite permitido.');

  const global = ejecutarError('print(globalThis)');
  assert.equal(global.error, 'Nombre no definido: globalThis');

  const documento = ejecutarError('print(document)');
  assert.equal(documento.error, 'Nombre no definido: document');

  assert.doesNotMatch(CODIGO_PYTHON, /\beval\s*\(/);
  assert.doesNotMatch(CODIGO_PYTHON, /new\s+Function\b/);
});

test('cada ejecución es independiente y no muta las opciones recibidas', () => {
  const opciones = { entrada: ['primera'] };
  assert.equal(ejecutarOk('x = input()\nprint(x)', opciones), 'primera\n');
  assert.deepEqual(opciones, { entrada: ['primera'] });
  assert.equal(ejecutarOk('print("Hola")'), 'Hola\n');
  const sinDefinir = Python.ejecutar('print(x)');
  assert.equal(sinDefinir.ok, false);
  assert.equal(sinDefinir.error, 'Nombre no definido: x');
  assert.equal(ejecutarOk('print(1 + 1)'), '2\n');
});

test('el código no es un string o está vacío no rompe el intérprete', () => {
  assert.deepEqual(Python.ejecutar(''), { ok: true, salida: '', error: null });
  assert.deepEqual(Python.ejecutar('   \n# solo comentario\n'), { ok: true, salida: '', error: null });
  assert.deepEqual(Python.ejecutar(null), { ok: true, salida: '', error: null });
  assert.deepEqual(Python.ejecutar(undefined), { ok: true, salida: '', error: null });
});

test('las 30 ejecuciones de contenido.json producen la salida aprobada con la respuesta correcta', () => {
  const datos = JSON.parse(fs.readFileSync(path.join(RAIZ, 'contenido.json'), 'utf8'));
  const curso = datos.cursos.find((c) => c.id === 'python');
  assert.ok(curso, 'Debe existir el curso de Python');
  let total = 0;

  for (const leccion of curso.lecciones) {
    for (const ejercicio of leccion.ejercicios) {
      const clave = leccion.id + '/' + ejercicio.id;
      assert.ok(ejercicio.ejecucion, 'Falta ejecucion en ' + clave);
      const programa = ejercicio.ejecucion.plantilla.split('{{codigo}}').join(ejercicio.respuestaCorrecta);
      const resultado = Python.ejecutar(programa, { entrada: ejercicio.ejecucion.entrada || [] });
      assert.equal(resultado.ok, true, clave + ': ' + resultado.error);
      assert.equal(resultado.error, null, clave);
      assert.equal(resultado.salida, ejercicio.ejecucion.salida, clave);
      total++;
    }
  }

  assert.equal(total, 30);
});
