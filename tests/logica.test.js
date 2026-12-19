'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const logica = require('../js/logica.js');

const {
  normalizarTexto,
  normalizarExpresion,
  normalizarCodigo,
  esNumeroValido,
  compararRespuesta,
  evaluarRespuesta,
  claveEjercicio,
  crearProgresoVacio,
  normalizarProgreso,
  agregarResuelto,
  estaResuelto,
  calcularLeccionCompletada,
  calcularProgresoCurso,
  calcularProgresoGlobal,
  buscarPrimeraLeccionPendiente,
  indiceEjercicioInicial,
  buscarLeccionPorId,
  buscarCursoPorId,
  cursoTieneProgreso,
  parsearHash,
} = logica;

const contenido = require('../contenido.json');
const cursoLogica = contenido.cursos[0];

function clavesDeLeccion(cursoId, leccion) {
  return leccion.ejercicios.map((ejercicio) => claveEjercicio(cursoId, leccion.id, ejercicio.id));
}

function progresoConLecciones(cursoId, curso, cantidadLecciones) {
  let resueltos = [];
  curso.lecciones.slice(0, cantidadLecciones).forEach((leccion) => {
    resueltos = resueltos.concat(clavesDeLeccion(cursoId, leccion));
  });
  return { version: 1, resueltos };
}

test('normalizarTexto recorta, colapsa espacios internos, pasa a minúsculas y conserva tildes', () => {
  assert.equal(normalizarTexto('  Hola   Mundo  '), 'hola mundo');
  assert.equal(normalizarTexto('FALSO'), 'falso');
  assert.equal(normalizarTexto('Sigue   practicando'), 'sigue practicando');
  assert.equal(normalizarTexto('FUNCIÓN'), 'función');
  assert.equal(normalizarTexto('A\tB\nC'), 'a b c');
  assert.equal(normalizarTexto('   '), '');
});

test('normalizarExpresion quita todos los espacios y pasa a minúsculas', () => {
  assert.equal(normalizarExpresion('  Puntos  =  7 '), 'puntos=7');
  assert.equal(normalizarExpresion('B C A'), 'bca');
  assert.equal(normalizarExpresion('base + 2'), 'base+2');
  assert.equal(normalizarExpresion('A\tB'), 'ab');
  assert.equal(normalizarExpresion('   '), '');
});

test('esNumeroValido acepta decimales y signos opcionales, y rechaza lo demás', () => {
  for (const valido of ['5', '5.0', '05', ' 18 ', '+18', '-3', '-3.5', '.5', '2.50', '0']) {
    assert.equal(esNumeroValido(valido), true, 'Debe aceptar ' + JSON.stringify(valido));
  }
  for (const invalido of ['', '   ', 'abc', '18,0', '18a', '1e2', '18.', '.', '+', '-', '1.2.3', 'Infinity', 'NaN']) {
    assert.equal(esNumeroValido(invalido), false, 'Debe rechazar ' + JSON.stringify(invalido));
  }
});

test('compararRespuesta con regla texto ignora mayúsculas y espacios sobrantes, pero distingue tildes', () => {
  assert.equal(compararRespuesta('FALSO', 'falso', 'texto'), true);
  assert.equal(compararRespuesta('  sigue   practicando ', 'Sigue practicando', 'texto'), true);
  assert.equal(compararRespuesta('falso', 'FALSO', 'texto'), true);
  assert.equal(compararRespuesta('funcion', 'función', 'texto'), false);
  assert.equal(compararRespuesta('función', 'funcion', 'texto'), false);
  assert.equal(compararRespuesta('falso.', 'falso', 'texto'), false);
  assert.equal(compararRespuesta('verdadero', 'falso', 'texto'), false);
});

test('compararRespuesta con regla expresion quita todos los espacios e ignora mayúsculas', () => {
  assert.equal(compararRespuesta('Puntos = 7', 'puntos = 7', 'expresion'), true);
  assert.equal(compararRespuesta('puntos=7', 'puntos = 7', 'expresion'), true);
  assert.equal(compararRespuesta('  PUNTOS  =  7  ', 'puntos = 7', 'expresion'), true);
  assert.equal(compararRespuesta('B C A', 'BCA', 'expresion'), true);
  assert.equal(compararRespuesta('bca', 'BCA', 'expresion'), true);
  assert.equal(compararRespuesta('puntos == 7', 'puntos = 7', 'expresion'), false);
  assert.equal(compararRespuesta('puntos = 8', 'puntos = 7', 'expresion'), false);
});

