'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.join(__dirname, '..');
const RUTA_EDITOR = path.join(RAIZ, 'js', 'editor.js');
const CODIGO_EDITOR = fs.existsSync(RUTA_EDITOR) ? fs.readFileSync(RUTA_EDITOR, 'utf8') : '';
const Editor = CODIGO_EDITOR
  ? require(RUTA_EDITOR)
  : {
      indentar: () => { throw new Error('js/editor.js no existe todavía'); },
      desindentar: () => { throw new Error('js/editor.js no existe todavía'); },
      nuevaLinea: () => { throw new Error('js/editor.js no existe todavía'); },
      alternarComentario: () => { throw new Error('js/editor.js no existe todavía'); },
      moverLineas: () => { throw new Error('js/editor.js no existe todavía'); },
      autoCerrar: () => { throw new Error('js/editor.js no existe todavía'); },
      tokenizarPython: () => { throw new Error('js/editor.js no existe todavía'); },
    };

test('indentar: cursor colapsado inserta 4 espacios y selección indenta sus líneas', () => {
  assert.deepEqual(Editor.indentar('x = 1', 0, 0), { texto: '    x = 1', inicio: 4, fin: 4 });
  assert.deepEqual(Editor.indentar('abc', 1, 1), { texto: 'a    bc', inicio: 5, fin: 5 });

  assert.deepEqual(Editor.indentar('hola', 1, 3), { texto: '    hola', inicio: 5, fin: 7 });
  assert.deepEqual(Editor.indentar('uno\ndos', 0, 3), { texto: '    uno\ndos', inicio: 4, fin: 7 });

  const multi = Editor.indentar('uno\ndos\ntres', 0, 7);
  assert.equal(multi.texto, '    uno\n    dos\ntres');
  assert.equal(multi.inicio, 4);
  assert.equal(multi.fin, 15);
  assert.equal(multi.texto.slice(multi.inicio, multi.fin), 'uno\n    dos');

  const vacia = Editor.indentar('a\n\nb', 0, 4);
  assert.equal(vacia.texto, '    a\n    \n    b');
  assert.equal(vacia.inicio, 4);
  assert.equal(vacia.fin, 16);
});

test('desindentar: quita hasta 4 espacios o un tabulador por línea y ajusta la selección', () => {
  assert.deepEqual(Editor.desindentar('    x = 1', 9, 9), { texto: 'x = 1', inicio: 5, fin: 5 });
  assert.deepEqual(Editor.desindentar('  hola', 6, 6), { texto: 'hola', inicio: 4, fin: 4 });
  assert.deepEqual(Editor.desindentar('      seis', 10, 10), { texto: '  seis', inicio: 6, fin: 6 });
  assert.deepEqual(Editor.desindentar('\tx', 2, 2), { texto: 'x', inicio: 1, fin: 1 });
  assert.deepEqual(Editor.desindentar('\t d', 3, 3), { texto: ' d', inicio: 2, fin: 2 });
  assert.deepEqual(Editor.desindentar('    x', 2, 2), { texto: 'x', inicio: 0, fin: 0 });

  const todas = Editor.desindentar('    a\n  b\nc\n\t d', 0, 15);
  assert.equal(todas.texto, 'a\nb\nc\n d');
  assert.equal(todas.inicio, 0);
  assert.equal(todas.fin, 8);

  const seleccion = Editor.desindentar('    uno\n    dos', 4, 15);
  assert.equal(seleccion.texto, 'uno\ndos');
  assert.equal(seleccion.inicio, 0);
  assert.equal(seleccion.fin, 7);
  assert.equal(seleccion.texto.slice(seleccion.inicio, seleccion.fin), 'uno\ndos');

  assert.deepEqual(Editor.desindentar('a\n  b', 0, 5), { texto: 'a\nb', inicio: 0, fin: 3 });
});

