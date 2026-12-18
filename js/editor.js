'use strict';

/*
 * MaxcodeEditor: transformaciones puras del editor de código y tokenizador
 * para el resaltado de sintaxis de Python. No toca el DOM ni el almacenamiento:
 * recibe texto e índices de selección (como los de un textarea) y devuelve
 * el texto y la selección resultantes.
 */
(function (raiz) {
  function calcularLineas(texto) {
    var lineas = [];
    var inicio = 0;
    for (var i = 0; i <= texto.length; i++) {
      if (i === texto.length || texto.charAt(i) === '\n') {
        lineas.push({ inicio: inicio, fin: i, contenido: texto.slice(inicio, i) });
        inicio = i + 1;
      }
    }
    return lineas;
  }

  function lineaDe(lineas, pos) {
    for (var k = lineas.length - 1; k >= 0; k--) {
      if (pos >= lineas[k].inicio) return k;
    }
    return 0;
  }

  function lineasTocadas(lineas, inicio, fin) {
    var primera = lineaDe(lineas, inicio);
    if (inicio === fin) return { primera: primera, ultima: primera };
    var ultima = lineaDe(lineas, fin);
    if (fin > inicio && lineas[ultima].inicio === fin) ultima--;
    if (ultima < primera) ultima = primera;
    return { primera: primera, ultima: ultima };
  }

  function sangriaInicial(contenido) {
    var m = /^[ \t]*/.exec(contenido);
    return m ? m[0].length : 0;
  }

  function indentar(texto, inicio, fin) {
    if (inicio === fin) {
      return {
        texto: texto.slice(0, inicio) + '    ' + texto.slice(inicio),
        inicio: inicio + 4,
        fin: inicio + 4,
      };
    }
    var lineas = calcularLineas(texto);
    var rango = lineasTocadas(lineas, inicio, fin);
    var nuevo = '';
    for (var k = 0; k < lineas.length; k++) {
      var agregar = k >= rango.primera && k <= rango.ultima ? '    ' : '';
      nuevo += agregar + lineas[k].contenido;
      if (k < lineas.length - 1) nuevo += '\n';
    }
    var tocadas = rango.ultima - rango.primera + 1;
    return { texto: nuevo, inicio: inicio + 4, fin: fin + 4 * tocadas };
  }

  function desindentar(texto, inicio, fin) {
    var lineas = calcularLineas(texto);
    var rango = lineasTocadas(lineas, inicio, fin);
    var quitar = [];
    var k;
    for (k = 0; k < lineas.length; k++) quitar.push(0);
    for (k = rango.primera; k <= rango.ultima; k++) {
      var contenido = lineas[k].contenido;
      if (contenido.charAt(0) === '\t') {
        quitar[k] = 1;
      } else {
        var cuenta = 0;
        while (cuenta < 4 && contenido.charAt(cuenta) === ' ') cuenta++;
        quitar[k] = cuenta;
      }
    }
    var nuevo = '';
    for (k = 0; k < lineas.length; k++) {
      nuevo += lineas[k].contenido.slice(quitar[k]);
      if (k < lineas.length - 1) nuevo += '\n';
    }
    function mapear(pos) {
      var idx = lineaDe(lineas, pos);
      var antes = 0;
      for (var j = 0; j < idx; j++) antes += quitar[j];
      var off = pos - lineas[idx].inicio;
      var nuevoOff = Math.max(0, off - quitar[idx]);
      return lineas[idx].inicio - antes + nuevoOff;
    }
    return { texto: nuevo, inicio: mapear(inicio), fin: mapear(fin) };
  }

  function nuevaLinea(texto, inicio, fin) {
    var lineas = calcularLineas(texto);
    var idx = lineaDe(lineas, inicio);
    var contenido = lineas[idx].contenido;
    var sangria = contenido.slice(0, sangriaInicial(contenido));
    var prefijo = texto.slice(lineas[idx].inicio, inicio).replace(/[ \t]+$/, '');
    var extra = prefijo.charAt(prefijo.length - 1) === ':' ? '    ' : '';
    var insertado = '\n' + sangria + extra;
    return {
      texto: texto.slice(0, inicio) + insertado + texto.slice(fin),
      inicio: inicio + insertado.length,
      fin: inicio + insertado.length,
    };
  }

  function alternarComentario(texto, inicio, fin) {
    var lineas = calcularLineas(texto);
    var rango = lineasTocadas(lineas, inicio, fin);
    var hayNoComentada = false;
    var k;
    for (k = rango.primera; k <= rango.ultima; k++) {
      var cont = lineas[k].contenido;
      if (/^[ \t]*$/.test(cont)) continue;
      var s = sangriaInicial(cont);
      if (cont.charAt(s) !== '#') hayNoComentada = true;
    }
    var modo = hayNoComentada ? 'poner' : 'quitar';
    var nuevasLineas = [];
    var acciones = [];
    for (k = 0; k < lineas.length; k++) {
      var contenido = lineas[k].contenido;
      if (k < rango.primera || k > rango.ultima || /^[ \t]*$/.test(contenido)) {
        nuevasLineas.push(contenido);
        acciones.push({ tipo: 'igual', sangria: 0, n: 0 });
        continue;
      }
      var sangria = sangriaInicial(contenido);
      var resto = contenido.slice(sangria);
      if (modo === 'poner') {
        nuevasLineas.push(contenido.slice(0, sangria) + '# ' + resto);
        acciones.push({ tipo: 'poner', sangria: sangria, n: 2 });
      } else {
        var n = 0;
        if (resto.indexOf('# ') === 0) n = 2;
        else if (resto.charAt(0) === '#') n = 1;
        nuevasLineas.push(contenido.slice(0, sangria) + resto.slice(n));
        acciones.push({ tipo: 'quitar', sangria: sangria, n: n });
      }
    }
    var nuevoTexto = nuevasLineas.join('\n');
    var iniciosNuevos = [];
    var acumulado = 0;
    for (k = 0; k < nuevasLineas.length; k++) {
      iniciosNuevos.push(acumulado);
      acumulado += nuevasLineas[k].length + 1;
    }
    function mapear(pos) {
      var idx = lineaDe(lineas, pos);
      var off = pos - lineas[idx].inicio;
      var accion = acciones[idx];
      var nuevoOff = off;
      if (accion.tipo === 'poner') {
        nuevoOff = off >= accion.sangria ? off + accion.n : off;
      } else if (accion.tipo === 'quitar') {
        nuevoOff = off <= accion.sangria ? off : Math.max(accion.sangria, off - accion.n);
      }
      return iniciosNuevos[idx] + nuevoOff;
    }
    return { texto: nuevoTexto, inicio: mapear(inicio), fin: mapear(fin) };
  }

  function moverLineas(texto, inicio, fin, direccion) {
    if (direccion !== -1 && direccion !== 1) {
      return { texto: texto, inicio: inicio, fin: fin };
    }
    var lineas = calcularLineas(texto);
    var rango = lineasTocadas(lineas, inicio, fin);
    var primera = rango.primera;
    var ultima = rango.ultima;
    var contenidos = [];
    for (var k = 0; k < lineas.length; k++) contenidos.push(lineas[k].contenido);
    var delta = 0;
    if (direccion === -1) {
      if (primera === 0) return { texto: texto, inicio: inicio, fin: fin };
      var anterior = contenidos[primera - 1];
      delta = -(anterior.length + 1);
      var bloqueArriba = contenidos.slice(primera, ultima + 1);
      var reemplazoArriba = bloqueArriba.concat([anterior]);
      Array.prototype.splice.apply(contenidos, [primera - 1, ultima - primera + 2].concat(reemplazoArriba));
    } else {
      if (ultima === lineas.length - 1) return { texto: texto, inicio: inicio, fin: fin };
      var siguiente = contenidos[ultima + 1];
      delta = siguiente.length + 1;
      var bloqueAbajo = contenidos.slice(primera, ultima + 1);
      var reemplazoAbajo = [siguiente].concat(bloqueAbajo);
      Array.prototype.splice.apply(contenidos, [primera, ultima - primera + 2].concat(reemplazoAbajo));
    }
    return { texto: contenidos.join('\n'), inicio: inicio + delta, fin: fin + delta };
  }

  function autoCerrar(texto, inicio, fin, caracter) {
    var cierre;
    if (caracter === '(') cierre = ')';
    else if (caracter === '[') cierre = ']';
    else if (caracter === '"') cierre = '"';
    else if (caracter === "'") cierre = "'";
    else return null;
    if (inicio === fin) {
      return {
        texto: texto.slice(0, inicio) + caracter + cierre + texto.slice(fin),
        inicio: inicio + 1,
        fin: inicio + 1,
      };
    }
    var seleccion = texto.slice(inicio, fin);
    return {
      texto: texto.slice(0, inicio) + caracter + seleccion + cierre + texto.slice(fin),
      inicio: inicio + 1,
      fin: fin + 1,
    };
  }

  var PALABRAS_CLAVE = {
    def: true, return: true, if: true, elif: true, else: true, for: true, in: true,
    and: true, or: true, not: true, True: true, False: true, None: true, pass: true,
  };
  var FUNCIONES = { print: true, len: true, int: true, str: true, input: true, range: true };
  var OPERADORES = '+-*/%<>=!&|^~()[]{}.,:;@';

  function tokenizarPython(texto) {
    var fuente = typeof texto === 'string' ? texto : '';
    var tokens = [];
    function agregar(tipo, txt) {
      if (!txt) return;
      var ultimo = tokens[tokens.length - 1];
      if (ultimo && ultimo.tipo === tipo) ultimo.texto += txt;
      else tokens.push({ tipo: tipo, texto: txt });
    }
    var n = fuente.length;
    var i = 0;
    while (i < n) {
      var c = fuente.charAt(i);
      if (c === '#') {
        var jComentario = i + 1;
        while (jComentario < n && fuente.charAt(jComentario) !== '\n') jComentario++;
        agregar('comentario', fuente.slice(i, jComentario));
        i = jComentario;
        continue;
      }
      if (c === '"' || c === "'") {
        var comilla = c;
        var jCadena = i + 1;
        while (jCadena < n) {
          var ch = fuente.charAt(jCadena);
          if (ch === '\\') {
            if (jCadena + 1 < n && fuente.charAt(jCadena + 1) !== '\n') {
              jCadena += 2;
              continue;
            }
            jCadena++;
            continue;
          }
          if (ch === comilla) { jCadena++; break; }
          if (ch === '\n') break;
          jCadena++;
        }
        agregar('cadena', fuente.slice(i, jCadena));
        i = jCadena;
        continue;
      }
      if (c >= '0' && c <= '9') {
        var jNumero = i;
        while (jNumero < n && fuente.charAt(jNumero) >= '0' && fuente.charAt(jNumero) <= '9') jNumero++;
        if (jNumero + 1 < n && fuente.charAt(jNumero) === '.' &&
            fuente.charAt(jNumero + 1) >= '0' && fuente.charAt(jNumero + 1) <= '9') {
          jNumero++;
          while (jNumero < n && fuente.charAt(jNumero) >= '0' && fuente.charAt(jNumero) <= '9') jNumero++;
        }
        agregar('numero', fuente.slice(i, jNumero));
        i = jNumero;
        continue;
      }
      if ((c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z') || c === '_') {
        var jPalabra = i + 1;
        while (jPalabra < n) {
          var d = fuente.charAt(jPalabra);
          if ((d >= 'A' && d <= 'Z') || (d >= 'a' && d <= 'z') || d === '_' || (d >= '0' && d <= '9')) jPalabra++;
          else break;
        }
        var palabra = fuente.slice(i, jPalabra);
        if (Object.prototype.hasOwnProperty.call(PALABRAS_CLAVE, palabra)) agregar('palabraClave', palabra);
        else if (Object.prototype.hasOwnProperty.call(FUNCIONES, palabra)) agregar('funcion', palabra);
        else agregar('texto', palabra);
        i = jPalabra;
        continue;
      }
      if (OPERADORES.indexOf(c) !== -1) {
        agregar('operador', c);
        i++;
        continue;
      }
      agregar('texto', c);
      i++;
    }
    return tokens;
  }

  var api = {
    indentar: indentar,
    desindentar: desindentar,
    nuevaLinea: nuevaLinea,
    alternarComentario: alternarComentario,
    moverLineas: moverLineas,
    autoCerrar: autoCerrar,
    tokenizarPython: tokenizarPython,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (raiz) {
    raiz.MaxcodeEditor = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