test('normalizarCodigo respeta strings y mayúsculas, y quita espacios alrededor de operadores', () => {
  assert.equal(normalizarCodigo('  x = 1  '), 'x=1');
  assert.equal(normalizarCodigo('x  =  1'), 'x=1');
  assert.equal(normalizarCodigo('print( "Hola" )'), 'print("Hola")');
  assert.equal(normalizarCodigo('print("Hola Mundo")'), 'print("Hola Mundo")');
  assert.equal(normalizarCodigo('Print("Hola")'), 'Print("Hola")');
  assert.equal(normalizarCodigo("print('Hola')"), "print('Hola')");
  assert.equal(normalizarCodigo('if edad >= 18:'), 'if edad>=18:');
  assert.equal(normalizarCodigo('for i in range(4) :'), 'for i in range(4):');
  assert.equal(normalizarCodigo('numeros . append(4)'), 'numeros.append(4)');
  assert.equal(normalizarCodigo('nota >= 11 and asistio'), 'nota>=11 and asistio');
  assert.equal(normalizarCodigo('   '), '');
  assert.equal(normalizarCodigo(undefined), '');
  assert.equal(normalizarCodigo(42), '');
});

test('compararRespuesta con regla codigo es sensible a mayúsculas y strings, pero no a espacios cosméticos', () => {
  assert.equal(compararRespuesta('x = 1', 'x = 1', 'codigo'), true);
  assert.equal(compararRespuesta('x=1', 'x = 1', 'codigo'), true);
  assert.equal(compararRespuesta('  x  =  1  ', 'x = 1', 'codigo'), true);
  assert.equal(compararRespuesta('print( "Hola" )', 'print("Hola")', 'codigo'), true);
  assert.equal(compararRespuesta('for i in range(4) :', 'for i in range(4):', 'codigo'), true);
  assert.equal(compararRespuesta('if nota >= 11 and asistio:', 'if nota>=11 and asistio:', 'codigo'), true);
  assert.equal(compararRespuesta('Print("Hola")', 'print("Hola")', 'codigo'), false);
  assert.equal(compararRespuesta('print("hola")', 'print("Hola")', 'codigo'), false);
  assert.equal(compararRespuesta("print('Hola')", 'print("Hola")', 'codigo'), false);
  assert.equal(compararRespuesta('print("HolaMundo")', 'print("Hola Mundo")', 'codigo'), false);
  assert.equal(compararRespuesta('x = 2', 'x = 1', 'codigo'), false);
  assert.equal(compararRespuesta('x == 1', 'x = 1', 'codigo'), false);
});

test('evaluarRespuesta funciona con la regla codigo', () => {
  const ejercicio = { respuestaCorrecta: 'x = 1', comparacion: 'codigo' };
  assert.equal(evaluarRespuesta('', ejercicio), 'vacio');
  assert.equal(evaluarRespuesta('   ', ejercicio), 'vacio');
  assert.equal(evaluarRespuesta(' x = 1 ', ejercicio), 'correcto');
  assert.equal(evaluarRespuesta('x=1', ejercicio), 'correcto');
  assert.equal(evaluarRespuesta('X = 1', ejercicio), 'incorrecto');
  assert.equal(evaluarRespuesta('x = 2', ejercicio), 'incorrecto');
});

test('compararRespuesta con regla numero compara el valor numérico', () => {
  assert.equal(compararRespuesta('18', '18', 'numero'), true);
  assert.equal(compararRespuesta('18.0', '18', 'numero'), true);
  assert.equal(compararRespuesta('018', '18', 'numero'), true);
  assert.equal(compararRespuesta(' 18 ', '18.0', 'numero'), true);
  assert.equal(compararRespuesta('+18', '18', 'numero'), true);
  assert.equal(compararRespuesta('5', '5.0', 'numero'), true);
  assert.equal(compararRespuesta('05', '5', 'numero'), true);
  assert.equal(compararRespuesta('2.5', '2.50', 'numero'), true);
  assert.equal(compararRespuesta('-3', '-3.0', 'numero'), true);
  assert.equal(compararRespuesta('14', '12', 'numero'), false);
  assert.equal(compararRespuesta('18,0', '18', 'numero'), false);
  assert.equal(compararRespuesta('18a', '18', 'numero'), false);
  assert.equal(compararRespuesta('abc', 'abc', 'numero'), false);
  assert.equal(compararRespuesta('', '0', 'numero'), false);
  assert.equal(compararRespuesta('1e2', '100', 'numero'), false);
  assert.equal(compararRespuesta('18.', '18', 'numero'), false);
  assert.equal(compararRespuesta('9'.repeat(400), '1', 'numero'), false);
});

test('compararRespuesta devuelve false ante una regla desconocida o ausente', () => {
  assert.equal(compararRespuesta('hola', 'hola', 'mayusculas'), false);
  assert.equal(compararRespuesta('hola', 'hola', undefined), false);
  assert.equal(compararRespuesta('hola', 'hola', ''), false);
  assert.equal(compararRespuesta('hola', 'hola', null), false);
});