test('nuevaLinea: conserva la sangría, añade 4 espacios tras ":" y reemplaza la selección', () => {
  assert.deepEqual(Editor.nuevaLinea('x = 1', 5, 5), { texto: 'x = 1\n', inicio: 6, fin: 6 });
  assert.deepEqual(
    Editor.nuevaLinea('    print("a")', 14, 14),
    { texto: '    print("a")\n    ', inicio: 19, fin: 19 }
  );
  assert.deepEqual(
    Editor.nuevaLinea('if edad >= 18:', 14, 14),
    { texto: 'if edad >= 18:\n    ', inicio: 19, fin: 19 }
  );
  assert.deepEqual(
    Editor.nuevaLinea('    if x:', 9, 9),
    { texto: '    if x:\n        ', inicio: 18, fin: 18 }
  );
  assert.deepEqual(
    Editor.nuevaLinea('if x:   ', 8, 8),
    { texto: 'if x:   \n    ', inicio: 13, fin: 13 }
  );
  assert.deepEqual(Editor.nuevaLinea('if x', 4, 4), { texto: 'if x\n', inicio: 5, fin: 5 });
  assert.deepEqual(Editor.nuevaLinea('hola mundo', 4, 10), { texto: 'hola\n', inicio: 5, fin: 5 });
  assert.deepEqual(
    Editor.nuevaLinea('    if x: y', 10, 11),
    { texto: '    if x: \n        ', inicio: 19, fin: 19 }
  );
});

test('alternarComentario: comenta, descomenta y respeta líneas en blanco y sangría', () => {
  assert.deepEqual(Editor.alternarComentario('x = 1', 5, 5), { texto: '# x = 1', inicio: 7, fin: 7 });
  assert.deepEqual(Editor.alternarComentario('    x = 1', 9, 9), { texto: '    # x = 1', inicio: 11, fin: 11 });
  assert.deepEqual(Editor.alternarComentario('x = 1', 0, 0), { texto: '# x = 1', inicio: 2, fin: 2 });
  assert.deepEqual(Editor.alternarComentario('  x', 3, 3), { texto: '  # x', inicio: 5, fin: 5 });

  const bloque = Editor.alternarComentario('a\nb', 0, 3);
  assert.equal(bloque.texto, '# a\n# b');
  assert.equal(bloque.inicio, 2);
  assert.equal(bloque.fin, 7);

  const conSalto = Editor.alternarComentario('a\nb\nc', 0, 4);
  assert.equal(conSalto.texto, '# a\n# b\nc');
  assert.equal(conSalto.inicio, 2);
  assert.equal(conSalto.fin, 8);
  assert.equal(conSalto.texto.slice(conSalto.inicio, conSalto.fin), 'a\n# b\n');

  const interno = Editor.alternarComentario('hola', 1, 3);
  assert.equal(interno.texto, '# hola');
  assert.equal(interno.inicio, 3);
  assert.equal(interno.fin, 5);
  assert.equal(interno.texto.slice(interno.inicio, interno.fin), 'ol');

  assert.deepEqual(Editor.alternarComentario('# a\nb', 0, 5), { texto: '# # a\n# b', inicio: 2, fin: 9 });
  assert.deepEqual(Editor.alternarComentario('# x = 1', 7, 7), { texto: 'x = 1', inicio: 5, fin: 5 });
  assert.deepEqual(Editor.alternarComentario('    # x = 1', 11, 11), { texto: '    x = 1', inicio: 9, fin: 9 });
  assert.deepEqual(Editor.alternarComentario('#x = 1', 6, 6), { texto: 'x = 1', inicio: 5, fin: 5 });

  const conBlancas = Editor.alternarComentario('# a\n\n# b', 0, 8);
  assert.equal(conBlancas.texto, 'a\n\nb');
  assert.equal(conBlancas.inicio, 0);
  assert.equal(conBlancas.fin, 4);

  assert.deepEqual(Editor.alternarComentario('   ', 0, 3), { texto: '   ', inicio: 0, fin: 3 });
});

