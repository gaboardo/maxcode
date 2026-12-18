'use strict';

/*
 * MaxcodePython: intérprete propio y aislado del subconjunto de Python que
 * enseña el curso (principio 7 de la constitución, spec 003).
 * Módulo puro: sin DOM, sin almacenamiento y sin red. No usa evaluación
 * dinámica de código: analiza el código con su propio tokenizador y parser, y
 * lo ejecuta con su propio recorrido del árbol sintáctico.
 */
(function (raiz) {
  var RESERVADAS = new Set([
    'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break',
    'class', 'continue', 'def', 'del', 'elif', 'else', 'except', 'finally',
    'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal',
    'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield',
  ]);
  var MAX_PASOS_DEFECTO = 20000;
  var MAX_SALIDA_DEFECTO = 10000;
  var MAX_PROFUNDIDAD = 200;
  var MAX_TEXTO_GENERADO = 100000;

  // ---------------------------------------------------------------------------
  // Errores controlados
  // ---------------------------------------------------------------------------

  function errorControlado(mensaje, marca) {
    var e = new Error(mensaje);
    e.esPython = true;
    if (marca) e[marca] = true;
    return e;
  }

  function lanzarError(mensaje) {
    throw errorControlado(mensaje);
  }

  function lanzarLimite() {
    throw errorControlado('La ejecución superó el límite permitido.', 'esLimite');
  }

  function errorSintaxis(mensaje) {
    return errorControlado('Error de sintaxis: ' + mensaje);
  }

  // ---------------------------------------------------------------------------
  // Tokenizador por línea
  // ---------------------------------------------------------------------------

  function tokenizarLinea(texto, numLinea) {
    var tokens = [];
    var i = 0;
    var n = texto.length;
    while (i < n) {
      var c = texto.charAt(i);
      if (c === ' ' || c === '\t') { i++; continue; }
      if (c === '#') break;
      if (c >= '0' && c <= '9') {
        var j = i;
        while (j < n && texto.charAt(j) >= '0' && texto.charAt(j) <= '9') j++;
        var esFloat = false;
        if (j < n && texto.charAt(j) === '.' && j + 1 < n && texto.charAt(j + 1) >= '0' && texto.charAt(j + 1) <= '9') {
          esFloat = true;
          j++;
          while (j < n && texto.charAt(j) >= '0' && texto.charAt(j) <= '9') j++;
        }
        tokens.push({ tipo: 'NUM', valor: parseFloat(texto.slice(i, j)), esFloat: esFloat, linea: numLinea });
        i = j;
        continue;
      }
      if (c === '"' || c === "'") {
        var comilla = c;
        var k = i + 1;
        var valor = '';
        var cerrada = false;
        while (k < n) {
          var ch = texto.charAt(k);
          if (ch === '\\') {
            if (k + 1 >= n) throw errorSintaxis('falta cerrar las comillas en la línea ' + numLinea + '.');
            var sig = texto.charAt(k + 1);
            if (sig === 'n') valor += '\n';
            else if (sig === 't') valor += '\t';
            else if (sig === 'r') valor += '\r';
            else if (sig === '\\') valor += '\\';
            else if (sig === '"') valor += '"';
            else if (sig === "'") valor += "'";
            else valor += '\\' + sig;
            k += 2;
            continue;
          }
          if (ch === comilla) { cerrada = true; k++; break; }
          valor += ch;
          k++;
        }
        if (!cerrada) throw errorSintaxis('falta cerrar las comillas en la línea ' + numLinea + '.');
        tokens.push({ tipo: 'STR', valor: valor, linea: numLinea });
        i = k;
        continue;
      }
      if ((c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z') || c === '_') {
        var m = i + 1;
        while (m < n) {
          var d = texto.charAt(m);
          if ((d >= 'A' && d <= 'Z') || (d >= 'a' && d <= 'z') || d === '_' || (d >= '0' && d <= '9')) m++;
          else break;
        }
        tokens.push({ tipo: 'NAME', valor: texto.slice(i, m), linea: numLinea });
        i = m;
        continue;
      }
      var dos = texto.slice(i, i + 2);
      if (dos === '==' || dos === '!=' || dos === '<=' || dos === '>=' || dos === '//') {
        tokens.push({ tipo: 'OP', valor: dos, linea: numLinea });
        i += 2;
        continue;
      }
      if ('+-*/%<>()[].,:='.indexOf(c) !== -1) {
        tokens.push({ tipo: 'OP', valor: c, linea: numLinea });
        i++;
        continue;
      }
      throw errorSintaxis('no se entiende la línea ' + numLinea + '.');
    }
    tokens.push({ tipo: 'EOF', valor: '', linea: numLinea });
    return tokens;
  }

  // ---------------------------------------------------------------------------
  // Parser de expresiones (sobre la lista de tokens de una línea)
  // ---------------------------------------------------------------------------

  function analizarExpresion(tokens, numLinea) {
    var lista = tokens.concat([{ tipo: 'EOF', valor: '', linea: numLinea }]);
    var p = 0;

    function actual() { return lista[p]; }
    function esOp(valor) { var t = lista[p]; return t.tipo === 'OP' && t.valor === valor; }
    function esNombre(valor) { var t = lista[p]; return t.tipo === 'NAME' && t.valor === valor; }
    function fallo() { lanzarError('Error de sintaxis: no se entiende la línea ' + numLinea + '.'); }
    function exigirOp(valor) {
      if (!esOp(valor)) fallo();
      p++;
    }

    function parseOr() {
      var izq = parseAnd();
      while (esNombre('or')) {
        p++;
        var der = parseAnd();
        izq = { tipo: 'BoolOp', op: 'or', izq: izq, der: der };
      }
      return izq;
    }

    function parseAnd() {
      var izq = parseNot();
      while (esNombre('and')) {
        p++;
        var der = parseNot();
        izq = { tipo: 'BoolOp', op: 'and', izq: izq, der: der };
      }
      return izq;
    }

    function parseNot() {
      if (esNombre('not')) {
        p++;
        return { tipo: 'UnaryOp', op: 'not', expr: parseNot() };
      }
      return parseComparacion();
    }

    function parseComparacion() {
      var primero = parseSuma();
      var resto = [];
      while (true) {
        var t = actual();
        if (t.tipo === 'OP' && (t.valor === '==' || t.valor === '!=' || t.valor === '<' || t.valor === '>' || t.valor === '<=' || t.valor === '>=')) {
          p++;
          resto.push({ op: t.valor, expr: parseSuma() });
        } else {
          break;
        }
      }
      if (resto.length === 0) return primero;
      return { tipo: 'Compare', primero: primero, resto: resto };
    }

    function parseSuma() {
      var izq = parseTermino();
      while (true) {
        var t = actual();
        if (t.tipo === 'OP' && (t.valor === '+' || t.valor === '-')) {
          p++;
          izq = { tipo: 'BinOp', op: t.valor, izq: izq, der: parseTermino() };
        } else {
          break;
        }
      }
      return izq;
    }

    function parseTermino() {
      var izq = parseUnario();
      while (true) {
        var t = actual();
        if (t.tipo === 'OP' && (t.valor === '*' || t.valor === '/' || t.valor === '//' || t.valor === '%')) {
          p++;
          izq = { tipo: 'BinOp', op: t.valor, izq: izq, der: parseUnario() };
        } else {
          break;
        }
      }
      return izq;
    }

    function parseUnario() {
      var t = actual();
      if (t.tipo === 'OP' && (t.valor === '-' || t.valor === '+')) {
        p++;
        return { tipo: 'UnaryOp', op: t.valor, expr: parseUnario() };
      }
      return parsePostfijo();
    }

    function parsePostfijo() {
      var expr = parsePrimario();
      while (true) {
        if (esOp('(')) {
          p++;
          var args = [];
          if (!esOp(')')) {
            args.push(parseOr());
            while (esOp(',')) {
              p++;
              args.push(parseOr());
            }
          }
          exigirOp(')');
          expr = { tipo: 'Call', funcion: expr, args: args };
        } else if (esOp('[')) {
          p++;
          var indice = parseOr();
          exigirOp(']');
          expr = { tipo: 'Index', objeto: expr, indice: indice };
        } else if (esOp('.')) {
          p++;
          var nombre = actual();
          if (nombre.tipo !== 'NAME') fallo();
          p++;
          expr = { tipo: 'Attr', objeto: expr, nombre: nombre.valor };
        } else {
          break;
        }
      }
      return expr;
    }

    function parsePrimario() {
      var t = actual();
      if (t.tipo === 'NUM') {
        p++;
        return { tipo: 'Literal', valor: t.valor, esFloat: !!t.esFloat };
      }
      if (t.tipo === 'STR') {
        p++;
        return { tipo: 'Literal', valor: t.valor, esFloat: false };
      }
      if (t.tipo === 'NAME') {
        if (t.valor === 'True') { p++; return { tipo: 'Literal', valor: true, esFloat: false }; }
        if (t.valor === 'False') { p++; return { tipo: 'Literal', valor: false, esFloat: false }; }
        if (t.valor === 'None') { p++; return { tipo: 'Literal', valor: null, esFloat: false }; }
        if (RESERVADAS.has(t.valor)) fallo();
        p++;
        return { tipo: 'Nombre', nombre: t.valor };
      }
      if (t.tipo === 'OP' && t.valor === '(') {
        p++;
        var expr = parseOr();
        exigirOp(')');
        return expr;
      }
      if (t.tipo === 'OP' && t.valor === '[') {
        p++;
        var elementos = [];
        if (!esOp(']')) {
          elementos.push(parseOr());
          while (esOp(',')) {
            p++;
            elementos.push(parseOr());
          }
        }
        exigirOp(']');
        return { tipo: 'Lista', elementos: elementos };
      }
      fallo();
    }

    var resultado = parseOr();
    if (actual().tipo !== 'EOF') fallo();
    return resultado;
  }

  // ---------------------------------------------------------------------------
  // Parser de programa (líneas, sangría y bloques)
  // ---------------------------------------------------------------------------

  function prepararLineas(codigo) {
    var crudas = codigo.replace(/\r\n?/g, '\n').split('\n');
    var lineas = [];
    for (var idx = 0; idx < crudas.length; idx++) {
      var num = idx + 1;
      var cruda = crudas[idx];
      var pos = 0;
      var indent = 0;
      while (pos < cruda.length) {
        var c = cruda.charAt(pos);
        if (c === ' ') { indent += 1; pos++; }
        else if (c === '\t') { indent += 4; pos++; }
        else break;
      }
      var resto = cruda.slice(pos);
      if (resto === '' || resto.charAt(0) === '#') continue;
      var tokens = tokenizarLinea(resto, num);
      if (tokens.length === 1) continue;
      lineas.push({ num: num, indent: indent, tokens: tokens });
    }
    return lineas;
  }

  function analizar(codigo) {
    var lineas = prepararLineas(codigo);
    var i = 0;

    function errorLinea(num) {
      lanzarError('Error de sintaxis: no se entiende la línea ' + num + '.');
    }

    function errorSangria(linea) {
      var anterior = i > 0 ? lineas[i - 1] : null;
      if (anterior && anterior.indent > linea.indent) {
        lanzarError('Indentación incorrecta: la línea ' + linea.num + ' no coincide con ninguna sangría anterior.');
      }
      lanzarError('Indentación incorrecta: sobra sangría en la línea ' + linea.num + '.');
    }

    function verificarColon(linea) {
      var t = linea.tokens;
      if (t.length < 3 || t[t.length - 2].tipo !== 'OP' || t[t.length - 2].valor !== ':') {
        lanzarError("Error de sintaxis: falta ':' al final de la línea " + linea.num + '.');
      }
    }

    function parseBloqueObligatorio(cabecera, indentCabecera, enFuncion) {
      if (i >= lineas.length || lineas[i].indent <= indentCabecera) {
        lanzarError('Error de sintaxis: se esperaba un bloque con sangría después de la línea ' + cabecera.num + '.');
      }
      var indentCuerpo = lineas[i].indent;
      return parseSecuencia(indentCuerpo, enFuncion);
    }

    function parseIf(enFuncion) {
      var cabecera = lineas[i];
      var indentCabecera = cabecera.indent;
      verificarColon(cabecera);
      var condTokens = cabecera.tokens.slice(1, -2);
      var cond = analizarExpresion(condTokens, cabecera.num);
      i++;
      var cuerpo = parseBloqueObligatorio(cabecera, indentCabecera, enFuncion);
      var ramas = [{ cond: cond, cuerpo: cuerpo }];
      var sino = null;
      var elseTomado = false;
      while (i < lineas.length) {
        var siguiente = lineas[i];
        if (siguiente.indent > indentCabecera) errorSangria(siguiente);
        if (siguiente.indent < indentCabecera) break;
        var t0 = siguiente.tokens[0];
        if (!(t0.tipo === 'NAME' && (t0.valor === 'elif' || t0.valor === 'else'))) break;
        if (elseTomado) break;
        if (t0.valor === 'elif') {
          verificarColon(siguiente);
          var condElifTokens = siguiente.tokens.slice(1, -2);
          var condElif = analizarExpresion(condElifTokens, siguiente.num);
          i++;
          var cuerpoElif = parseBloqueObligatorio(siguiente, indentCabecera, enFuncion);
          ramas.push({ cond: condElif, cuerpo: cuerpoElif });
        } else {
          verificarColon(siguiente);
          var restoElse = siguiente.tokens.slice(1, -2);
          if (restoElse.length !== 0) errorLinea(siguiente.num);
          i++;
          sino = parseBloqueObligatorio(siguiente, indentCabecera, enFuncion);
          elseTomado = true;
        }
      }
      return { tipo: 'If', ramas: ramas, sino: sino, linea: cabecera.num };
    }

    function parseFor(enFuncion) {
      var cabecera = lineas[i];
      verificarColon(cabecera);
      var resto = cabecera.tokens.slice(1, -2);
      if (resto.length < 3 || resto[0].tipo !== 'NAME' || RESERVADAS.has(resto[0].valor) ||
          resto[1].tipo !== 'NAME' || resto[1].valor !== 'in') {
        errorLinea(cabecera.num);
      }
      var variable = resto[0].valor;
      var iterable = analizarExpresion(resto.slice(2), cabecera.num);
      i++;
      var cuerpo = parseBloqueObligatorio(cabecera, cabecera.indent, enFuncion);
      return { tipo: 'For', variable: variable, iterable: iterable, cuerpo: cuerpo, linea: cabecera.num };
    }

    function parseDef(enFuncion) {
      var cabecera = lineas[i];
      verificarColon(cabecera);
      var resto = cabecera.tokens.slice(1, -2);
      if (resto.length < 3 || resto[0].tipo !== 'NAME' || RESERVADAS.has(resto[0].valor) ||
          resto[1].tipo !== 'OP' || resto[1].valor !== '(') {
        errorLinea(cabecera.num);
      }
      var ultimo = resto[resto.length - 1];
      if (ultimo.tipo !== 'OP' || ultimo.valor !== ')') errorLinea(cabecera.num);
      var nombre = resto[0].valor;
      var params = [];
      var interior = resto.slice(2, -1);
      if (interior.length > 0) {
        for (var k = 0; k < interior.length; k++) {
          var t = interior[k];
          if (k % 2 === 0) {
            if (t.tipo !== 'NAME' || RESERVADAS.has(t.valor) || params.indexOf(t.valor) !== -1) errorLinea(cabecera.num);
            params.push(t.valor);
          } else if (t.tipo !== 'OP' || t.valor !== ',') {
            errorLinea(cabecera.num);
          }
        }
        if (interior.length % 2 === 0) errorLinea(cabecera.num);
      }
      i++;
      var cuerpo = parseBloqueObligatorio(cabecera, cabecera.indent, true);
      return { tipo: 'Def', nombre: nombre, params: params, cuerpo: cuerpo, linea: cabecera.num };
    }

    function parseSentencia(enFuncion) {
      var linea = lineas[i];
      var tokens = linea.tokens;
      var primero = tokens[0];
      if (primero.tipo === 'NAME') {
        if (primero.valor === 'if') return parseIf(enFuncion);
        if (primero.valor === 'for') return parseFor(enFuncion);
        if (primero.valor === 'def') return parseDef(enFuncion);
        if (primero.valor === 'pass') {
          if (tokens.length !== 2 || tokens[1].tipo !== 'EOF') errorLinea(linea.num);
          i++;
          return { tipo: 'Pass', linea: linea.num };
        }
        if (primero.valor === 'return') {
          if (!enFuncion) lanzarError("Error de sintaxis: 'return' solo puede usarse dentro de una función.");
          i++;
          var restoReturn = tokens.slice(1, -1);
          if (restoReturn.length === 0) return { tipo: 'Return', expr: null, linea: linea.num };
          var exprReturn = analizarExpresion(restoReturn, linea.num);
          return { tipo: 'Return', expr: exprReturn, linea: linea.num };
        }
      }
      i++;
      var contenido = tokens.slice(0, -1);
      if (contenido.length === 0) errorLinea(linea.num);
      var idxIgual = -1;
      for (var k = 0; k < contenido.length; k++) {
        if (contenido[k].tipo === 'OP' && contenido[k].valor === '=') { idxIgual = k; break; }
      }
      if (idxIgual !== -1) {
        if (idxIgual !== 1 || contenido[0].tipo !== 'NAME' || RESERVADAS.has(contenido[0].valor)) {
          errorLinea(linea.num);
        }
        var rhs = contenido.slice(2);
        if (rhs.length === 0) errorLinea(linea.num);
        for (var r = 0; r < rhs.length; r++) {
          if (rhs[r].tipo === 'OP' && rhs[r].valor === '=') errorLinea(linea.num);
        }
        var exprAsig = analizarExpresion(rhs, linea.num);
        return { tipo: 'Assign', nombre: contenido[0].valor, expr: exprAsig, linea: linea.num };
      }
      var exprSuelta = analizarExpresion(contenido, linea.num);
      return { tipo: 'ExprStmt', expr: exprSuelta, linea: linea.num };
    }

    function parseSecuencia(indentacion, enFuncion) {
      var cuerpo = [];
      while (i < lineas.length) {
        var linea = lineas[i];
        if (linea.indent < indentacion) break;
        if (linea.indent > indentacion) errorSangria(linea);
        var t0 = linea.tokens[0];
        if (t0.tipo === 'NAME' && (t0.valor === 'elif' || t0.valor === 'else')) {
          lanzarError("Error de sintaxis: 'elif' o 'else' sin un if que lo preceda en la línea " + linea.num + '.');
        }
        cuerpo.push(parseSentencia(enFuncion));
      }
      return cuerpo;
    }

    var programa = parseSecuencia(0, false);
    if (i < lineas.length) errorSangria(lineas[i]);
    return programa;
  }

  // ---------------------------------------------------------------------------
  // Valores, formato y operaciones puras
  // ---------------------------------------------------------------------------

  function esFloat(v) {
    return !!v && typeof v === 'object' && v.__py === 'float';
  }

  function crearFloat(n) {
    return { __py: 'float', valor: n === 0 ? 0 : n };
  }

  function normalizarCero(n) {
    return n === 0 ? 0 : n;
  }

  function formatearFloat(n) {
    if (Number.isNaN(n)) return 'nan';
    if (!Number.isFinite(n)) return n > 0 ? 'inf' : '-inf';
    var s = String(n);
    if (!/[.eE]/.test(s)) s += '.0';
    return s;
  }

  function representar(v) {
    if (typeof v === 'string') {
      var s = "'";
      for (var idx = 0; idx < v.length; idx++) {
        var ch = v.charAt(idx);
        if (ch === '\\') s += '\\\\';
        else if (ch === "'") s += "\\'";
        else if (ch === '\n') s += '\\n';
        else if (ch === '\t') s += '\\t';
        else if (ch === '\r') s += '\\r';
        else s += ch;
      }
      return s + "'";
    }
    return formatear(v);
  }

  function formatear(v) {
    if (v === null || v === undefined) return 'None';
    if (typeof v === 'boolean') return v ? 'True' : 'False';
    if (typeof v === 'number') return String(normalizarCero(v));
    if (typeof v === 'string') return v;
    if (esFloat(v)) return formatearFloat(v.valor);
    if (Array.isArray(v)) return '[' + v.map(representar).join(', ') + ']';
    if (v && v.__py === 'range') return 'range(' + v.inicio + ', ' + v.fin + ')';
    if (v && v.__py === 'funcion') return '<function ' + v.nombre + '>';
    if (v && v.__py === 'integrada') return '<built-in function ' + v.nombre + '>';
    return 'None';
  }

  function tipoDe(v) {
    if (v === null || v === undefined) return 'None';
    if (typeof v === 'boolean') return 'un booleano';
    if (typeof v === 'number' || esFloat(v)) return 'un número';
    if (typeof v === 'string') return 'un texto';
    if (Array.isArray(v)) return 'una lista';
    if (v && (v.__py === 'funcion' || v.__py === 'integrada')) return 'una función';
    if (v && v.__py === 'range') return 'un rango';
    return 'un valor';
  }

  function aNumero(v) {
    if (typeof v === 'boolean') return { esFloat: false, n: v ? 1 : 0 };
    if (typeof v === 'number') return { esFloat: false, n: v };
    if (esFloat(v)) return { esFloat: true, n: v.valor };
    return null;
  }

  function resultadoNum(esFlotante, n) {
    return esFlotante ? crearFloat(n) : normalizarCero(n);
  }

  function verdadero(v) {
    if (v === null || v === undefined) return false;
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v !== 0;
    if (typeof v === 'string') return v.length > 0;
    if (esFloat(v)) return v.valor !== 0;
    if (Array.isArray(v)) return v.length > 0;
    return true;
  }

  function iguales(a, b) {
    var na = aNumero(a);
    var nb = bNumero(b);
    if (na && nb) return na.n === nb.n;
    if (typeof a === 'string' && typeof b === 'string') return a === b;
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) return false;
      for (var k = 0; k < a.length; k++) {
        if (!iguales(a[k], b[k])) return false;
      }
      return true;
    }
    if (a === null && b === null) return true;
    return false;
  }

  function bNumero(v) { return aNumero(v); }

  function comparar(op, a, b) {
    if (op === '==') return iguales(a, b);
    if (op === '!=') return !iguales(a, b);
    var na = aNumero(a);
    var nb = aNumero(b);
    var orden = null;
    if (na && nb) {
      orden = na.n < nb.n ? -1 : (na.n > nb.n ? 1 : 0);
    } else if (typeof a === 'string' && typeof b === 'string') {
      orden = a < b ? -1 : (a > b ? 1 : 0);
    } else {
      lanzarError('Error de tipo: no se pueden comparar ' + tipoDe(a) + ' y ' + tipoDe(b) + '.');
    }
    if (op === '<') return orden < 0;
    if (op === '>') return orden > 0;
    if (op === '<=') return orden <= 0;
    return orden >= 0;
  }

  function aplicarBinOp(op, a, b) {
    if (op === '+') {
      if (typeof a === 'string' && typeof b === 'string') return a + b;
      if (Array.isArray(a) && Array.isArray(b)) return a.concat(b);
      var naMas = aNumero(a);
      var nbMas = aNumero(b);
      if (naMas && nbMas) return resultadoNum(naMas.esFloat || nbMas.esFloat, naMas.n + nbMas.n);
      lanzarError('Error de tipo: no se puede sumar ' + tipoDe(a) + ' y ' + tipoDe(b) + '.');
    }
    if (op === '-') {
      var naMenos = aNumero(a);
      var nbMenos = aNumero(b);
      if (!naMenos || !nbMenos) lanzarError('Error de tipo: se esperaba un número.');
      return resultadoNum(naMenos.esFloat || nbMenos.esFloat, naMenos.n - nbMenos.n);
    }
    if (op === '*') {
      if (typeof a === 'string' || typeof b === 'string') {
        var texto = typeof a === 'string' ? a : b;
        var otro = typeof a === 'string' ? b : a;
        if (typeof otro === 'number' && Number.isInteger(otro)) {
          if (otro <= 0) return '';
          if (texto.length * otro > MAX_TEXTO_GENERADO) lanzarLimite();
          return texto.repeat(otro);
        }
        if (esFloat(otro)) lanzarError('Error de tipo: no se puede multiplicar un texto por un número decimal.');
        lanzarError('Error de tipo: no se puede multiplicar un texto por ' + tipoDe(otro) + '.');
      }
      var naPor = aNumero(a);
      var nbPor = aNumero(b);
      if (!naPor || !nbPor) lanzarError('Error de tipo: se esperaba un número.');
      return resultadoNum(naPor.esFloat || nbPor.esFloat, naPor.n * nbPor.n);
    }
    var na = aNumero(a);
    var nb = aNumero(b);
    if (!na || !nb) lanzarError('Error de tipo: se esperaba un número.');
    if (op === '/') {
      if (nb.n === 0) lanzarError('División entre cero.');
      return crearFloat(na.n / nb.n);
    }
    if (op === '//') {
      if (nb.n === 0) lanzarError('División entre cero.');
      var cociente = Math.floor(na.n / nb.n);
      return (na.esFloat || nb.esFloat) ? crearFloat(cociente) : normalizarCero(cociente);
    }
    if (op === '%') {
      if (nb.n === 0) lanzarError('División entre cero.');
      var resto = na.n % nb.n;
      if (resto !== 0 && ((resto < 0) !== (nb.n < 0))) resto += nb.n;
      return (na.esFloat || nb.esFloat) ? crearFloat(resto) : normalizarCero(resto);
    }
    lanzarError('Error de tipo: operación no disponible.');
  }

  // ---------------------------------------------------------------------------
  // Ejecución
  // ---------------------------------------------------------------------------

  function ejecutar(codigo, opciones) {
    if (typeof codigo !== 'string') {
      return { ok: true, salida: '', error: null };
    }
    var op = (opciones && typeof opciones === 'object') ? opciones : {};
    var maxPasos = (Number.isFinite(op.maxPasos) && op.maxPasos >= 0) ? Math.floor(op.maxPasos) : MAX_PASOS_DEFECTO;
    var maxSalida = (Number.isFinite(op.maxSalida) && op.maxSalida >= 0) ? Math.floor(op.maxSalida) : MAX_SALIDA_DEFECTO;
    var entrada = Array.isArray(op.entrada) ? op.entrada.slice() : [];

    var programa;
    try {
      programa = analizar(codigo);
    } catch (e) {
      if (e && e.esPython) return { ok: false, salida: '', error: e.message };
      return { ok: false, salida: '', error: 'Error interno del intérprete.' };
    }

    var pasos = 0;
    var salida = '';
    var indiceEntrada = 0;
    var profundidad = 0;

    var global = new Map();
    var integradas = ['print', 'len', 'int', 'str', 'input', 'range'];
    for (var ig = 0; ig < integradas.length; ig++) {
      global.set(integradas[ig], { __py: 'integrada', nombre: integradas[ig] });
    }

    function paso() {
      pasos++;
      if (pasos > maxPasos) lanzarLimite();
    }

    function escribir(texto) {
      if (salida.length + texto.length > maxSalida) lanzarLimite();
      salida += texto;
    }

    function leerVariable(entorno, nombre) {
      if (entorno.locales && entorno.locales.has(nombre)) return entorno.locales.get(nombre);
      if (entorno.global.has(nombre)) return entorno.global.get(nombre);
      lanzarError('Nombre no definido: ' + nombre);
    }

    function asignarVariable(entorno, nombre, valor) {
      if (entorno.locales) entorno.locales.set(nombre, valor);
      else entorno.global.set(nombre, valor);
    }

    function llamarIntegrada(nombre, args) {
      if (nombre === 'print') {
        var partes = [];
        for (var p = 0; p < args.length; p++) partes.push(formatear(args[p]));
        escribir(partes.join(' ') + '\n');
        return null;
      }
      if (nombre === 'len') {
        if (args.length !== 1) lanzarError('Error de tipo: len() espera 1 argumento.');
        var vLen = args[0];
        if (typeof vLen === 'string' || Array.isArray(vLen)) return vLen.length;
        lanzarError('Error de tipo: len() solo funciona con textos o listas.');
      }
      if (nombre === 'int') {
        if (args.length !== 1) lanzarError('Error de tipo: int() espera 1 argumento.');
        var vInt = args[0];
        if (typeof vInt === 'boolean') return vInt ? 1 : 0;
        if (typeof vInt === 'number') return normalizarCero(Math.trunc(vInt));
        if (esFloat(vInt)) return normalizarCero(Math.trunc(vInt.valor));
        if (typeof vInt === 'string') {
          var sInt = vInt.trim();
          if (/^[+-]?\d+$/.test(sInt)) return normalizarCero(parseInt(sInt, 10));
          lanzarError('Error de valor: int() no pudo convertir "' + vInt + '" en un número entero.');
        }
        lanzarError('Error de tipo: int() solo funciona con números o textos.');
      }
      if (nombre === 'str') {
        if (args.length !== 1) lanzarError('Error de tipo: str() espera 1 argumento.');
        return formatear(args[0]);
      }
      if (nombre === 'input') {
        if (args.length > 1) lanzarError('Error de tipo: input() espera 0 o 1 argumento.');
        if (args.length === 1) {
          if (typeof args[0] !== 'string') lanzarError('Error de tipo: input() espera un texto como mensaje.');
          escribir(args[0]);
        }
        if (indiceEntrada < entrada.length) {
          var dato = entrada[indiceEntrada];
          indiceEntrada++;
          return typeof dato === 'string' ? dato : String(dato);
        }
        return '';
      }
      if (nombre === 'range') {
        if (args.length < 1 || args.length > 3) {
          lanzarError('Error de tipo: range() espera 1, 2 o 3 números enteros.');
        }
        for (var r = 0; r < args.length; r++) {
          if (typeof args[r] !== 'number' || !Number.isInteger(args[r])) {
            lanzarError('Error de tipo: range() espera 1, 2 o 3 números enteros.');
          }
        }
        var inicio = 0;
        var fin = 0;
        var inc = 1;
        if (args.length === 1) {
          fin = args[0];
        } else if (args.length === 2) {
          inicio = args[0];
          fin = args[1];
        } else {
          inicio = args[0];
          fin = args[1];
          inc = args[2];
        }
        if (inc === 0) lanzarError('Error de valor: range() no admite un paso de 0.');
        return { __py: 'range', inicio: inicio, fin: fin, paso: inc };
      }
      return null;
    }

    function llamarFuncion(fn, args) {
      if (args.length !== fn.params.length) {
        var espera = fn.params.length === 1 ? '1 argumento' : fn.params.length + ' argumentos';
        lanzarError('Error de tipo: la función ' + fn.nombre + ' espera ' + espera + ' y recibió ' + args.length + '.');
      }
      profundidad++;
      if (profundidad > MAX_PROFUNDIDAD) {
        profundidad--;
        lanzarLimite();
      }
      try {
        var locales = new Map();
        for (var k = 0; k < fn.params.length; k++) locales.set(fn.params[k], args[k]);
        var entornoLocal = { locales: locales, global: global };
        try {
          ejecutarSentencias(fn.cuerpo, entornoLocal);
          return null;
        } catch (e) {
          if (e && e.esRetorno) return e.valor;
          throw e;
        }
      } finally {
        profundidad--;
      }
    }

    function evaluar(expr, entorno) {
      paso();
      if (expr.tipo === 'Literal') {
        return expr.esFloat ? crearFloat(expr.valor) : expr.valor;
      }
      if (expr.tipo === 'Nombre') {
        return leerVariable(entorno, expr.nombre);
      }
      if (expr.tipo === 'Lista') {
        var elementos = [];
        for (var e = 0; e < expr.elementos.length; e++) elementos.push(evaluar(expr.elementos[e], entorno));
        return elementos;
      }
      if (expr.tipo === 'UnaryOp') {
        if (expr.op === 'not') return !verdadero(evaluar(expr.expr, entorno));
        var vUn = evaluar(expr.expr, entorno);
        var nUn = aNumero(vUn);
        if (!nUn) lanzarError('Error de tipo: se esperaba un número.');
        if (expr.op === '-') return resultadoNum(nUn.esFloat, -nUn.n);
        return resultadoNum(nUn.esFloat, nUn.n);
      }
      if (expr.tipo === 'BinOp') {
        var izqBin = evaluar(expr.izq, entorno);
        var derBin = evaluar(expr.der, entorno);
        return aplicarBinOp(expr.op, izqBin, derBin);
      }
      if (expr.tipo === 'BoolOp') {
        var izqBool = evaluar(expr.izq, entorno);
        if (expr.op === 'and') return verdadero(izqBool) ? evaluar(expr.der, entorno) : izqBool;
        return verdadero(izqBool) ? izqBool : evaluar(expr.der, entorno);
      }
      if (expr.tipo === 'Compare') {
        var actual = evaluar(expr.primero, entorno);
        for (var c = 0; c < expr.resto.length; c++) {
          var siguiente = evaluar(expr.resto[c].expr, entorno);
          if (!comparar(expr.resto[c].op, actual, siguiente)) return false;
          actual = siguiente;
        }
        return true;
      }
      if (expr.tipo === 'Attr') {
        var objetoAttr = evaluar(expr.objeto, entorno);
        return { __py: 'metodo', objeto: objetoAttr, nombre: expr.nombre };
      }
      if (expr.tipo === 'Index') {
        var objetoIdx = evaluar(expr.objeto, entorno);
        var indiceVal = evaluar(expr.indice, entorno);
        if (typeof indiceVal !== 'number' || !Number.isInteger(indiceVal)) {
          lanzarError('Error de tipo: los índices deben ser números enteros.');
        }
        if (Array.isArray(objetoIdx)) {
          var idxLista = indiceVal;
          if (idxLista < 0) idxLista += objetoIdx.length;
          if (idxLista < 0 || idxLista >= objetoIdx.length) {
            lanzarError('Error de índice: la posición ' + indiceVal + ' no existe en la lista de ' + objetoIdx.length + ' elementos.');
          }
          return objetoIdx[idxLista];
        }
        if (typeof objetoIdx === 'string') {
          var idxTexto = indiceVal;
          if (idxTexto < 0) idxTexto += objetoIdx.length;
          if (idxTexto < 0 || idxTexto >= objetoIdx.length) {
            lanzarError('Error de índice: la posición ' + indiceVal + ' no existe en el texto de ' + objetoIdx.length + ' caracteres.');
          }
          return objetoIdx.charAt(idxTexto);
        }
        lanzarError('Error de tipo: solo se puede indexar un texto o una lista.');
      }
      if (expr.tipo === 'Call') {
        var callee = evaluar(expr.funcion, entorno);
        var args = [];
        for (var a = 0; a < expr.args.length; a++) args.push(evaluar(expr.args[a], entorno));
        if (callee && callee.__py === 'metodo') {
          if (callee.nombre === 'append') {
            if (!Array.isArray(callee.objeto)) lanzarError('Error de tipo: solo las listas tienen el método append.');
            if (args.length !== 1) lanzarError('Error de tipo: append() espera 1 argumento.');
            callee.objeto.push(args[0]);
            return null;
          }
          lanzarError('Error de tipo: el método ' + callee.nombre + '() no está disponible.');
        }
        if (callee && callee.__py === 'integrada') return llamarIntegrada(callee.nombre, args);
        if (callee && callee.__py === 'funcion') return llamarFuncion(callee, args);
        var nombreCallee = expr.funcion.tipo === 'Nombre' ? expr.funcion.nombre : null;
        lanzarError('Error de tipo: ' + (nombreCallee ? nombreCallee + ' no es una función.' : 'el valor no es una función.'));
      }
      return null;
    }

    function ejecutarSentencia(s, entorno) {
      paso();
      if (s.tipo === 'Assign') {
        var valor = evaluar(s.expr, entorno);
        asignarVariable(entorno, s.nombre, valor);
        return;
      }
      if (s.tipo === 'ExprStmt') {
        evaluar(s.expr, entorno);
        return;
      }
      if (s.tipo === 'Pass') return;
      if (s.tipo === 'Return') {
        var valorRet = s.expr ? evaluar(s.expr, entorno) : null;
        var errorRet = errorControlado('retorno', 'esRetorno');
        errorRet.valor = valorRet;
        throw errorRet;
      }
      if (s.tipo === 'If') {
        for (var r = 0; r < s.ramas.length; r++) {
          if (verdadero(evaluar(s.ramas[r].cond, entorno))) {
            ejecutarSentencias(s.ramas[r].cuerpo, entorno);
            return;
          }
        }
        if (s.sino) ejecutarSentencias(s.sino, entorno);
        return;
      }
      if (s.tipo === 'For') {
        var iterable = evaluar(s.iterable, entorno);
        if (!iterable || iterable.__py !== 'range') {
          lanzarError('Error de tipo: for solo puede recorrer un range(...).');
        }
        var v = iterable.inicio;
        var pasoRango = iterable.paso;
        while (pasoRango > 0 ? v < iterable.fin : v > iterable.fin) {
          paso();
          asignarVariable(entorno, s.variable, v);
          ejecutarSentencias(s.cuerpo, entorno);
          v += pasoRango;
        }
        return;
      }
      if (s.tipo === 'Def') {
        asignarVariable(entorno, s.nombre, { __py: 'funcion', nombre: s.nombre, params: s.params, cuerpo: s.cuerpo });
        return;
      }
    }

    function ejecutarSentencias(sentencias, entorno) {
      for (var k = 0; k < sentencias.length; k++) ejecutarSentencia(sentencias[k], entorno);
    }

    try {
      ejecutarSentencias(programa, { locales: null, global: global });
      return { ok: true, salida: salida, error: null };
    } catch (e) {
      if (e && e.esLimite) return { ok: false, salida: salida, error: 'La ejecución superó el límite permitido.' };
      if (e instanceof RangeError) return { ok: false, salida: salida, error: 'La ejecución superó el límite permitido.' };
      if (e && e.esPython && e.message) return { ok: false, salida: salida, error: e.message };
      return { ok: false, salida: salida, error: 'Error interno del intérprete.' };
    }
  }

  var api = { ejecutar: ejecutar };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (raiz) {
    raiz.MaxcodePython = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