test('evaluarRespuesta devuelve vacio cuando la entrada está vacía o solo tiene espacios', () => {
  const ejercicio = { respuestaCorrecta: 'falso', comparacion: 'texto' };
  assert.equal(evaluarRespuesta('', ejercicio), 'vacio');
  assert.equal(evaluarRespuesta('   ', ejercicio), 'vacio');
  assert.equal(evaluarRespuesta('\t \n', ejercicio), 'vacio');
  assert.equal(evaluarRespuesta(undefined, ejercicio), 'vacio');
  assert.equal(evaluarRespuesta('', { respuestaCorrecta: '', comparacion: 'texto' }), 'vacio');
});

test('evaluarRespuesta devuelve correcto o incorrecto según la regla del ejercicio', () => {
  const ejercicio = { respuestaCorrecta: '18', comparacion: 'numero' };
  assert.equal(evaluarRespuesta('18.0', ejercicio), 'correcto');
  assert.equal(evaluarRespuesta('19', ejercicio), 'incorrecto');
  assert.equal(evaluarRespuesta('dieciocho', ejercicio), 'incorrecto');

  const ejercicioExpresion = { respuestaCorrecta: 'puntos = 7', comparacion: 'expresion' };
  assert.equal(evaluarRespuesta('Puntos = 7', ejercicioExpresion), 'correcto');
  assert.equal(evaluarRespuesta('puntos = 8', ejercicioExpresion), 'incorrecto');

  const ejercicioTexto = { respuestaCorrecta: 'Sigue practicando', comparacion: 'texto' };
  assert.equal(evaluarRespuesta('  sigue   practicando ', ejercicioTexto), 'correcto');
  assert.equal(evaluarRespuesta('Aprobado', ejercicioTexto), 'incorrecto');

  const ejercicioReglaMala = { respuestaCorrecta: 'hola', comparacion: 'desconocida' };
  assert.equal(evaluarRespuesta('hola', ejercicioReglaMala), 'incorrecto');
});

test('claveEjercicio arma la clave compuesta curso/leccion/ejercicio y devuelve cadena vacía si falta una parte', () => {
  assert.equal(claveEjercicio('logica', 'algoritmos', '1.1'), 'logica/algoritmos/1.1');
  assert.equal(claveEjercicio('python', 'algoritmos', '1.1'), 'python/algoritmos/1.1');
  assert.notEqual(
    claveEjercicio('logica', 'algoritmos', '1.1'),
    claveEjercicio('python', 'algoritmos', '1.1'),
  );
  assert.equal(claveEjercicio('', 'algoritmos', '1.1'), '');
  assert.equal(claveEjercicio('logica', '', '1.1'), '');
  assert.equal(claveEjercicio('logica', 'algoritmos', ''), '');
  assert.equal(claveEjercicio('logica', undefined, '1.1'), '');
  assert.equal(claveEjercicio(null, 'algoritmos', '1.1'), '');
  assert.equal(claveEjercicio('logica', 'algoritmos', 3), '');
});

test('crearProgresoVacio devuelve un progreso nuevo e independiente', () => {
  const primero = crearProgresoVacio();
  const segundo = crearProgresoVacio();
  assert.deepEqual(primero, { version: 1, resueltos: [] });
  assert.deepEqual(segundo, { version: 1, resueltos: [] });
  assert.notEqual(primero, segundo);
  assert.notEqual(primero.resueltos, segundo.resueltos);
});

test('normalizarProgreso devuelve progreso vacío ante datos inválidos o corruptos', () => {
  const invalidos = [
    null,
    undefined,
    'texto',
    42,
    true,
    [],
    {},
    { version: 2, resueltos: ['a'] },
    { version: '1', resueltos: ['a'] },
    { version: 1 },
    { version: 1, resueltos: 'no es arreglo' },
    { version: 1, resueltos: { 0: 'a' } },
    { version: 1, resueltos: null },
  ];
  for (const valor of invalidos) {
    assert.deepEqual(
      normalizarProgreso(valor),
      { version: 1, resueltos: [] },
      'Debe normalizar a vacío: ' + JSON.stringify(valor),
    );
  }
});

test('normalizarProgreso filtra elementos no válidos, deduplica y devuelve una copia nueva', () => {
  const original = {
    version: 1,
    resueltos: ['logica/algoritmos/1.1', 'logica/algoritmos/1.2', 'logica/algoritmos/1.1', '', '   ', 5, null, 'logica/algoritmos/1.3'],
    extra: 'ignorado',
  };
  const normalizado = normalizarProgreso(original);
  assert.deepEqual(normalizado, {
    version: 1,
    resueltos: ['logica/algoritmos/1.1', 'logica/algoritmos/1.2', 'logica/algoritmos/1.3'],
  });
  assert.notEqual(normalizado, original);
  assert.notEqual(normalizado.resueltos, original.resueltos);
  normalizado.resueltos.push('otra/clave/1');
  assert.equal(original.resueltos.includes('otra/clave/1'), false);

  const valido = { version: 1, resueltos: ['a/b/1'] };
  const copia = normalizarProgreso(valido);
  assert.deepEqual(copia, valido);
  assert.notEqual(copia, valido);
  assert.notEqual(copia.resueltos, valido.resueltos);
});

