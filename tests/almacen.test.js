'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const almacen = require('../js/almacen.js');
const { leerProgreso, guardarProgreso, CLAVE_PROGRESO } = almacen;

const PROGRESO_VACIO = { version: 1, resueltos: [] };

function crearStorageFalso(inicial = {}) {
  const datos = new Map(Object.entries(inicial));
  return {
    datos,
    getItem(clave) {
      return datos.has(clave) ? datos.get(clave) : null;
    },
    setItem(clave, valor) {
      datos.set(clave, String(valor));
    },
    removeItem(clave) {
      datos.delete(clave);
    },
  };
}

function conWindow(valor, fn) {
  const descriptorPrevio = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', { value: valor, configurable: true, writable: true });
  try {
    return fn();
  } finally {
    if (descriptorPrevio) {
      Object.defineProperty(globalThis, 'window', descriptorPrevio);
    } else {
      delete globalThis.window;
    }
  }
}

test('la clave de almacenamiento es maxcode_progreso_v1', () => {
  assert.equal(CLAVE_PROGRESO, 'maxcode_progreso_v1');
});

test('guardarProgreso escribe el progreso normalizado como JSON bajo la clave y devuelve true', () => {
  const storage = crearStorageFalso();
  const progreso = {
    version: 1,
    resueltos: [
      'logica/algoritmos/1.1',
      'logica/algoritmos/1.1',
      '',
      5,
      'logica/algoritmos/1.2',
    ],
  };

  assert.equal(guardarProgreso(progreso, storage), true);
  assert.equal(storage.datos.has(CLAVE_PROGRESO), true);

  const crudo = storage.datos.get(CLAVE_PROGRESO);
  assert.equal(typeof crudo, 'string');
  assert.deepEqual(JSON.parse(crudo), {
    version: 1,
    resueltos: ['logica/algoritmos/1.1', 'logica/algoritmos/1.2'],
  });
  assert.deepEqual(progreso.resueltos, ['logica/algoritmos/1.1', 'logica/algoritmos/1.1', '', 5, 'logica/algoritmos/1.2']);

  assert.equal(guardarProgreso(null, storage), true);
  assert.deepEqual(JSON.parse(storage.datos.get(CLAVE_PROGRESO)), PROGRESO_VACIO);
});

test('leerProgreso recupera el progreso guardado y devuelve una copia normalizada', () => {
  const storage = crearStorageFalso({
    [CLAVE_PROGRESO]: JSON.stringify({
      version: 1,
      resueltos: ['logica/algoritmos/1.1', 'logica/algoritmos/1.2', 'logica/algoritmos/1.1', '', 7],
    }),
  });

  const leido = leerProgreso(storage);
  assert.deepEqual(leido, {
    version: 1,
    resueltos: ['logica/algoritmos/1.1', 'logica/algoritmos/1.2'],
  });

  leido.resueltos.push('modificado/a/mano');
  assert.equal(storage.datos.get(CLAVE_PROGRESO).includes('modificado/a/mano'), false);
  assert.deepEqual(leerProgreso(storage), {
    version: 1,
    resueltos: ['logica/algoritmos/1.1', 'logica/algoritmos/1.2'],
  });

  const otroStorage = crearStorageFalso();
  const progreso = { version: 1, resueltos: ['logica/listas/7.1', 'logica/funciones/8.3'] };
  assert.equal(guardarProgreso(progreso, otroStorage), true);
  assert.deepEqual(leerProgreso(otroStorage), progreso);
});

test('leerProgreso devuelve progreso vacío si no hay datos guardados o el JSON es inválido', () => {
  assert.deepEqual(leerProgreso(crearStorageFalso()), PROGRESO_VACIO);
  assert.deepEqual(leerProgreso(crearStorageFalso({ [CLAVE_PROGRESO]: '' })), PROGRESO_VACIO);

  const contenidosInvalidos = [
    '{no es json',
    'null',
    '42',
    '"texto"',
    '[]',
    '{}',
    '{"version":2,"resueltos":["a"]}',
    '{"version":1,"resueltos":"no es arreglo"}',
    '{"version":1}',
  ];
  for (const contenido of contenidosInvalidos) {
    assert.deepEqual(
      leerProgreso(crearStorageFalso({ [CLAVE_PROGRESO]: contenido })),
      PROGRESO_VACIO,
      'Debe devolver progreso vacío con: ' + contenido,
    );
  }
});

test('leerProgreso devuelve progreso vacío si getItem lanza un error o el storage no es válido', () => {
  const storageQueLanza = {
    getItem() {
      throw new Error('almacenamiento bloqueado');
    },
  };
  assert.deepEqual(leerProgreso(storageQueLanza), PROGRESO_VACIO);

  for (const storageInvalido of [null, undefined, {}, 'texto', 42, { getItem: 'no es función' }]) {
    assert.deepEqual(leerProgreso(storageInvalido), PROGRESO_VACIO);
  }
});

test('guardarProgreso devuelve false sin lanzar si setItem falla o no hay storage utilizable', () => {
  const progreso = { version: 1, resueltos: ['logica/algoritmos/1.1'] };

  const storageQueLanza = {
    setItem() {
      throw new Error('cuota llena');
    },
  };
  assert.equal(guardarProgreso(progreso, storageQueLanza), false);

  for (const storageInvalido of [null, undefined, {}, 'texto', 42, { setItem: 'no es función' }]) {
    assert.equal(guardarProgreso(progreso, storageInvalido), false);
  }
});

test('sin argumento de storage se usa el localStorage del navegador si existe', () => {
  const storage = crearStorageFalso();
  const resultado = conWindow({ localStorage: storage }, () => {
    const guardado = guardarProgreso({ version: 1, resueltos: ['logica/algoritmos/1.1'] });
    return { guardado, leido: leerProgreso() };
  });

  assert.equal(resultado.guardado, true);
  assert.deepEqual(resultado.leido, { version: 1, resueltos: ['logica/algoritmos/1.1'] });
  assert.deepEqual(JSON.parse(storage.datos.get(CLAVE_PROGRESO)), {
    version: 1,
    resueltos: ['logica/algoritmos/1.1'],
  });
});

test('sin window (Node) o con localStorage bloqueado no lanza y devuelve vacío o false', () => {
  const sinWindow = conWindow(undefined, () => {
    return {
      leido: leerProgreso(),
      guardado: guardarProgreso({ version: 1, resueltos: ['a/b/1'] }),
    };
  });
  assert.deepEqual(sinWindow.leido, PROGRESO_VACIO);
  assert.equal(sinWindow.guardado, false);

  const windowBloqueada = {};
  Object.defineProperty(windowBloqueada, 'localStorage', {
    get() {
      throw new Error('acceso denegado');
    },
    configurable: true,
  });
  const bloqueado = conWindow(windowBloqueada, () => {
    return {
      leido: leerProgreso(),
      guardado: guardarProgreso({ version: 1, resueltos: ['a/b/1'] }),
    };
  });
  assert.deepEqual(bloqueado.leido, PROGRESO_VACIO);
  assert.equal(bloqueado.guardado, false);

  const windowSinStorage = conWindow({}, () => {
    return {
      leido: leerProgreso(),
      guardado: guardarProgreso({ version: 1, resueltos: ['a/b/1'] }),
    };
  });
  assert.deepEqual(windowSinStorage.leido, PROGRESO_VACIO);
  assert.equal(windowSinStorage.guardado, false);
});