test('moverLineas: sube y baja la línea o el bloque, y no hace nada en los extremos', () => {
  assert.deepEqual(Editor.moverLineas('a\nb\nc', 0, 0, 1), { texto: 'b\na\nc', inicio: 2, fin: 2 });
  assert.deepEqual(Editor.moverLineas('a\nb\nc', 2, 2, -1), { texto: 'b\na\nc', inicio: 0, fin: 0 });

  const bloqueAbajo = Editor.moverLineas('a\nb\nc\nd', 2, 5, 1);
  assert.equal(bloqueAbajo.texto, 'a\nd\nb\nc');
  assert.equal(bloqueAbajo.inicio, 4);
  assert.equal(bloqueAbajo.fin, 7);
  assert.equal(bloqueAbajo.texto.slice(bloqueAbajo.inicio, bloqueAbajo.fin), 'b\nc');

  const bloqueArriba = Editor.moverLineas('a\nb\nc\nd', 2, 5, -1);
  assert.equal(bloqueArriba.texto, 'b\nc\na\nd');
  assert.equal(bloqueArriba.inicio, 0);
  assert.equal(bloqueArriba.fin, 3);
  assert.equal(bloqueArriba.texto.slice(bloqueArriba.inicio, bloqueArriba.fin), 'b\nc');

  assert.deepEqual(Editor.moverLineas('a\nb', 0, 0, -1), { texto: 'a\nb', inicio: 0, fin: 0 });
  assert.deepEqual(Editor.moverLineas('a\nb', 2, 2, 1), { texto: 'a\nb', inicio: 2, fin: 2 });
  assert.deepEqual(Editor.moverLineas('a\nb', 0, 3, -1), { texto: 'a\nb', inicio: 0, fin: 3 });
  assert.deepEqual(Editor.moverLineas('a\nb', 0, 3, 1), { texto: 'a\nb', inicio: 0, fin: 3 });

  const conSalto = Editor.moverLineas('a\nb\nc', 0, 2, 1);
  assert.equal(conSalto.texto, 'b\na\nc');
  assert.equal(conSalto.inicio, 2);
  assert.equal(conSalto.fin, 4);
  assert.equal(conSalto.texto.slice(conSalto.inicio, conSalto.fin), 'a\n');

  const desigual = Editor.moverLineas('uno\ndos\ntres\ncuatro', 4, 12, 1);
  assert.equal(desigual.texto, 'uno\ncuatro\ndos\ntres');
  assert.equal(desigual.inicio, 11);
  assert.equal(desigual.fin, 19);
  assert.equal(desigual.texto.slice(desigual.inicio, desigual.fin), 'dos\ntres');
});

test('autoCerrar: inserta parejas, envuelve selección y devuelve null para otros caracteres', () => {
  assert.deepEqual(Editor.autoCerrar('', 0, 0, '('), { texto: '()', inicio: 1, fin: 1 });
  assert.deepEqual(Editor.autoCerrar('print', 5, 5, '('), { texto: 'print()', inicio: 6, fin: 6 });
  assert.deepEqual(Editor.autoCerrar('x', 1, 1, '['), { texto: 'x[]', inicio: 2, fin: 2 });
  assert.deepEqual(Editor.autoCerrar('x', 1, 1, '"'), { texto: 'x""', inicio: 2, fin: 2 });
  assert.deepEqual(Editor.autoCerrar('x', 0, 0, "'"), { texto: "''x", inicio: 1, fin: 1 });

  assert.deepEqual(Editor.autoCerrar('hola', 0, 4, '('), { texto: '(hola)', inicio: 1, fin: 5 });
  assert.deepEqual(Editor.autoCerrar('v"alo"r', 2, 5, '"'), { texto: 'v""alo""r', inicio: 3, fin: 6 });

  assert.equal(Editor.autoCerrar('x', 0, 0, '{'), null);
  assert.equal(Editor.autoCerrar('x', 0, 0, ')'), null);
  assert.equal(Editor.autoCerrar('x', 0, 0, 'a'), null);
  assert.equal(Editor.autoCerrar('x', 0, 0, ''), null);
  assert.equal(Editor.autoCerrar('x', 0, 0, undefined), null);
});