test('agregarResuelto agrega sin duplicar, no muta la entrada e ignora claves inválidas', () => {
  const base = crearProgresoVacio();

  const conUno = agregarResuelto(base, 'logica/algoritmos/1.1');
  assert.deepEqual(conUno, { version: 1, resueltos: ['logica/algoritmos/1.1'] });
  assert.deepEqual(base, { version: 1, resueltos: [] });
  assert.notEqual(conUno, base);

  const duplicado = agregarResuelto(conUno, 'logica/algoritmos/1.1');
  assert.deepEqual(duplicado, { version: 1, resueltos: ['logica/algoritmos/1.1'] });
  assert.notEqual(duplicado, conUno);
  assert.deepEqual(conUno, { version: 1, resueltos: ['logica/algoritmos/1.1'] });

  const conDos = agregarResuelto(conUno, 'logica/algoritmos/1.2');
  assert.deepEqual(conDos, { version: 1, resueltos: ['logica/algoritmos/1.1', 'logica/algoritmos/1.2'] });
  assert.deepEqual(conUno, { version: 1, resueltos: ['logica/algoritmos/1.1'] });

  for (const invalida of ['', '   ', null, undefined, 5, {}]) {
    const resultado = agregarResuelto(conUno, invalida);
    assert.deepEqual(resultado, { version: 1, resueltos: ['logica/algoritmos/1.1'] });
    assert.notEqual(resultado, conUno);
  }

  const desdeCorrupto = agregarResuelto(null, 'logica/algoritmos/1.1');
  assert.deepEqual(desdeCorrupto, { version: 1, resueltos: ['logica/algoritmos/1.1'] });
});

test('estaResuelto busca la clave en el arreglo de resueltos', () => {
  const resueltos = ['logica/algoritmos/1.1', 'logica/algoritmos/1.2'];
  assert.equal(estaResuelto('logica/algoritmos/1.1', resueltos), true);
  assert.equal(estaResuelto('logica/algoritmos/1.2', resueltos), true);
  assert.equal(estaResuelto('logica/algoritmos/1.3', resueltos), false);
  assert.equal(estaResuelto('logica/algoritmos/1.1', []), false);
  assert.equal(estaResuelto('logica/algoritmos/1.1', null), false);
  assert.equal(estaResuelto('logica/algoritmos/1.1', 'logica/algoritmos/1.1'), false);
  assert.equal(estaResuelto('', resueltos), false);
  assert.equal(estaResuelto(null, resueltos), false);
});

test('calcularLeccionCompletada exige todos los ejercicios de la lección resueltos', () => {
  const leccion = cursoLogica.lecciones[0];
  const [clave1, clave2, clave3] = clavesDeLeccion('logica', leccion);

  assert.equal(calcularLeccionCompletada('logica', leccion, []), false);
  assert.equal(calcularLeccionCompletada('logica', leccion, [clave1]), false);
  assert.equal(calcularLeccionCompletada('logica', leccion, [clave1, clave2]), false);
  assert.equal(calcularLeccionCompletada('logica', leccion, [clave1, clave3]), false);
  assert.equal(calcularLeccionCompletada('logica', leccion, [clave1, clave2, clave3]), true);
  assert.equal(calcularLeccionCompletada('logica', leccion, [clave1, clave2, clave3, 'otra/clave/9']), true);

  assert.equal(calcularLeccionCompletada('otroCurso', leccion, [clave1, clave2, clave3]), false);
  assert.equal(
    calcularLeccionCompletada('logica', leccion, ['otroCurso/' + leccion.id + '/1.1', 'otroCurso/' + leccion.id + '/1.2', 'otroCurso/' + leccion.id + '/1.3']),
    false,
  );

  assert.equal(calcularLeccionCompletada('logica', leccion, null), false);
  assert.equal(calcularLeccionCompletada('logica', null, [clave1, clave2, clave3]), false);
  assert.equal(calcularLeccionCompletada('logica', { id: 'vacia', ejercicios: [] }, []), false);
  assert.equal(calcularLeccionCompletada('logica', { id: 'sin', ejercicios: 'no' }, [clave1]), false);
});

