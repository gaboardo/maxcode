'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.join(__dirname, '..');
const RUTA_JSON = path.join(RAIZ, 'contenido.json');
const RUTA_MD_LOGICA = path.join(RAIZ, 'specs', '001-lecciones-cortas', 'contenido.md');
const RUTA_MD_PYTHON = path.join(RAIZ, 'specs', '002-curso-python', 'contenido-python.md');

const REGLAS_APROBADAS = ['texto', 'expresion', 'numero', 'codigo'];
const IDS_LECCIONES_LOGICA = [
  'algoritmos',
  'variables',
  'operadores',
  'decisiones',
  'condiciones',
  'repeticion',
  'listas',
  'funciones',
];
const IDS_LECCIONES_PYTHON = [
  'py-print',
  'py-variables',
  'py-numeros',
  'py-strings',
  'py-input',
  'py-condicionales',
  'py-logicos',
  'py-bucles',
  'py-listas',
  'py-funciones',
];

function capturar(texto, regex, nombre, archivo) {
  const coincidencia = texto.match(regex);
  if (!coincidencia) {
    throw new Error('No se encontró "' + nombre + '" en ' + archivo);
  }
  return coincidencia[1];
}

function limpiarEnfasis(texto) {
  return texto.replace(/\*\*([^*]+)\*\*/g, '$1');
}

function parsearContenidoLogica(md) {
  const mensajes = {
    acierto: capturar(md, /^- \*\*Acierto:\*\* "(.+)"$/m, 'acierto', 'contenido.md'),
    error: capturar(md, /^- \*\*Error:\*\* "(.+)"$/m, 'error', 'contenido.md'),
    vacio: capturar(md, /^- \*\*Campo vacío:\*\* "(.+)"$/m, 'vacio', 'contenido.md'),
    prefijoPista: capturar(md, /^- \*\*Prefijo de pista:\*\* "(.+)"$/m, 'prefijoPista', 'contenido.md'),
  };

  const regexLeccion = /^## Lección (\d+) — (.+?) \(id: `([^`]+)`\)$/gm;
  const encabezados = [...md.matchAll(regexLeccion)];

  const lecciones = encabezados.map((encabezado, indice) => {
    const inicio = encabezado.index + encabezado[0].length;
    const fin = indice + 1 < encabezados.length ? encabezados[indice + 1].index : md.length;
    const bloque = md.slice(inicio, fin);

    const explicacion = capturar(bloque, /^\*\*Explicación:\*\* (.+)$/m, 'explicación', 'contenido.md');
    const ejemplo = capturar(bloque, /^\*\*Ejemplo:\*\* (.+)$/m, 'ejemplo', 'contenido.md');

    const regexEjercicio = /^### Ejercicio ([\d.]+)\n\n- \*\*Enunciado:\*\* (.+)\n- \*\*Respuesta correcta:\*\* `([^`]+)`\n- \*\*Regla de comparación:\*\* `([^`]+)`\n- \*\*Pista:\*\* (.+)$/gm;
    const ejercicios = [...bloque.matchAll(regexEjercicio)].map((e) => ({
      id: e[1],
      enunciado: e[2],
      respuestaCorrecta: e[3],
      comparacion: e[4],
      pista: e[5],
    }));

    return {
      id: encabezado[3],
      titulo: encabezado[2],
      explicacion,
      ejemplo,
      ejercicios,
    };
  });

  return { mensajes, lecciones };
}