test('tokenizarPython: clasifica tokens y conserva el texto exacto', () => {
  assert.deepEqual(Editor.tokenizarPython(''), []);

  assert.deepEqual(Editor.tokenizarPython('print("Hola")'), [
    { tipo: 'funcion', texto: 'print' },
    { tipo: 'operador', texto: '(' },
    { tipo: 'cadena', texto: '"Hola"' },
    { tipo: 'operador', texto: ')' },
  ]);

  assert.deepEqual(Editor.tokenizarPython('def saludar():'), [
    { tipo: 'palabraClave', texto: 'def' },
    { tipo: 'texto', texto: ' saludar' },
    { tipo: 'operador', texto: '():' },
  ]);

  assert.deepEqual(Editor.tokenizarPython('x = 1'), [
    { tipo: 'texto', texto: 'x ' },
    { tipo: 'operador', texto: '=' },
    { tipo: 'texto', texto: ' ' },
    { tipo: 'numero', texto: '1' },
  ]);

  assert.deepEqual(Editor.tokenizarPython('print(3.5, 10 // 2)'), [
    { tipo: 'funcion', texto: 'print' },
    { tipo: 'operador', texto: '(' },
    { tipo: 'numero', texto: '3.5' },
    { tipo: 'operador', texto: ',' },
    { tipo: 'texto', texto: ' ' },
    { tipo: 'numero', texto: '10' },
    { tipo: 'texto', texto: ' ' },
    { tipo: 'operador', texto: '//' },
    { tipo: 'texto', texto: ' ' },
    { tipo: 'numero', texto: '2' },
    { tipo: 'operador', texto: ')' },
  ]);

  assert.deepEqual(Editor.tokenizarPython("print('Hola')"), [
    { tipo: 'funcion', texto: 'print' },
    { tipo: 'operador', texto: '(' },
    { tipo: 'cadena', texto: "'Hola'" },
    { tipo: 'operador', texto: ')' },
  ]);

  assert.deepEqual(Editor.tokenizarPython('if nota >= 11 and not aprobado: # fin'), [
    { tipo: 'palabraClave', texto: 'if' },
    { tipo: 'texto', texto: ' nota ' },
    { tipo: 'operador', texto: '>=' },
    { tipo: 'texto', texto: ' ' },
    { tipo: 'numero', texto: '11' },
    { tipo: 'texto', texto: ' ' },
    { tipo: 'palabraClave', texto: 'and' },
    { tipo: 'texto', texto: ' ' },
    { tipo: 'palabraClave', texto: 'not' },
    { tipo: 'texto', texto: ' aprobado' },
    { tipo: 'operador', texto: ':' },
    { tipo: 'texto', texto: ' ' },
    { tipo: 'comentario', texto: '# fin' },
  ]);

  const conAlmohadilla = Editor.tokenizarPython('print("no # es comentario")  # sí');
  assert.deepEqual(conAlmohadilla, [
    { tipo: 'funcion', texto: 'print' },
    { tipo: 'operador', texto: '(' },
    { tipo: 'cadena', texto: '"no # es comentario"' },
    { tipo: 'operador', texto: ')' },
    { tipo: 'texto', texto: '  ' },
    { tipo: 'comentario', texto: '# sí' },
  ]);

  assert.deepEqual(Editor.tokenizarPython('print("dice \\"hola\\"")'), [
    { tipo: 'funcion', texto: 'print' },
    { tipo: 'operador', texto: '(' },
    { tipo: 'cadena', texto: '"dice \\"hola\\""' },
    { tipo: 'operador', texto: ')' },
  ]);

  const variado = 'total = len([True, False, None, "a"]) # nota\nfor i in range(3):\n    print(total % i)';
  const tokens = Editor.tokenizarPython(variado);
  assert.equal(tokens.map((t) => t.texto).join(''), variado);
  assert.deepEqual(tokens.filter((t) => t.tipo === 'palabraClave').map((t) => t.texto), ['True', 'False', 'None', 'for', 'in']);
  assert.deepEqual(tokens.filter((t) => t.tipo === 'funcion').map((t) => t.texto), ['len', 'range', 'print']);

  const multilinea = 'if x:\n    print(1) # uno';
  assert.deepEqual(Editor.tokenizarPython(multilinea), [
    { tipo: 'palabraClave', texto: 'if' },
    { tipo: 'texto', texto: ' x' },
    { tipo: 'operador', texto: ':' },
    { tipo: 'texto', texto: '\n    ' },
    { tipo: 'funcion', texto: 'print' },
    { tipo: 'operador', texto: '(' },
    { tipo: 'numero', texto: '1' },
    { tipo: 'operador', texto: ')' },
    { tipo: 'texto', texto: ' ' },
    { tipo: 'comentario', texto: '# uno' },
  ]);

  const sinCerrar = 'x = "sin cerrar\nprint(1)';
  const tokensSinCerrar = Editor.tokenizarPython(sinCerrar);
  assert.equal(tokensSinCerrar.map((t) => t.texto).join(''), sinCerrar);
  assert.ok(tokensSinCerrar.some((t) => t.tipo === 'cadena' && t.texto === '"sin cerrar'));

  const acentos = 'print("¿Cómo estás?") + len(globalThis)';
  assert.equal(Editor.tokenizarPython(acentos).map((t) => t.texto).join(''), acentos);
});

test('js/editor.js es puro y no usa evaluación dinámica de código', () => {
  assert.ok(CODIGO_EDITOR.length > 0, 'js/editor.js debe existir');
  assert.doesNotMatch(CODIGO_EDITOR, /\beval\s*\(/);
  assert.doesNotMatch(CODIGO_EDITOR, /new\s+Function\b/);
  assert.doesNotMatch(CODIGO_EDITOR, /\bdocument\b/);
  assert.doesNotMatch(CODIGO_EDITOR, /\blocalStorage\b/);
});
