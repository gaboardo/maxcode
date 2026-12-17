'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.join(__dirname, '..');
const RUTA_JSON = path.join(RAIZ, 'contenido.json');
const RUTA_MD = path.join(RAIZ, 'specs', '001-lecciones-cortas', 'contenido.md');

const REGLAS_APROBADAS = ['texto', 'expresion', 'numero'];
const IDS_LECCIONES_ESPERADOS = [
  'algoritmos',
  'variables',
  'operadores',
  'decisiones',
  'condiciones',
  'repeticion',
  'listas',
  'funciones',
];

function capturar(texto, regex, nombre) {
  const coincidencia = texto.match(regex);
  if (!coincidencia) {
    throw new Error('No se encontró "' + nombre + '" en contenido.md');
  }
  return coincidencia[1];
}

function parsearContenidoMd(md) {
  const mensajes = {
    acierto: capturar(md, /^- \*\*Acierto:\*\* "(.+)"$/m, 'acierto'),
    error: capturar(md, /^- \*\*Error:\*\* "(.+)"$/m, 'error'),
    vacio: capturar(md, /^- \*\*Campo vacío:\*\* "(.+)"$/m, 'vacio'),
    prefijoPista: capturar(md, /^- \*\*Prefijo de pista:\*\* "(.+)"$/m, 'prefijoPista'),
  };

  const regexLeccion = /^## Lección (\d+) — (.+?) \(id: `([^`]+)`\)$/gm;
  const encabezados = [...md.matchAll(regexLeccion)];

  const lecciones = encabezados.map((encabezado, indice) => {
    const inicio = encabezado.index + encabezado[0].length;
    const fin = indice + 1 < encabezados.length ? encabezados[indice + 1].index : md.length;
    const bloque = md.slice(inicio, fin);

    const explicacion = capturar(bloque, /^\*\*Explicación:\*\* (.+)$/m, 'explicación');
    const ejemplo = capturar(bloque, /^\*\*Ejemplo:\*\* (.+)$/m, 'ejemplo');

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
  const { mensajes } = parsearContenidoMd(fs.readFileSync(RUTA_MD, 'utf8').replace(/\r\n/g, '\n'));
  const datos = leerContenidoJson();
  assert.deepEqual(datos.mensajes, mensajes);
  assert.deepEqual(datos.mensajes, {
    acierto: '¡Correcto! Muy bien.',
    error: 'Aún no es correcto. Lee la pista e inténtalo de nuevo.',
    vacio: 'Escribe una respuesta antes de comprobar.',
    prefijoPista: 'Pista: ',
  });
});

test('incluye un solo curso de lógica con 8 lecciones y 24 ejercicios (3 por lección)', () => {
  const datos = leerContenidoJson();
  assert.equal(datos.cursos.length, 1);

  const curso = datos.cursos[0];
  assert.equal(curso.id, 'logica');
  assert.equal(curso.nombre, 'Lógica de programación');
  assert.equal(curso.lecciones.length, 8);
  assert.deepEqual(curso.lecciones.map((l) => l.id), IDS_LECCIONES_ESPERADOS);

  let totalEjercicios = 0;
  curso.lecciones.forEach((leccion, indice) => {
    assert.equal(leccion.ejercicios.length, 3, 'La lección ' + leccion.id + ' debe tener 3 ejercicios');
    assert.deepEqual(
      leccion.ejercicios.map((e) => e.id),
      ['1', '2', '3'].map((n) => (indice + 1) + '.' + n),
    );
    totalEjercicios += leccion.ejercicios.length;
  });
  assert.equal(totalEjercicios, 24);
});

test('los textos, respuestas, reglas y pistas coinciden exactamente con contenido.md', () => {
  const md = fs.readFileSync(RUTA_MD, 'utf8').replace(/\r\n/g, '\n');
  const { lecciones } = parsearContenidoMd(md);
  assert.equal(lecciones.length, 8);
  assert.equal(lecciones.reduce((total, l) => total + l.ejercicios.length, 0), 24);

  const datos = leerContenidoJson();
  assert.deepEqual(datos.cursos[0], {
    id: 'logica',
    nombre: 'Lógica de programación',
    lecciones,
  });
});

test('cada ejercicio tiene los campos completos y una regla de comparación aprobada', () => {
  const datos = leerContenidoJson();
  for (const curso of datos.cursos) {
    for (const leccion of curso.lecciones) {
      assert.ok(leccion.id && typeof leccion.id === 'string');
      assert.ok(leccion.titulo && typeof leccion.titulo === 'string');
      assert.ok(leccion.explicacion && typeof leccion.explicacion === 'string');
      assert.ok(leccion.ejemplo && typeof leccion.ejemplo === 'string');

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