test('calcularProgresoCurso calcula lecciones completadas y porcentaje redondeado', () => {
  assert.deepEqual(calcularProgresoCurso(cursoLogica, []), {
    totalLecciones: 8,
    completadas: 0,
    porcentaje: 0,
  });

  assert.deepEqual(calcularProgresoCurso(cursoLogica, progresoConLecciones('logica', cursoLogica, 1).resueltos), {
    totalLecciones: 8,
    completadas: 1,
    porcentaje: 13,
  });

  assert.deepEqual(calcularProgresoCurso(cursoLogica, progresoConLecciones('logica', cursoLogica, 3).resueltos), {
    totalLecciones: 8,
    completadas: 3,
    porcentaje: 38,
  });

  assert.deepEqual(calcularProgresoCurso(cursoLogica, progresoConLecciones('logica', cursoLogica, 4).resueltos), {
    totalLecciones: 8,
    completadas: 4,
    porcentaje: 50,
  });

  assert.deepEqual(calcularProgresoCurso(cursoLogica, progresoConLecciones('logica', cursoLogica, 8).resueltos), {
    totalLecciones: 8,
    completadas: 8,
    porcentaje: 100,
  });
});

test('calcularProgresoCurso no cuenta lecciones a medias ni se rompe con cursos vacíos o inválidos', () => {
  const leccion = cursoLogica.lecciones[0];
  const [clave1, clave2] = clavesDeLeccion('logica', leccion);
  assert.deepEqual(calcularProgresoCurso(cursoLogica, [clave1, clave2]), {
    totalLecciones: 8,
    completadas: 0,
    porcentaje: 0,
  });

  assert.deepEqual(calcularProgresoCurso({ id: 'vacio', nombre: 'Vacío', lecciones: [] }, []), {
    totalLecciones: 0,
    completadas: 0,
    porcentaje: 0,
  });
  assert.deepEqual(calcularProgresoCurso(null, ['a/b/1']), {
    totalLecciones: 0,
    completadas: 0,
    porcentaje: 0,
  });
  assert.deepEqual(calcularProgresoCurso({ id: 'roto' }, ['a/b/1']), {
    totalLecciones: 0,
    completadas: 0,
    porcentaje: 0,
  });
  assert.deepEqual(calcularProgresoCurso(cursoLogica, null), {
    totalLecciones: 8,
    completadas: 0,
    porcentaje: 0,
  });
});

test('dos cursos con ids locales repetidos no mezclan su progreso y calculan su avance por separado', () => {
  const cursoA = {
    id: 'logica',
    nombre: 'Curso A',
    lecciones: [
      { id: 'comun', ejercicios: [{ id: 'e1' }, { id: 'e2' }] },
      { id: 'otra', ejercicios: [{ id: 'e1' }] },
    ],
  };
  const cursoB = {
    id: 'python',
    nombre: 'Curso B',
    lecciones: [
      { id: 'comun', ejercicios: [{ id: 'e1' }, { id: 'e2' }] },
    ],
  };

  const progresoA = agregarResuelto(
    agregarResuelto(crearProgresoVacio(), claveEjercicio('logica', 'comun', 'e1')),
    claveEjercicio('logica', 'comun', 'e2'),
  );

  assert.equal(calcularLeccionCompletada('logica', cursoA.lecciones[0], progresoA.resueltos), true);
  assert.equal(calcularLeccionCompletada('python', cursoB.lecciones[0], progresoA.resueltos), false);
  assert.deepEqual(calcularProgresoCurso(cursoA, progresoA.resueltos), {
    totalLecciones: 2,
    completadas: 1,
    porcentaje: 50,
  });
  assert.deepEqual(calcularProgresoCurso(cursoB, progresoA.resueltos), {
    totalLecciones: 1,
    completadas: 0,
    porcentaje: 0,
  });

  let progresoB = crearProgresoVacio();
  cursoB.lecciones[0].ejercicios.forEach((ejercicio) => {
    progresoB = agregarResuelto(progresoB, claveEjercicio('python', 'comun', ejercicio.id));
  });

  assert.deepEqual(calcularProgresoCurso(cursoB, progresoB.resueltos), {
    totalLecciones: 1,
    completadas: 1,
    porcentaje: 100,
  });
  assert.deepEqual(calcularProgresoCurso(cursoA, progresoB.resueltos), {
    totalLecciones: 2,
    completadas: 0,
    porcentaje: 0,
  });
});

test('calcularProgresoGlobal suma las lecciones de todos los cursos y redondea el porcentaje', () => {
  const cursoPython = contenido.cursos[1];
  const resueltosUno = progresoConLecciones('logica', cursoLogica, 1).resueltos;

  assert.deepEqual(calcularProgresoGlobal(contenido.cursos, []), {
    totalLecciones: 18,
    completadas: 0,
    porcentaje: 0,
  });
  assert.deepEqual(calcularProgresoGlobal(contenido.cursos, resueltosUno), {
    totalLecciones: 18,
    completadas: 1,
    porcentaje: 6,
  });

  const resueltosAmbos = resueltosUno.concat(progresoConLecciones('python', cursoPython, 5).resueltos);
  assert.deepEqual(calcularProgresoGlobal(contenido.cursos, resueltosAmbos), {
    totalLecciones: 18,
    completadas: 6,
    porcentaje: 33,
  });
});

