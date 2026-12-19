'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const RAIZ = path.join(__dirname, '..');
const CODIGO_SW = fs.readFileSync(path.join(RAIZ, 'sw.js'), 'utf8');
const CODIGO_APP = fs.readFileSync(path.join(RAIZ, 'js', 'app.js'), 'utf8');

function crearEntornoSw(opciones = {}) {
  const oyentes = {};
  const llamadas = { abrir: [], addAll: [], borrar: [], match: [], fetch: [], skipWaiting: 0, claim: 0 };
  const almacen = new Map();
  const respuestas = opciones.respuestas || new Map();
  const cachesExistentes = opciones.cachesExistentes || [];

  const caches = {
    open: async (nombre) => {
      llamadas.abrir.push(nombre);
      if (!almacen.has(nombre)) {
        almacen.set(nombre, []);
      }
      return {
        addAll: async (lista) => {
          llamadas.addAll.push({ nombre, lista: Array.from(lista) });
          almacen.set(nombre, Array.from(lista));
        },
      };
    },
    keys: async () => Array.from(new Set([...cachesExistentes, ...almacen.keys()])),
    delete: async (clave) => {
      llamadas.borrar.push(clave);
      almacen.delete(clave);
      return true;
    },
    match: async (peticion) => {
      const url = typeof peticion === 'string' ? peticion : peticion.url;
      llamadas.match.push(url);
      return respuestas.get(url);
    },
  };

  const fetchFalso = async (peticion) => {
    const url = typeof peticion === 'string' ? peticion : peticion.url;
    llamadas.fetch.push(url);
    return { ok: true, origen: 'red', url };
  };

  const self = {
    location: { origin: 'https://maxcode.test' },
    addEventListener: (tipo, oyente) => {
      oyentes[tipo] = oyente;
    },
    skipWaiting: async () => {
      llamadas.skipWaiting += 1;
    },
    clients: {
      claim: async () => {
        llamadas.claim += 1;
      },
    },
  };

  vm.runInNewContext(CODIGO_SW, { self, caches, fetch: fetchFalso, URL }, { filename: 'sw.js' });
  return { oyentes, llamadas };
}

async function dispararCiclo(oyente) {
  let espera = null;
  oyente({
    waitUntil: (promesa) => {
      espera = promesa;
    },
  });
  await espera;
}

test('install cachea la raíz y todos los archivos locales necesarios, y todos existen', async () => {
  const { oyentes, llamadas } = crearEntornoSw();

  assert.equal(typeof oyentes.install, 'function');
  await dispararCiclo(oyentes.install);

  assert.equal(llamadas.addAll.length, 1);
  const lista = llamadas.addAll[0].lista;
  assert.equal(lista.length, 15);
  for (const requerido of [
    './',
    './index.html',
    './styles.css',
    './contenido.json',
    './js/logica.js',
    './js/almacen.js',
    './js/python.js',
    './js/editor.js',
    './js/app.js',
  ]) {
    assert.ok(lista.includes(requerido), 'falta en la caché: ' + requerido);
  }
  for (const recurso of lista) {
    if (recurso === './') {
      continue;
    }
    assert.ok(fs.existsSync(path.join(RAIZ, recurso.replace(/^\.\//, ''))), 'no existe el archivo ' + recurso);
  }
  assert.equal(llamadas.skipWaiting, 1);
});

test('activate borra las cachés antiguas, conserva la actual y toma control de los clientes', async () => {
  const { oyentes, llamadas } = crearEntornoSw({ cachesExistentes: ['maxcode-v0', 'otra-cache'] });

  await dispararCiclo(oyentes.install);
  await dispararCiclo(oyentes.activate);

  assert.deepEqual(llamadas.borrar.slice().sort(), ['maxcode-v0', 'otra-cache']);
  assert.equal(llamadas.claim, 1);
});

test('sw.js usa la caché maxcode-1.4.1 y limpia maxcode-1.4.0 al activarse', async () => {
  const { oyentes, llamadas } = crearEntornoSw({
    cachesExistentes: ['maxcode-1.4.0', 'maxcode-1.3.1', 'maxcode-1.2.0'],
  });

  assert.match(CODIGO_SW, /var CACHE = 'maxcode-1\.4\.1'/);

  await dispararCiclo(oyentes.install);
  assert.deepEqual(llamadas.abrir, ['maxcode-1.4.1']);

  await dispararCiclo(oyentes.activate);
  assert.ok(llamadas.borrar.includes('maxcode-1.4.0'), 'debe borrar maxcode-1.4.0');
  assert.ok(llamadas.borrar.includes('maxcode-1.3.1'), 'debe borrar maxcode-1.3.1');
  assert.ok(llamadas.borrar.includes('maxcode-1.2.0'), 'debe borrar maxcode-1.2.0');
  assert.ok(!llamadas.borrar.includes('maxcode-1.4.1'), 'no debe borrar la caché actual');
});

test('fetch responde desde la caché si existe y recurre a la red si no está cacheado', async () => {
  const respuestaCache = { ok: true, origen: 'cache' };
  const { oyentes, llamadas } = crearEntornoSw({
    respuestas: new Map([['https://maxcode.test/styles.css', respuestaCache]]),
  });

  let respondida = null;
  oyentes.fetch({
    request: { method: 'GET', url: 'https://maxcode.test/styles.css' },
    respondWith: (promesa) => {
      respondida = promesa;
    },
  });
  assert.equal(await respondida, respuestaCache);
  assert.equal(llamadas.fetch.length, 0);

  let respondidaRed = null;
  oyentes.fetch({
    request: { method: 'GET', url: 'https://maxcode.test/no-cacheado.json' },
    respondWith: (promesa) => {
      respondidaRed = promesa;
    },
  });
  const respuestaRed = await respondidaRed;
  assert.equal(respuestaRed.origen, 'red');
  assert.deepEqual(llamadas.fetch, ['https://maxcode.test/no-cacheado.json']);
});

test('fetch ignora peticiones que no son GET o que van a otro origen', () => {
  const { oyentes, llamadas } = crearEntornoSw();
  let respondio = false;
  const responder = () => {
    respondio = true;
  };

  oyentes.fetch({ request: { method: 'POST', url: 'https://maxcode.test/guardar' }, respondWith: responder });
  oyentes.fetch({ request: { method: 'GET', url: 'https://otro-origen.test/app.js' }, respondWith: responder });

  assert.equal(respondio, false);
  assert.equal(llamadas.match.length, 0);
  assert.equal(llamadas.fetch.length, 0);
});

test('js/app.js registra sw.js solo si el navegador soporta service workers y tolera fallos', () => {
  assert.match(CODIGO_APP, /'serviceWorker' in navigator/);
  assert.match(CODIGO_APP, /navigator\.serviceWorker\.register\('sw\.js'\)/);
  assert.match(CODIGO_APP, /\.catch\(function \(\) \{/);
});