function parsearContenidoPython(md) {
  const regexLeccion = /^## Lección (\d+) — `([^`]+)` · (.+)$/gm;
  const encabezados = [...md.matchAll(regexLeccion)];

  return encabezados.map((encabezado, indice) => {
    const inicio = encabezado.index + encabezado[0].length;
    const fin = indice + 1 < encabezados.length ? encabezados[indice + 1].index : md.length;
    const bloque = md.slice(inicio, fin);

    const descripcion = capturar(bloque, /^\*\*Descripción:\*\* (.+)$/m, 'descripción', 'contenido-python.md');
    const explicacion = capturar(bloque, /^\*\*Explicación:\*\* (.+)$/m, 'explicación', 'contenido-python.md');
    const ejemplo = capturar(bloque, /\*\*Ejemplo:\*\*\n```python\n([\s\S]*?)\n```/, 'ejemplo', 'contenido-python.md');

    const regexEjercicio = /^\| ([\d.]+) \| (.+?) \| `([^`]+)` \| (.+?) \|$/gm;
    const ejercicios = [...bloque.matchAll(regexEjercicio)].map((e) => ({
      id: e[1],
      enunciado: limpiarEnfasis(e[2]),
      respuestaCorrecta: e[3],
      comparacion: 'codigo',
      pista: limpiarEnfasis(e[4]),
    }));

    return {
      id: encabezado[2],
      titulo: encabezado[3],
      descripcion,
      explicacion,
      ejemplo,
      ejercicios,
    };
  });
}

function leerContenidoJson() {
  return JSON.parse(fs.readFileSync(RUTA_JSON, 'utf8'));
}

test('contenido.json existe y es JSON válido', () => {
  const datos = leerContenidoJson();
  assert.equal(typeof datos, 'object');
  assert.notEqual(datos, null);
  assert.ok(Array.isArray(datos.cursos));
});

test('los mensajes coinciden con contenido.md y están aprobados', () => {
  const md = fs.readFileSync(RUTA_MD_LOGICA, 'utf8').replace(/\r\n/g, '\n');
  const { mensajes } = parsearContenidoLogica(md);
  const datos = leerContenidoJson();
  assert.deepEqual(datos.mensajes, mensajes);
  assert.deepEqual(datos.mensajes, {
    acierto: '¡Correcto! Muy bien.',
    error: 'Aún no es correcto. Lee la pista e inténtalo de nuevo.',
    vacio: 'Escribe una respuesta antes de comprobar.',
    prefijoPista: 'Pista: ',
  });
});

test('incluye los dos cursos con 8 y 10 lecciones y 54 ejercicios en total', () => {
  const datos = leerContenidoJson();
  assert.equal(datos.cursos.length, 2);

  const logica = datos.cursos[0];
  assert.equal(logica.id, 'logica');
  assert.equal(logica.nombre, 'Lógica de programación');
  assert.equal(logica.lecciones.length, 8);
  assert.deepEqual(logica.lecciones.map((l) => l.id), IDS_LECCIONES_LOGICA);

  const python = datos.cursos[1];
  assert.equal(python.id, 'python');
  assert.equal(python.nombre, 'Python básico');
  assert.equal(python.lecciones.length, 10);
  assert.deepEqual(python.lecciones.map((l) => l.id), IDS_LECCIONES_PYTHON);

  let totalEjercicios = 0;
  for (const curso of datos.cursos) {
    curso.lecciones.forEach((leccion, indice) => {
      assert.equal(
        leccion.ejercicios.length,
        3,
        'La lección ' + leccion.id + ' debe tener 3 ejercicios',
      );
      assert.deepEqual(
        leccion.ejercicios.map((e) => e.id),
        ['1', '2', '3'].map((n) => (indice + 1) + '.' + n),
      );
      totalEjercicios += leccion.ejercicios.length;
    });
  }
  assert.equal(totalEjercicios, 54);
});

test('los textos, respuestas, reglas y pistas de lógica coinciden exactamente con contenido.md', () => {
  const md = fs.readFileSync(RUTA_MD_LOGICA, 'utf8').replace(/\r\n/g, '\n');
  const { lecciones } = parsearContenidoLogica(md);
  assert.equal(lecciones.length, 8);
  assert.equal(lecciones.reduce((total, l) => total + l.ejercicios.length, 0), 24);

  const datos = leerContenidoJson();
  assert.deepEqual(datos.cursos[0], {
    id: 'logica',
    nombre: 'Lógica de programación',
    lecciones,
  });
});

test('los textos, respuestas y pistas de Python coinciden exactamente con contenido-python.md', () => {
  const md = fs.readFileSync(RUTA_MD_PYTHON, 'utf8').replace(/\r\n/g, '\n');
  const lecciones = parsearContenidoPython(md);
  assert.equal(lecciones.length, 10);
  assert.equal(lecciones.reduce((total, l) => total + l.ejercicios.length, 0), 30);

  const datos = leerContenidoJson();
  assert.deepEqual(datos.cursos[1], {
    id: 'python',
    nombre: 'Python básico',
    lecciones,
  });
});

test('el curso de Python usa la regla codigo, descripción por lección e ids py- únicos', () => {
  const datos = leerContenidoJson();
  const python = datos.cursos[1];

  for (const leccion of python.lecciones) {
    assert.match(leccion.id, /^py-[a-z]+$/);
    assert.ok(
      typeof leccion.descripcion === 'string' && leccion.descripcion.trim() !== '',
      'La lección ' + leccion.id + ' debe tener descripción',
    );
    for (const ejercicio of leccion.ejercicios) {
      assert.equal(ejercicio.comparacion, 'codigo', 'Regla incorrecta en ' + ejercicio.id);
      assert.ok(!ejercicio.respuestaCorrecta.includes('\n'), 'La respuesta debe ser de una línea');
    }
  }

  const ids = datos.cursos.flatMap((curso) => curso.lecciones.map((leccion) => leccion.id));
  assert.equal(new Set(ids).size, ids.length, 'Los ids de lección deben ser únicos entre cursos');
});

test('cada ejercicio tiene los campos completos y una regla de comparación aprobada', () => {
  const datos = leerContenidoJson();
  for (const curso of datos.cursos) {
    for (const leccion of curso.lecciones) {
      assert.ok(leccion.id && typeof leccion.id === 'string');
      assert.ok(leccion.titulo && typeof leccion.titulo === 'string');
      assert.ok(leccion.explicacion && typeof leccion.explicacion === 'string');
      assert.ok(leccion.ejemplo && typeof leccion.ejemplo === 'string');
      if (leccion.descripcion !== undefined) {
        assert.ok(
          typeof leccion.descripcion === 'string' && leccion.descripcion.trim() !== '',
          'La descripción de ' + leccion.id + ' no puede estar vacía',
        );
      }

      for (const ejercicio of leccion.ejercicios) {
        assert.ok(ejercicio.id && typeof ejercicio.id === 'string');
        assert.ok(ejercicio.enunciado && typeof ejercicio.enunciado === 'string');
        assert.ok(ejercicio.respuestaCorrecta && typeof ejercicio.respuestaCorrecta === 'string');
        assert.ok(ejercicio.pista && typeof ejercicio.pista === 'string');
        assert.ok(
          REGLAS_APROBADAS.includes(ejercicio.comparacion),
          'Regla no aprobada en ' + ejercicio.id + ': ' + ejercicio.comparacion,
        );
      }
    }
  }
});