test('calcularProgresoGlobal no se rompe con listas vacías, cursos inválidos o sin lecciones', () => {
  const vacio = { totalLecciones: 0, completadas: 0, porcentaje: 0 };
  assert.deepEqual(calcularProgresoGlobal([], []), vacio);
  assert.deepEqual(calcularProgresoGlobal(null, []), vacio);
  assert.deepEqual(calcularProgresoGlobal([{ id: 'vacio', nombre: 'Vacío', lecciones: [] }], []), vacio);

  const conInvalidos = [null, { id: 'roto' }, { id: 'vacio', lecciones: [] }, cursoLogica];
  assert.deepEqual(calcularProgresoGlobal(conInvalidos, null), {
    totalLecciones: 8,
    completadas: 0,
    porcentaje: 0,
  });
  assert.deepEqual(
    calcularProgresoGlobal(conInvalidos, progresoConLecciones('logica', cursoLogica, 2).resueltos),
    { totalLecciones: 8, completadas: 2, porcentaje: 25 },
  );
});

test('buscarLeccionPorId encuentra la lección y su curso, o devuelve null', () => {
  const encontrada = buscarLeccionPorId(contenido.cursos, 'funciones');
  assert.notEqual(encontrada, null);
  assert.equal(encontrada.curso.id, 'logica');
  assert.equal(encontrada.leccion.id, 'funciones');
  assert.equal(encontrada.leccion.titulo, 'Funciones o subalgoritmos');

  assert.equal(buscarLeccionPorId(contenido.cursos, 'no-existe'), null);
  assert.equal(buscarLeccionPorId(contenido.cursos, ''), null);
  assert.equal(buscarLeccionPorId(contenido.cursos, undefined), null);
  assert.equal(buscarLeccionPorId(contenido.cursos, 'algoritmos '), null);
  assert.equal(buscarLeccionPorId([], 'algoritmos'), null);
  assert.equal(buscarLeccionPorId(null, 'algoritmos'), null);

  const dosCursos = [
    null,
    { id: 'roto' },
    { id: 'primero', lecciones: [{ id: 'comun', titulo: 'Del primero' }] },
    { id: 'segundo', lecciones: [{ id: 'comun', titulo: 'Del segundo' }] },
  ];
  const primera = buscarLeccionPorId(dosCursos, 'comun');
  assert.equal(primera.curso.id, 'primero');
  assert.equal(primera.leccion.titulo, 'Del primero');
});

test('parsearHash reconoce la ruta de lección y trata todo lo demás como inicio', () => {
  assert.deepEqual(parsearHash('#/leccion/algoritmos'), { vista: 'leccion', leccionId: 'algoritmos' });
  assert.deepEqual(parsearHash('#/leccion/1.1'), { vista: 'leccion', leccionId: '1.1' });
  assert.deepEqual(parsearHash('#/leccion/con%20espacio'), { vista: 'leccion', leccionId: 'con espacio' });
  assert.deepEqual(parsearHash('#/leccion/funci%C3%B3n'), { vista: 'leccion', leccionId: 'función' });

  const inicios = ['', '#', '#/', '#/inicio', '#/leccion', '#/leccion/', '#/leccion/a/b', '#/leccion/algoritmos/', '#/leccion/%E0%A4%A', undefined, null, 42];
  for (const hash of inicios) {
    assert.deepEqual(parsearHash(hash), { vista: 'inicio' }, 'Debe ser inicio: ' + JSON.stringify(hash));
  }
});

test('parsearHash reconoce la ruta de curso y rechaza ids vacíos, mal codificados o rutas con segmentos extra', () => {
  assert.deepEqual(parsearHash('#/curso/python'), { vista: 'curso', cursoId: 'python' });
  assert.deepEqual(parsearHash('#/curso/logica'), { vista: 'curso', cursoId: 'logica' });
  assert.deepEqual(parsearHash('#/curso/con%20espacio'), { vista: 'curso', cursoId: 'con espacio' });
  assert.deepEqual(parsearHash('#/curso/funci%C3%B3n'), { vista: 'curso', cursoId: 'función' });
  assert.deepEqual(parsearHash('#/leccion/algoritmos'), { vista: 'leccion', leccionId: 'algoritmos' });

  const inicios = [
    '#/curso',
    '#/curso/',
    '#/curso/a/b',
    '#/curso/python/',
    '#/curso/%E0%A4%A',
    '#/curso/%',
    '#/curso//',
    '/curso/python',
    'curso/python',
    '#/cursos/python',
    '#/curso',
    '#/leccion',
    '#/',
    '',
    undefined,
    null,
  ];
  for (const hash of inicios) {
    assert.deepEqual(parsearHash(hash), { vista: 'inicio' }, 'Debe ser inicio: ' + JSON.stringify(hash));
  }
});

