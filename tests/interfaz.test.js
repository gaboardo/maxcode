'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.join(__dirname, '..');
const APP = fs.readFileSync(path.join(RAIZ, 'js', 'app.js'), 'utf8');
const CSS = fs.readFileSync(path.join(RAIZ, 'styles.css'), 'utf8');

test('el título de la página y el hero mencionan lógica de programación y Python', () => {
  const HTML = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
  assert.match(HTML, /<title>Maxcode — Aprende lógica de programación y Python<\/title>/);
  assert.match(APP, /var TITULO_INICIO = 'Maxcode — Aprende lógica de programación y Python'/);
  assert.match(APP, /Aprende lógica de programación y Python en lecciones cortas\. Sin instalar nada\./);
  assert.match(APP, /Tu ruta de aprendizaje/);
});

test('el service worker usa la caché maxcode-1.2.0', () => {
  const SW = fs.readFileSync(path.join(RAIZ, 'sw.js'), 'utf8');
  assert.match(SW, /var CACHE = 'maxcode-1\.2\.0'/);
});

test('los ejercicios se envuelven en un form con submit (botón y Enter funcionan)', () => {
  assert.match(
    APP,
    /var formulario = el\(\s*'form',\s*\{\s*clase: 'ejercicio',\s*atributos: \{ novalidate: true \},/,
  );
  assert.match(APP, /formulario\.addEventListener\('submit'/);
});

test('la lección conserva el aviso de completada y el contador de ejercicios en vivo', () => {
  assert.match(APP, /clase: 'leccion-cabecera__estado'/);
  assert.match(APP, /clase: 'chip leccion-cabecera__resueltos'/);
  assert.match(APP, /querySelector\('\.leccion-cabecera__estado'\)/);
  assert.match(APP, /querySelector\('\.leccion-cabecera__resueltos'\)/);
  assert.match(CSS, /\.leccion-cabecera__estado:empty/);
});

test('los paneles de explicación y ejemplo tienen ids que sus aria-labelledby referencian', () => {
  for (const id of ['titulo-explicacion', 'titulo-ejemplo']) {
    assert.match(APP, new RegExp("aria-labelledby': '" + id + "'"));
    assert.match(APP, new RegExp("atributos: \\{ id: '" + id + "' \\}"));
  }
});

test('el inicio pinta todas las tarjetas de curso y el avance global', () => {
  assert.match(APP, /Logica\.calcularProgresoGlobal\(cursos, resueltos\)/);
  assert.match(APP, /cursos\.forEach\(function \(curso, indice\) \{/);
  assert.match(APP, /Avance del curso/);
  assert.match(APP, /Avance global de todos los cursos/);
});

test('los ejemplos multilínea se renderizan como bloque de código', () => {
  assert.match(APP, /el\('pre', \{ clase: 'panel__codigo' \}/);
  assert.match(CSS, /\.panel__codigo\s*\{/);
  assert.match(CSS, /white-space: pre-wrap/);
});
