(function (global) {
  'use strict';

  var PATRON_NUMERO = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/;

  function normalizarTexto(texto) {
    if (typeof texto !== 'string') {
      return '';
    }
    return texto.trim().replace(/\s+/g, ' ').toLowerCase();
  }

  function normalizarExpresion(texto) {
    if (typeof texto !== 'string') {
      return '';
    }
    return texto.replace(/\s+/g, '').toLowerCase();
  }

  var CARACTERES_OPERADOR = '=+-*/%<>!,:()[]{}.';

  function esCaracterOperador(caracter) {
    return caracter !== '' && CARACTERES_OPERADOR.indexOf(caracter) !== -1;
  }

  function normalizarCodigo(texto) {
    if (typeof texto !== 'string') {
      return '';
    }
    var recortado = texto.trim();
    var resultado = '';
    var i = 0;
    while (i < recortado.length) {
      var caracter = recortado.charAt(i);
      if (caracter === '"' || caracter === "'") {
        var cierre = caracter;
        resultado += caracter;
        i++;
        while (i < recortado.length) {
          var dentro = recortado.charAt(i);
          resultado += dentro;
          i++;
          if (dentro === '\\' && i < recortado.length) {
            resultado += recortado.charAt(i);
            i++;
          } else if (dentro === cierre) {
            break;
          }
        }
        continue;
      }
      if (/\s/.test(caracter)) {
        var j = i;
        while (j < recortado.length && /\s/.test(recortado.charAt(j))) {
          j++;
        }
        var anterior = resultado.charAt(resultado.length - 1);
        var siguiente = j < recortado.length ? recortado.charAt(j) : '';
        if (resultado !== '' && !esCaracterOperador(anterior) && !esCaracterOperador(siguiente)) {
          resultado += ' ';
        }
        i = j;
        continue;
      }
      resultado += caracter;
      i++;
    }
    return resultado;
  }

  function esNumeroValido(texto) {
    if (typeof texto !== 'string') {
      return false;
    }
    var recortado = texto.trim();
    return PATRON_NUMERO.test(recortado) && Number.isFinite(Number(recortado));
  }

  function compararRespuesta(entrada, correcta, regla) {
    if (typeof entrada !== 'string' || typeof correcta !== 'string') {
      return false;
    }
    if (regla === 'texto') {
      return normalizarTexto(entrada) === normalizarTexto(correcta);
    }
    if (regla === 'expresion') {
      return normalizarExpresion(entrada) === normalizarExpresion(correcta);
    }
    if (regla === 'codigo') {
      return normalizarCodigo(entrada) === normalizarCodigo(correcta);
    }
    if (regla === 'numero') {
      if (!esNumeroValido(entrada) || !esNumeroValido(correcta)) {
        return false;
      }
      return Number(entrada.trim()) === Number(correcta.trim());
    }
    return false;
  }

  function evaluarRespuesta(entrada, ejercicio) {
    if (typeof entrada !== 'string' || entrada.trim() === '') {
      return 'vacio';
    }
    if (!ejercicio || !compararRespuesta(entrada, ejercicio.respuestaCorrecta, ejercicio.comparacion)) {
      return 'incorrecto';
    }
    return 'correcto';
  }

  function claveEjercicio(cursoId, leccionId, ejercicioId) {
    if (typeof cursoId !== 'string' || cursoId === '' ||
        typeof leccionId !== 'string' || leccionId === '' ||
        typeof ejercicioId !== 'string' || ejercicioId === '') {
      return '';
    }
    return cursoId + '/' + leccionId + '/' + ejercicioId;
  }

  function crearProgresoVacio() {
    return { version: 1, resueltos: [] };
  }

  function normalizarProgreso(valor) {
    if (!valor || typeof valor !== 'object' || Array.isArray(valor)) {
      return crearProgresoVacio();
    }
    if (valor.version !== 1 || !Array.isArray(valor.resueltos)) {
      return crearProgresoVacio();
    }
    var vistos = new Set();
    var resueltos = [];
    for (var i = 0; i < valor.resueltos.length; i++) {
      var clave = valor.resueltos[i];
      if (typeof clave === 'string' && clave.trim() !== '' && !vistos.has(clave)) {
        vistos.add(clave);
        resueltos.push(clave);
      }
    }
    return { version: 1, resueltos: resueltos };
  }

  function agregarResuelto(progreso, clave) {
    var normalizado = normalizarProgreso(progreso);
    if (typeof clave !== 'string' || clave.trim() === '') {
      return normalizado;
    }
    if (normalizado.resueltos.indexOf(clave) === -1) {
      normalizado.resueltos.push(clave);
    }
    return normalizado;
  }

  function estaResuelto(clave, resueltos) {
    if (typeof clave !== 'string' || clave.trim() === '' || !Array.isArray(resueltos)) {
      return false;
    }
    return resueltos.indexOf(clave) !== -1;
  }

  function calcularLeccionCompletada(cursoId, leccion, resueltos) {
    if (!leccion || !Array.isArray(leccion.ejercicios) || leccion.ejercicios.length === 0) {
      return false;
    }
    if (!Array.isArray(resueltos)) {
      return false;
    }
    var resueltosSet = new Set(resueltos);
    for (var i = 0; i < leccion.ejercicios.length; i++) {
      var ejercicio = leccion.ejercicios[i];
      if (!ejercicio) {
        return false;
      }
      var clave = claveEjercicio(cursoId, leccion.id, ejercicio.id);
      if (!clave || !resueltosSet.has(clave)) {
        return false;
      }
    }
    return true;
  }

  function calcularProgresoCurso(curso, resueltos) {
    if (!curso || !Array.isArray(curso.lecciones) || curso.lecciones.length === 0) {
      return { totalLecciones: 0, completadas: 0, porcentaje: 0 };
    }
    var totalLecciones = curso.lecciones.length;
    var completadas = 0;
    for (var i = 0; i < totalLecciones; i++) {
      if (calcularLeccionCompletada(curso.id, curso.lecciones[i], resueltos)) {
        completadas++;
      }
    }
    var porcentaje = Math.round((completadas * 100) / totalLecciones);
    return { totalLecciones: totalLecciones, completadas: completadas, porcentaje: porcentaje };
  }

  function calcularProgresoGlobal(cursos, resueltos) {
    if (!Array.isArray(cursos)) {
      return { totalLecciones: 0, completadas: 0, porcentaje: 0 };
    }
    var totalLecciones = 0;
    var completadas = 0;
    for (var i = 0; i < cursos.length; i++) {
      var curso = cursos[i];
      if (!curso || !Array.isArray(curso.lecciones)) {
        continue;
      }
      totalLecciones += curso.lecciones.length;
      for (var j = 0; j < curso.lecciones.length; j++) {
        if (calcularLeccionCompletada(curso.id, curso.lecciones[j], resueltos)) {
          completadas++;
        }
      }
    }
    var porcentaje = totalLecciones === 0 ? 0 : Math.round((completadas * 100) / totalLecciones);
    return { totalLecciones: totalLecciones, completadas: completadas, porcentaje: porcentaje };
  }

  function buscarPrimeraLeccionPendiente(cursos, resueltos) {
    if (!Array.isArray(cursos)) {
      return null;
    }
    var lista = Array.isArray(resueltos) ? resueltos : [];
    var primera = null;
    for (var i = 0; i < cursos.length; i++) {
      var curso = cursos[i];
      if (!curso || !Array.isArray(curso.lecciones)) {
        continue;
      }
      for (var j = 0; j < curso.lecciones.length; j++) {
        var leccion = curso.lecciones[j];
        if (!leccion) {
          continue;
        }
        if (!primera) {
          primera = { curso: curso, leccion: leccion };
        }
        if (!calcularLeccionCompletada(curso.id, leccion, lista)) {
          return { curso: curso, leccion: leccion };
        }
      }
    }
    return primera;
  }

  function indiceEjercicioInicial(curso, leccion, resueltos) {
    if (!curso || typeof curso.id !== 'string' || curso.id === '') {
      return 0;
    }
    if (!leccion || typeof leccion.id !== 'string' || leccion.id === '') {
      return 0;
    }
    if (!Array.isArray(leccion.ejercicios) || leccion.ejercicios.length === 0) {
      return 0;
    }
    var lista = Array.isArray(resueltos) ? resueltos : [];
    for (var i = 0; i < leccion.ejercicios.length; i++) {
      var ejercicio = leccion.ejercicios[i];
      if (!ejercicio) {
        return 0;
      }
      var clave = claveEjercicio(curso.id, leccion.id, ejercicio.id);
      if (!estaResuelto(clave, lista)) {
        return i;
      }
    }
    return 0;
  }

  function buscarLeccionPorId(cursos, leccionId) {
    if (!Array.isArray(cursos) || typeof leccionId !== 'string' || leccionId === '') {
      return null;
    }
    for (var i = 0; i < cursos.length; i++) {
      var curso = cursos[i];
      if (!curso || !Array.isArray(curso.lecciones)) {
        continue;
      }
      for (var j = 0; j < curso.lecciones.length; j++) {
        var leccion = curso.lecciones[j];
        if (leccion && leccion.id === leccionId) {
          return { curso: curso, leccion: leccion };
        }
      }
    }
    return null;
  }

  function cursoTieneProgreso(curso, resueltos) {
    if (!curso || typeof curso !== 'object' ||
        typeof curso.id !== 'string' || curso.id === '' ||
        !Array.isArray(curso.lecciones) || !Array.isArray(resueltos)) {
      return false;
    }
    if (resueltos.length === 0) {
      return false;
    }
    var resueltosSet = new Set();
    for (var r = 0; r < resueltos.length; r++) {
      if (typeof resueltos[r] === 'string') {
        resueltosSet.add(resueltos[r]);
      }
    }
    for (var i = 0; i < curso.lecciones.length; i++) {
      var leccion = curso.lecciones[i];
      if (!leccion || !Array.isArray(leccion.ejercicios)) {
        continue;
      }
      for (var j = 0; j < leccion.ejercicios.length; j++) {
        var ejercicio = leccion.ejercicios[j];
        if (!ejercicio) {
          continue;
        }
        var clave = claveEjercicio(curso.id, leccion.id, ejercicio.id);
        if (clave !== '' && resueltosSet.has(clave)) {
          return true;
        }
      }
    }
    return false;
  }

  function buscarCursoPorId(cursos, cursoId) {
    if (!Array.isArray(cursos) || typeof cursoId !== 'string' || cursoId === '') {
      return null;
    }
    for (var i = 0; i < cursos.length; i++) {
      var curso = cursos[i];
      if (curso && typeof curso === 'object' && curso.id === cursoId) {
        return curso;
      }
    }
    return null;
  }

  function parsearHash(hash) {
    if (typeof hash !== 'string') {
      return { vista: 'inicio' };
    }
    var coincidencia = /^#\/(leccion|curso)\/([^/]+)$/.exec(hash);
    if (!coincidencia) {
      return { vista: 'inicio' };
    }
    var id;
    try {
      id = decodeURIComponent(coincidencia[2]);
    } catch (error) {
      return { vista: 'inicio' };
    }
    if (id === '') {
      return { vista: 'inicio' };
    }
    if (coincidencia[1] === 'curso') {
      return { vista: 'curso', cursoId: id };
    }
    return { vista: 'leccion', leccionId: id };
  }

  var api = {
    normalizarTexto: normalizarTexto,
    normalizarExpresion: normalizarExpresion,
    normalizarCodigo: normalizarCodigo,
    esNumeroValido: esNumeroValido,
    compararRespuesta: compararRespuesta,
    evaluarRespuesta: evaluarRespuesta,
    claveEjercicio: claveEjercicio,
    crearProgresoVacio: crearProgresoVacio,
    normalizarProgreso: normalizarProgreso,
    agregarResuelto: agregarResuelto,
    estaResuelto: estaResuelto,
    calcularLeccionCompletada: calcularLeccionCompletada,
    calcularProgresoCurso: calcularProgresoCurso,
    calcularProgresoGlobal: calcularProgresoGlobal,
    buscarPrimeraLeccionPendiente: buscarPrimeraLeccionPendiente,
    indiceEjercicioInicial: indiceEjercicioInicial,
    buscarLeccionPorId: buscarLeccionPorId,
    buscarCursoPorId: buscarCursoPorId,
    cursoTieneProgreso: cursoTieneProgreso,
    parsearHash: parsearHash,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (global) {
    global.MaxcodeLogica = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