test('cursoTieneProgreso indica si hay al menos un ejercicio actual del curso resuelto', () => {
  const python = contenido.cursos[1];
  const logica = contenido.cursos[0];
  const clavesPython = clavesDeLeccion('python', python.lecciones[0]);

  assert.equal(cursoTieneProgreso(python, []), false);
  assert.equal(cursoTieneProgreso(python, null), false);
  assert.equal(cursoTieneProgreso(python, undefined), false);
  assert.equal(cursoTieneProgreso(python, 'python/py-print/1.1'), false);
  assert.equal(cursoTieneProgreso(python, {}), false);

  assert.equal(cursoTieneProgreso(python, [clavesPython[0]]), true);
  assert.equal(cursoTieneProgreso(python, [clavesPython[1]]), true);
  assert.equal(cursoTieneProgreso(python, clavesPython), true);
  assert.equal(cursoTieneProgreso(python, ['otra/clave/1', ...clavesPython]), true);

  assert.equal(cursoTieneProgreso(python, ['python/py-print/9.9']), false);
  assert.equal(cursoTieneProgreso(python, ['python/no-existe/1.1']), false);
  assert.equal(cursoTieneProgreso(python, ['python/py-print/1.1/extra']), false);
  assert.equal(cursoTieneProgreso(python, clavesDeLeccion('logica', logica.lecciones[0])), false);
  assert.equal(cursoTieneProgreso(python, ['basura', '']), false);

  assert.equal(cursoTieneProgreso({ id: 'python', lecciones: [{ id: 'py-print', ejercicios: [] }] }, clavesPython), false);
  assert.equal(cursoTieneProgreso(null, clavesPython), false);
  assert.equal(cursoTieneProgreso({}, clavesPython), false);
  assert.equal(cursoTieneProgreso({ id: '', lecciones: [{ id: 'l', ejercicios: [{ id: 'e' }] }] }, ['/l/e']), false);
  assert.equal(cursoTieneProgreso({ id: 'x', lecciones: null }, ['x/l/e']), false);
  assert.equal(cursoTieneProgreso({ id: 'x', lecciones: [null, { id: 'l', ejercicios: [null] }] }, ['x/l/e']), false);

  const sintetico = {
    id: 'demo',
    lecciones: [null, { id: 'basica', ejercicios: [{ id: 'a' }, { id: 'b' }] }],
  };
  assert.equal(cursoTieneProgreso(sintetico, ['demo/basica/b']), true);
  assert.equal(cursoTieneProgreso(sintetico, ['demo/otra/a']), false);
});

test('buscarCursoPorId devuelve el primer curso con ese id o null sin romper con datos inválidos', () => {
  assert.equal(buscarCursoPorId(contenido.cursos, 'logica'), contenido.cursos[0]);
  assert.equal(buscarCursoPorId(contenido.cursos, 'python'), contenido.cursos[1]);

  assert.equal(buscarCursoPorId(contenido.cursos, 'inexistente'), null);
  assert.equal(buscarCursoPorId(contenido.cursos, ''), null);
  assert.equal(buscarCursoPorId(contenido.cursos, 'Python'), null);
  assert.equal(buscarCursoPorId(contenido.cursos, ' python'), null);
  assert.equal(buscarCursoPorId(contenido.cursos, undefined), null);
  assert.equal(buscarCursoPorId(contenido.cursos, null), null);
  assert.equal(buscarCursoPorId(contenido.cursos, 42), null);

  assert.equal(buscarCursoPorId(null, 'python'), null);
  assert.equal(buscarCursoPorId(undefined, 'python'), null);
  assert.equal(buscarCursoPorId({}, 'python'), null);
  assert.equal(buscarCursoPorId([], 'python'), null);
  assert.equal(buscarCursoPorId([null, { id: 'roto' }, undefined], 'python'), null);

  const lista = [null, { id: 'roto' }, { id: 'comun', nombre: 'Primero' }, { id: 'comun', nombre: 'Segundo' }];
  const primero = buscarCursoPorId(lista, 'comun');
  assert.equal(primero.nombre, 'Primero');
  assert.equal(buscarCursoPorId(lista, 'roto').id, 'roto');
});

