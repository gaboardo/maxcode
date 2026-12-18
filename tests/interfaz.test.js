'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.join(__dirname, '..');
const HTML = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
const APP = fs.readFileSync(path.join(RAIZ, 'js', 'app.js'), 'utf8');
const CSS = fs.readFileSync(path.join(RAIZ, 'styles.css'), 'utf8');

test('el título de la página y el hero mencionan lógica de programación y Python', () => {
  assert.match(HTML, /<title>Maxcode — Aprende lógica de programación y Python<\/title>/);
  assert.match(APP, /var TITULO_INICIO = 'Maxcode — Aprende lógica de programación y Python'/);
  assert.match(APP, /Aprende lógica de programación y Python en lecciones cortas\. Sin instalar nada\./);
  assert.match(APP, /Tu ruta de aprendizaje/);
});

test('el service worker usa la caché maxcode-1.2.0', () => {
  const SW = fs.readFileSync(path.join(RAIZ, 'sw.js'), 'utf8');
  assert.match(SW, /var CACHE = 'maxcode-1\.2\.0'/);
});

test('la cáscara incluye sidebar, telón, botón Cursos, diálogo de atajos y los scripts en orden', () => {
  assert.match(HTML, /<aside id="barra-lateral" class="barra-lateral" aria-label="Cursos y lecciones"><\/aside>/);
  assert.match(HTML, /<div id="telon" class="telon" hidden><\/div>/);
  assert.match(HTML, /<button id="boton-cursos"[^>]*aria-controls="barra-lateral"[^>]*aria-expanded="false"[^>]*>Cursos<\/button>/);
  assert.match(HTML, /<dialog id="dialogo-atajos" class="dialogo" aria-labelledby="titulo-atajos">/);
  assert.match(HTML, /<h2 id="titulo-atajos" class="dialogo__titulo">Atajos del editor<\/h2>/);

  const scripts = ['js/logica.js', 'js/almacen.js', 'js/python.js', 'js/editor.js', 'js/app.js'];
  let posicionAnterior = -1;
  for (const script of scripts) {
    const posicion = HTML.indexOf('<script src="' + script + '"></script>');
    assert.ok(posicion > posicionAnterior, 'Orden de scripts incorrecto en ' + script);
    posicionAnterior = posicion;
  }
});

test('la barra lateral se pinta con cursos, porcentajes, estados y aria-current', () => {
  assert.match(APP, /function renderizarBarraLateral\(leccionActualId\)/);
  assert.match(APP, /Logica\.calcularProgresoCurso\(curso, resueltos\)/);
  assert.match(APP, /avance\.porcentaje \+ ' %'/);
  assert.match(APP, /Completada ✓/);
  assert.match(APP, /'Pendiente'/);
  assert.match(APP, /setAttribute\('aria-current', 'page'\)/);
  assert.match(APP, /barra-lateral__cerrar/);
  assert.match(APP, /renderizarBarraLateral\(resultado\.leccion\.id\)/);
  assert.match(APP, /renderizarBarraLateral\(null\)/);
});

test('el drawer se abre y cierra con telón, Escape, enlace y cambio a escritorio', () => {
  assert.match(APP, /document\.body\.classList\.add\('drawer-abierto'\)/);
  assert.match(APP, /document\.body\.classList\.remove\('drawer-abierto'\)/);
  assert.match(APP, /botonCursos\.setAttribute\('aria-expanded', 'true'\)/);
  assert.match(APP, /botonCursos\.setAttribute\('aria-expanded', 'false'\)/);
  assert.match(APP, /setAttribute\('inert', ''\)/);
  assert.match(APP, /removeAttribute\('inert'\)/);
  assert.match(APP, /window\.matchMedia\('\(min-width: 960px\)'\)/);
  assert.match(APP, /mqEscritorio\.addEventListener\('change', alCambiarViewport\)/);
  assert.match(APP, /evento\.key === 'Escape' && drawerAbierto/);
  assert.match(APP, /telon\.addEventListener\('click'/);
  assert.match(APP, /telon\.hidden = false/);
  assert.match(APP, /telon\.hidden = true/);
  assert.match(APP, /cerrar\.focus\(\)/);
  assert.match(APP, /botonCursos\.focus\(\)/);
});

test('el inicio es compacto: tarjetas resumen sin listas largas y botón al primer pendiente', () => {
  assert.match(APP, /Logica\.buscarPrimeraLeccionPendiente\(cursos, resueltos\)/);
  assert.match(APP, /Logica\.buscarPrimeraLeccionPendiente\(\[curso\], resueltos\)/);
  assert.match(APP, /avance\.completadas === 0 \? 'Empezar la lección 1' : 'Continuar'/);
  assert.match(APP, /clase: 'tarjetas-cursos'/);
  assert.match(APP, /clase: 'tarjeta-curso'/);
  assert.match(APP, /'aria-label': 'Resumen de cursos'/);
  assert.match(APP, /'aria-label': 'Avance de ' \+ curso\.nombre/);
  assert.match(APP, /texto: 'Continuar'/);
  assert.doesNotMatch(APP, /Ver el temario/);
  assert.doesNotMatch(APP, /clase: 'leccion-item'/);
  assert.doesNotMatch(APP, /clase: 'seccion-cursos'/);
});

test('el CSS define sidebar fija en escritorio, drawer en móvil y tarjetas de inicio', () => {
  assert.match(CSS, /\.app-shell\s*\{/);
  assert.match(CSS, /\.barra-lateral\s*\{/);
  assert.match(CSS, /\.telon\s*\{/);
  assert.match(CSS, /\.telon\[hidden\]\s*\{\s*display: none;/);
  assert.match(CSS, /body\.drawer-abierto\s*\{\s*overflow: hidden;/);
  assert.match(CSS, /body\.drawer-abierto \.barra-lateral\s*\{\s*transform: translateX\(0\);\s*visibility: visible;/);
  assert.match(CSS, /\.tarjetas-cursos\s*\{/);
  assert.match(CSS, /\.tarjeta-curso\s*\{/);
  assert.match(CSS, /@media \(min-width: 960px\) \{[\s\S]*?\.app-shell \{\s*display: grid;\s*grid-template-columns: 260px minmax\(0, 1fr\);/);
  assert.match(CSS, /@media \(min-width: 960px\) \{[\s\S]*?\.cabecera \{\s*display: none;/);
  assert.match(CSS, /@media \(max-width: 959px\) \{[\s\S]*?\.barra-lateral__cerrar \{\s*display: inline-flex;/);
  assert.match(CSS, /\.visualmente-oculta\s*\{/);
});

test('la lección conserva por ahora la vista anterior hasta T22', () => {
  assert.match(APP, /function renderizarLeccion\(curso, leccion\)/);
  assert.match(APP, /clase: 'leccion-cabecera__estado'/);
  assert.match(APP, /chip leccion-cabecera__resueltos/);
  assert.match(CSS, /\.leccion-cabecera__estado:empty/);
  for (const id of ['titulo-explicacion', 'titulo-ejemplo']) {
    assert.match(APP, new RegExp("aria-labelledby': '" + id + "'"));
    assert.match(APP, new RegExp("atributos: \\{ id: '" + id + "' \\}"));
  }
  assert.match(APP, /var formulario = el\(\s*'form',\s*\{\s*clase: 'ejercicio',\s*atributos: \{ novalidate: true \},/);
  assert.match(APP, /formulario\.addEventListener\('submit'/);
  assert.match(APP, /el\('pre', \{ clase: 'panel__codigo' \}/);
  assert.match(CSS, /\.panel__codigo\s*\{/);
});
