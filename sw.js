(function () {
  'use strict';

  var CACHE = 'maxcode-1.4.0';
  var ARCHIVOS = [
    './',
    './index.html',
    './fuentes.css',
    './styles.css',
    './contenido.json',
    './fuentes/PressStart2P-400.woff2',
    './fuentes/SpaceGrotesk-400.woff2',
    './fuentes/SpaceGrotesk-700.woff2',
    './fuentes/JetBrainsMono-400.woff2',
    './fuentes/JetBrainsMono-500.woff2',
    './js/logica.js',
    './js/almacen.js',
    './js/python.js',
    './js/editor.js',
    './js/app.js',
  ];

  self.addEventListener('install', function (evento) {
    evento.waitUntil(
      caches
        .open(CACHE)
        .then(function (cache) {
          return cache.addAll(ARCHIVOS);
        })
        .then(function () {
          return self.skipWaiting();
        })
    );
  });

  self.addEventListener('activate', function (evento) {
    evento.waitUntil(
      caches
        .keys()
        .then(function (claves) {
          return Promise.all(
            claves
              .filter(function (clave) {
                return clave !== CACHE;
              })
              .map(function (clave) {
                return caches.delete(clave);
              })
          );
        })
        .then(function () {
          return self.clients.claim();
        })
    );
  });

  self.addEventListener('fetch', function (evento) {
    var peticion = evento.request;

    if (peticion.method !== 'GET') {
      return;
    }

    var url = new URL(peticion.url);
    if (url.origin !== self.location.origin) {
      return;
    }

    evento.respondWith(
      caches.match(peticion).then(function (respuestaCache) {
        if (respuestaCache) {
          return respuestaCache;
        }
        return fetch(peticion);
      })
    );
  });
})();