test('buscarPrimeraLeccionPendiente devuelve la primera lección sin completar entre los cursos', () => {
  const primera = buscarPrimeraLeccionPendiente(contenido.cursos, []);
  assert.equal(primera.curso.id, 'logica');
  assert.equal(primera.leccion.id, 'algoritmos');

  const logica = contenido.cursos[0];
  const python = contenido.cursos[1];
  const primeraLogicaResuelta = clavesDeLeccion('logica', logica.lecciones[0]);
  const segunda = buscarPrimeraLeccionPendiente(contenido.cursos, primeraLogicaResuelta);
  assert.equal(segunda.curso.id, 'logica');
  assert.equal(segunda.leccion.id, 'variables');

  let resueltos = [];
  for (const leccion of logica.lecciones) resueltos = resueltos.concat(clavesDeLeccion('logica', leccion));
  resueltos = resueltos.concat(clavesDeLeccion('python', python.lecciones[0]));
  const enPython = buscarPrimeraLeccionPendiente(contenido.cursos, resueltos);
  assert.equal(enPython.curso.id, 'python');
  assert.equal(enPython.leccion.id, 'py-variables');

  for (const leccion of python.lecciones) resueltos = resueltos.concat(clavesDeLeccion('python', leccion));
  const todoCompleto = buscarPrimeraLeccionPendiente(contenido.cursos, resueltos);
  assert.deepEqual(todoCompleto, { curso: logica, leccion: logica.lecciones[0] });
});

test('buscarPrimeraLeccionPendiente funciona con un solo curso y datos inválidos', () => {
  const python = contenido.cursos[1];
  const inicioPython = buscarPrimeraLeccionPendiente([python], []);
  assert.equal(inicioPython.curso, python);
  assert.equal(inicioPython.leccion, python.lecciones[0]);

  const primeraResuelta = clavesDeLeccion('python', python.lecciones[0]);
  assert.equal(buscarPrimeraLeccionPendiente([python], primeraResuelta).leccion.id, 'py-variables');

  let resueltos = [];
  for (const leccion of python.lecciones) resueltos = resueltos.concat(clavesDeLeccion('python', leccion));
  assert.equal(buscarPrimeraLeccionPendiente([python], resueltos).leccion.id, 'py-print');

  assert.equal(buscarPrimeraLeccionPendiente(null, []), null);
  assert.equal(buscarPrimeraLeccionPendiente(undefined, []), null);
  assert.equal(buscarPrimeraLeccionPendiente([], []), null);
  assert.equal(buscarPrimeraLeccionPendiente({}, []), null);
  assert.equal(buscarPrimeraLeccionPendiente([{ id: 'x', lecciones: [] }, null, { id: 'y' }], []), null);
  assert.equal(buscarPrimeraLeccionPendiente([null, { id: 'x', lecciones: [{ id: 'l' }] }], []).leccion.id, 'l');
  assert.equal(buscarPrimeraLeccionPendiente(contenido.cursos, null).leccion.id, 'algoritmos');
});

test('indiceEjercicioInicial devuelve el primer ejercicio pendiente o 0 si están todos resueltos', () => {
  const python = contenido.cursos[1];
  const leccion = python.lecciones[0];

  assert.equal(indiceEjercicioInicial(python, leccion, []), 0);
  assert.equal(indiceEjercicioInicial(python, leccion, ['python/py-print/1.1']), 1);
  assert.equal(indiceEjercicioInicial(python, leccion, ['python/py-print/1.1', 'python/py-print/1.2']), 2);
  assert.equal(indiceEjercicioInicial(python, leccion, ['python/py-print/1.2']), 0);
  assert.equal(
    indiceEjercicioInicial(python, leccion, ['python/py-print/1.1', 'python/py-print/1.2', 'python/py-print/1.3']),
    0
  );

  const cursoSintetico = { id: 'demo' };
  const leccionSintetica = { id: 'basica', ejercicios: [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }] };
  assert.equal(indiceEjercicioInicial(cursoSintetico, leccionSintetica, ['demo/basica/a', 'demo/basica/b']), 2);
  assert.equal(indiceEjercicioInicial(cursoSintetico, leccionSintetica, ['demo/basica/a', 'demo/basica/c']), 1);

  assert.equal(indiceEjercicioInicial(null, leccion, []), 0);
  assert.equal(indiceEjercicioInicial({}, leccion, []), 0);
  assert.equal(indiceEjercicioInicial({ id: '' }, leccion, []), 0);
  assert.equal(indiceEjercicioInicial(cursoSintetico, null, []), 0);
  assert.equal(indiceEjercicioInicial(cursoSintetico, { id: 'x' }, []), 0);
  assert.equal(indiceEjercicioInicial(cursoSintetico, { id: 'x', ejercicios: [] }, []), 0);
  assert.equal(indiceEjercicioInicial(cursoSintetico, { id: '', ejercicios: [{ id: 'a' }] }, []), 0);
  assert.equal(indiceEjercicioInicial(cursoSintetico, leccionSintetica, null), 0);
  assert.equal(indiceEjercicioInicial(cursoSintetico, { id: 'x', ejercicios: [null] }, []), 0);
});
