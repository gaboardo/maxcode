(function (global) {
  'use strict';

  var esNode = typeof module !== 'undefined' && module.exports;
  var logica = esNode ? require('./logica.js') : global.MaxcodeLogica;

  var CLAVE_PROGRESO = 'maxcode_progreso_v1';

  function obtenerStorageGlobal() {
    try {
      if (typeof window !== 'undefined' && window) {
        return window.localStorage || null;
      }
    } catch (error) {
      return null;
    }
    return null;
  }

  function resolverStorage(storage, usarGlobal) {
    if (usarGlobal) {
      return obtenerStorageGlobal();
    }
    return storage || null;
  }

  function leerProgreso(storage) {
    var almacen = resolverStorage(storage, arguments.length === 0);
    if (!almacen || typeof almacen.getItem !== 'function') {
      return logica.crearProgresoVacio();
    }

    var crudo;
    try {
      crudo = almacen.getItem(CLAVE_PROGRESO);
    } catch (error) {
      return logica.crearProgresoVacio();
    }

    if (typeof crudo !== 'string' || crudo === '') {
      return logica.crearProgresoVacio();
    }

    try {
      return logica.normalizarProgreso(JSON.parse(crudo));
    } catch (error) {
      return logica.crearProgresoVacio();
    }
  }

  function guardarProgreso(progreso, storage) {
    var normalizado = logica.normalizarProgreso(progreso);
    var almacen = resolverStorage(storage, arguments.length < 2);
    if (!almacen || typeof almacen.setItem !== 'function') {
      return false;
    }

    try {
      almacen.setItem(CLAVE_PROGRESO, JSON.stringify(normalizado));
      return true;
    } catch (error) {
      return false;
    }
  }

  var api = {
    CLAVE_PROGRESO: CLAVE_PROGRESO,
    leerProgreso: leerProgreso,
    guardarProgreso: guardarProgreso,
  };

  if (esNode) {
    module.exports = api;
  }
  if (global) {
    global.MaxcodeAlmacen = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
