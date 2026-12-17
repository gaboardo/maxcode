(function () {
  'use strict';

  var CACHE = 'maxcode-v1';
  var ARCHIVOS = [
    './',
    './index.html',
    './styles.css',
    './contenido.json',
    './js/logica.js',
    './js/almacen.js',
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
