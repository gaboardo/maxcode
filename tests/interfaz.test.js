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

test('el service worker usa la caché maxcode-1.4.1', () => {
  const SW = fs.readFileSync(path.join(RAIZ, 'sw.js'), 'utf8');
  assert.match(SW, /var CACHE = 'maxcode-1\.4\.1'/);
});

test('la cáscara no tiene barra lateral, telón ni botón Cursos; conserva cabecera con marca, diálogo y scripts', () => {
  assert.doesNotMatch(HTML, /barra-lateral/);
  assert.doesNotMatch(HTML, /id="telon"/);
  assert.doesNotMatch(HTML, /boton-cursos/);
  assert.doesNotMatch(HTML, /btn--menu/);
  assert.doesNotMatch(HTML, />Cursos<\/button>/);

  assert.match(
    HTML,
    /<header class="cabecera">\s*<a class="marca" href="#\/" aria-label="Maxcode, volver al inicio">Maxcode<\/a>\s*<\/header>/
  );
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

test('el CSS elimina sidebar, telón y drawer, mantiene la cabecera visible y define curso y enlaces', () => {
  assert.match(CSS, /\.app-shell\s*\{/);
  assert.match(CSS, /\.app-principal\s*\{/);
  assert.match(CSS, /\.cabecera\s*\{[^}]*display:\s*flex;/);
  assert.doesNotMatch(CSS, /\.cabecera\s*\{[^}]*display:\s*none/);
  assert.doesNotMatch(CSS, /barra-lateral/);
  assert.doesNotMatch(CSS, /\.telon/);
  assert.doesNotMatch(CSS, /drawer-abierto/);
  assert.doesNotMatch(CSS, /\.btn--menu/);
  assert.doesNotMatch(CSS, /grid-template-columns:\s*260px/);
  assert.doesNotMatch(CSS, /@media \(min-width:\s*960px\)/);

  assert.match(CSS, /\.tarjeta-curso__acciones\s*\{/);
  assert.match(CSS, /\.enlace-volver\s*\{[^}]*min-height:\s*44px;/);
  assert.match(CSS, /\.curso-vista\s*\{/);
  assert.match(CSS, /\.curso-vista__cabecera\s*\{/);
  assert.match(CSS, /\.curso-vista__titulo\s*\{/);
  assert.match(CSS, /\.curso-vista__progreso\s*\{/);
  assert.match(CSS, /\.curso-lecciones\s*\{/);
  assert.match(CSS, /\.curso-leccion\s*\{[^}]*grid-template-columns:\s*auto minmax\(0, 1fr\) auto;/);
  assert.match(CSS, /\.curso-leccion\s*\{[^}]*min-height:\s*52px;/);
  assert.match(CSS, /\.curso-leccion__num\s*\{/);
  assert.match(CSS, /\.curso-leccion__titulo\s*\{[^}]*overflow-wrap:\s*anywhere;/);
  assert.match(CSS, /\.curso-leccion__estado\s*\{/);
  assert.match(CSS, /\.curso-leccion--completada\s*\{/);
  assert.match(CSS, /\.curso-leccion--completada \.curso-leccion__estado\s*\{[^}]*color:\s*var\(--mc-accent\);/);
});

test('js/app.js no conserva lógica de sidebar ni drawer', () => {
  const prohibidos = [
    /barra-lateral/i,
    /barraLateral/,
    /renderizarBarraLateral/,
    /abrirDrawer/,
    /cerrarDrawer/,
    /drawer/i,
    /telon/i,
    /botonCursos/,
    /boton-cursos/,
    /matchMedia\('\(min-width: 960px\)'\)/,
    /mqEscritorio/,
    /setAttribute\('inert'/,
    /removeAttribute\('inert'/,
    /drawer-abierto/,
  ];
  for (const patron of prohibidos) {
    assert.doesNotMatch(APP, patron, 'No debe quedar lógica de sidebar/drawer: ' + patron);
  }
});

test('el inicio conserva el hero sin botón ni avance global y muestra tarjetas con Iniciar o Continuar y Ver lecciones', () => {
  const inicio = APP.indexOf('function renderizarInicio()');
  const fin = APP.indexOf('/* ---------- Vista de curso ---------- */', inicio);
  assert.ok(inicio > -1 && fin > inicio);
  const bloqueInicio = APP.slice(inicio, fin);

  assert.match(bloqueInicio, /clase: 'hero'/);
  assert.match(bloqueInicio, /clase: 'hero__copy'/);
  assert.match(bloqueInicio, /'Tu ruta de aprendizaje'/);
  assert.match(bloqueInicio, /crearArteHero\(\)/);
  assert.doesNotMatch(bloqueInicio, /clase: 'acciones'/);
  assert.doesNotMatch(bloqueInicio, /clase: 'progreso-nivel'/);
  assert.doesNotMatch(bloqueInicio, /Empezar la lección 1/);
  assert.doesNotMatch(bloqueInicio, /texto: 'Continuar'/);
  assert.doesNotMatch(bloqueInicio, /calcularProgresoGlobal/);
  assert.doesNotMatch(bloqueInicio, /crearBarraProgreso/);
  assert.doesNotMatch(APP, /Empezar la lección 1/);
  assert.doesNotMatch(APP, /calcularProgresoGlobal/);

  assert.match(APP, /function crearTarjetaCurso\(curso, indiceCurso\)/);
  assert.match(APP, /var tieneProgreso = Logica\.cursoTieneProgreso\(curso, resueltos\);/);
  assert.match(APP, /Logica\.buscarPrimeraLeccionPendiente\(\[curso\], resueltos\)/);
  assert.match(APP, /tieneProgreso \? 'Continuar' : 'Iniciar'/);
  assert.match(APP, /texto: 'Ver lecciones'/);
  assert.match(APP, /clase: 'tarjeta-curso__acciones'/);
  assert.match(APP, /clase: 'btn btn--primary tarjeta-curso__btn'/);
  assert.match(APP, /clase: 'btn btn--ghost tarjeta-curso__btn'/);
  assert.match(APP, /href: '#\/leccion\/' \+ encodeURIComponent\(destino\.id\)/);
  assert.match(APP, /href: '#\/curso\/' \+ encodeURIComponent\(curso\.id\)/);
  assert.match(APP, /clase: 'tarjeta-curso'/);
  assert.match(APP, /'aria-label': 'Resumen de cursos'/);
  assert.doesNotMatch(APP, /Ver el temario/);
  assert.doesNotMatch(APP, /clase: 'leccion-item'/);
  assert.doesNotMatch(APP, /clase: 'seccion-cursos'/);
});

test('crearBarraProgreso pinta la barra accesible con el ancho real y se usa en tarjetas y curso, no en el hero', () => {
  const inicio = APP.indexOf('function el(etiqueta, opciones, hijos)');
  const fin = APP.indexOf('function numeroLeccion(', inicio);
  assert.ok(inicio > -1 && fin > inicio);
  const bloqueEl = APP.slice(inicio, fin);
  assert.match(bloqueEl, /opcionesUsadas\.estilo/);
  assert.match(bloqueEl, /elemento\.style\.cssText = String\(opcionesUsadas\.estilo\)/);

  const iBarra = APP.indexOf('function crearBarraProgreso(porcentaje, etiqueta)');
  const finBarra = APP.indexOf('function crearTarjetaCurso(', iBarra);
  assert.ok(iBarra > -1 && finBarra > iBarra);
  const barra = APP.slice(iBarra, finBarra);
  assert.match(barra, /clase: 'progreso-nivel__bar'/);
  assert.match(barra, /role: 'progressbar'/);
  assert.match(barra, /'aria-valuenow': porcentaje/);
  assert.match(barra, /'aria-valuemin': 0/);
  assert.match(barra, /'aria-valuemax': 100/);
  assert.match(barra, /'aria-label': etiqueta/);
  assert.match(barra, /el\('i', \{ estilo: 'width:' \+ porcentaje \+ '%' \}\)/);

  const llamadas = APP.match(/crearBarraProgreso\(/g) || [];
  assert.equal(llamadas.length, 3);
  const usos = APP.match(/crearBarraProgreso\(avance\.porcentaje, 'Avance de ' \+ curso\.nombre\)/g) || [];
  assert.equal(usos.length, 2);
  assert.doesNotMatch(APP, /Avance global de todos los cursos/);
});

test('la vista de curso lista todas las lecciones con número, título, estado y enlace de vuelta', () => {
  const inicio = APP.indexOf('function renderizarCurso(curso)');
  const fin = APP.indexOf('/* ---------- Vista de lección tipo IDE', inicio);
  assert.ok(inicio > -1 && fin > inicio);
  const bloque = APP.slice(inicio, fin);

  assert.match(bloque, /estado\.leccionActual = null;/);
  assert.match(bloque, /estado\.ui = null;/);
  assert.match(bloque, /Array\.isArray\(curso\.lecciones\) \? curso\.lecciones : \[\]/);
  assert.match(bloque, /var resueltos = estado\.progreso\.resueltos;/);
  assert.match(bloque, /Logica\.calcularProgresoCurso\(curso, resueltos\)/);
  assert.match(bloque, /Logica\.calcularLeccionCompletada\(curso\.id, leccion, resueltos\)/);

  assert.match(bloque, /clase: 'enlace-volver'/);
  assert.match(bloque, /texto: '← Inicio'/);
  assert.match(bloque, /atributos: \{ href: '#\/' \}/);
  assert.match(bloque, /clase: 'curso-vista__cabecera'/);
  assert.match(bloque, /'Curso ' \+ numeroLeccion/);
  assert.match(bloque, /clase: 'curso-vista__titulo'/);
  assert.match(bloque, /id: 'titulo-curso'/);
  assert.match(bloque, /clase: 'curso-vista__progreso'/);
  assert.match(bloque, /crearBarraProgreso\(avance\.porcentaje, 'Avance de ' \+ curso\.nombre\)/);
  assert.match(bloque, /texto: avance\.completadas \+ ' de ' \+ avance\.totalLecciones \+ ' lecciones completadas'/);

  assert.match(bloque, /clase: 'curso-lecciones'/);
  assert.match(bloque, /'aria-label': 'Lecciones de ' \+ curso\.nombre/);
  assert.match(bloque, /clase: 'curso-leccion' \+ \(completada \? ' curso-leccion--completada' : ''\)/);
  assert.match(bloque, /href: '#\/leccion\/' \+ encodeURIComponent/);
  assert.match(bloque, /clase: 'curso-leccion__num'/);
  assert.match(bloque, /texto: numeroLeccion\(indice\)/);
  assert.match(bloque, /clase: 'curso-leccion__titulo'/);
  assert.match(bloque, /clase: 'curso-leccion__estado'/);
  assert.match(bloque, /completada \? 'Completada ✓' : 'Pendiente'/);
  assert.match(bloque, /document\.title = curso\.nombre \+ ' — Maxcode'/);
  assert.doesNotMatch(bloque, /aria-current/);
});

test('el enrutado reconoce inicio, curso y lección, y cae al inicio si no existen', () => {
  assert.match(APP, /var ruta = Logica\.parsearHash\(window\.location\.hash\)/);
  assert.match(APP, /ruta\.vista === 'leccion'/);
  assert.match(APP, /ruta\.vista === 'curso'/);
  assert.match(APP, /Logica\.buscarLeccionPorId\(estado\.contenido\.cursos, ruta\.leccionId\)/);
  assert.match(APP, /Logica\.buscarCursoPorId\(estado\.contenido\.cursos, ruta\.cursoId\)/);
  assert.match(APP, /renderizarCurso\(curso\)/);
  assert.match(APP, /renderizarLeccion\(resultado\.curso, resultado\.leccion\)/);

  const inicioFn = APP.indexOf('function renderizar()');
  const finFn = APP.indexOf('function mostrarCargando()', inicioFn);
  assert.ok(inicioFn > -1 && finFn > inicioFn);
  const bloque = APP.slice(inicioFn, finFn);
  assert.match(bloque, /renderizarInicio\(\)/);
  assert.doesNotMatch(bloque, /renderizarBarraLateral/);

  const iHash = APP.indexOf("window.addEventListener('hashchange'");
  assert.ok(iHash > -1);
  const bloqueHash = APP.slice(iHash, iHash + 700);
  assert.match(bloqueHash, /renderizar\(\)/);
  assert.match(bloqueHash, /window\.scrollTo\(0, 0\)/);
  assert.match(bloqueHash, /contenedor\.focus\(\{ preventScroll: true \}\)/);
  assert.doesNotMatch(bloqueHash, /drawer|cerrarDrawer/);
});

test('la lección añade la fila con ← Inicio y ← {nombre del curso} antes de la etiqueta y conserva la vista IDE', () => {
  const inicio = APP.indexOf('function renderizarLeccionActual()');
  const fin = APP.indexOf('function renderizarLeccion(curso, leccion)', inicio);
  assert.ok(inicio > -1 && fin > inicio);
  const bloque = APP.slice(inicio, fin);

  const iInicio = bloque.indexOf("texto: '← Inicio'");
  const iCurso = bloque.indexOf("texto: '← ' + curso.nombre");
  const iFila = bloque.indexOf("clase: 'leccion-vuelta'");
  assert.ok(iInicio > -1, 'Falta el enlace ← Inicio en la lección');
  assert.ok(iCurso > -1, 'Falta el enlace ← {nombre del curso}');
  assert.ok(iFila > -1, 'Falta la fila .leccion-vuelta');
  assert.ok(iInicio < iCurso && iCurso < iFila, 'Los dos enlaces deben declararse antes de la fila');
  assert.equal((bloque.match(/clase: 'enlace-volver'/g) || []).length, 2);
  assert.match(bloque, /href: '#\/' \}/);
  assert.match(bloque, /href: '#\/curso\/' \+ encodeURIComponent\(curso\.id\)/);
  assert.match(bloque, /el\('div', \{ clase: 'leccion-vuelta' \}, \[enlaceInicio, enlaceVolver\]\)/);
  assert.match(bloque, /var instruccionesHijos = \[navegacionVuelta\]\.concat\(cabeceraHijos\)/);
  assert.ok(bloque.indexOf('[navegacionVuelta].concat') > iFila);
});

test('el CSS usa bloques fijos en las barras, botones legibles, doble vuelta y logo alineado con el contenido', () => {
  const barra = CSS.match(/\.progreso-nivel__bar i\s*\{([^}]*)\}/);
  assert.ok(barra, 'Falta la regla del relleno de la barra');
  assert.match(barra[1], /repeating-linear-gradient\(90deg, var\(--mc-accent\) 0 9px, transparent 9px 12px\)/);
  // El gradient usa bloques fijos (9px/12px), no porcentajes; height:100% es válido para el relleno
  const gradient = barra[1].match(/repeating-linear-gradient\([^)]+\)/);
  assert.ok(gradient, 'Debe haber repeating-linear-gradient');
  assert.doesNotMatch(gradient[0], /%/);

  const boton = CSS.match(/(?:^|\n)\.btn\s*\{([^}]*)\}/);
  assert.ok(boton, 'Falta la regla base .btn');
  assert.match(boton[1], /font-family:\s*var\(--mc-display\);/);
  assert.match(boton[1], /font-size:\s*14px;/);
  assert.match(boton[1], /font-weight:\s*700;/);
  assert.match(boton[1], /text-transform:\s*none;/);
  assert.match(boton[1], /min-height:\s*var\(--mc-btn-h\);/);

  const ghost = CSS.match(/\.btn--ghost\s*\{([^}]*)\}/);
  assert.ok(ghost, 'Falta la regla .btn--ghost');
  assert.match(ghost[1], /--mc-btn-bg:\s*#101a38;/);
  assert.match(ghost[1], /border-color:\s*var\(--mc-line\);/);
  assert.match(CSS, /\.btn--ghost:hover\s*\{[^}]*--mc-btn-bg:\s*var\(--mc-line\);/);
  assert.match(CSS, /\.btn--ghost:hover\s*\{[^}]*border-color:\s*var\(--mc-accent-dim\);/);
  assert.match(CSS, /\.btn--accion\s*\{[^}]*min-height:\s*44px;/);
  assert.match(CSS, /\.practica-nav__btn\s*\{[^}]*min-height:\s*44px;/);

  assert.doesNotMatch(CSS, /\.acciones\s*\{/);
  assert.doesNotMatch(CSS, /\.progreso-nivel\s*\{/);

  const enlace = CSS.match(/\.enlace-volver\s*\{([^}]*)\}/);
  assert.ok(enlace, 'Falta la regla .enlace-volver');
  assert.match(enlace[1], /min-height:\s*44px;/);
  assert.match(enlace[1], /border:\s*2px solid var\(--mc-line\);/);
  assert.match(enlace[1], /background:\s*#101a38;/);
  assert.match(enlace[1], /font-family:\s*var\(--mc-body\);/);
  assert.match(enlace[1], /font-size:\s*13px;/);
  assert.match(enlace[1], /font-weight:\s*600;/);
  assert.match(CSS, /\.leccion-vuelta\s*\{[^}]*display:\s*flex;[^}]*flex-wrap:\s*wrap;/);

  const cabecera = CSS.match(/(?:^|\n)\.cabecera\s*\{([^}]*)\}/);
  assert.ok(cabecera, 'Falta la regla .cabecera');
  assert.match(cabecera[1], /padding:\s*14px calc\(max\(0px, \(100% - 1180px\) \/ 2\) \+ clamp\(20px, 4vw, 52px\)\);/);
});

test('la vista de lección es tipo IDE: dos zonas, un ejercicio a la vez y acciones', () => {
  assert.match(APP, /function renderizarLeccionActual\(\)/);
  assert.match(APP, /Logica\.indiceEjercicioInicial\(\s*curso, leccion, estado\.progreso\.resueltos\s*\)/);
  assert.match(APP, /clase: 'leccion-layout'/);
  assert.match(APP, /clase: 'leccion-instrucciones'/);
  assert.match(APP, /clase: 'leccion-practica'/);
  assert.match(APP, /'aria-label': 'Editor y terminal'/);
  assert.match(APP, /'Ejercicio ' \+ \(indice \+ 1\) \+ ' de ' \+ total/);
  assert.match(APP, /texto: '← Anterior'/);
  assert.match(APP, /texto: 'Siguiente →'/);
  assert.match(APP, /'aria-label': 'Navegación de ejercicios'/);
  assert.match(APP, /'Lección completada ✓' : ''/);
  assert.match(APP, /clase: 'ejercicio-enunciado'/);
  assert.match(APP, /clase: 'panel panel--ejemplo'/);
  assert.match(APP, /el\('pre', \{ clase: 'panel__codigo' \}/);
  assert.match(APP, /aria-labelledby': 'titulo-explicacion'/);
  assert.match(APP, /aria-labelledby': 'titulo-ejemplo'/);
  assert.doesNotMatch(APP, /clase: 'ejercicio',/);
  assert.doesNotMatch(APP, /clase: 'ejercicios'/);
});

test('el editor tiene pestaña, números, línea activa, resaltado Python y textarea accesible', () => {
  assert.match(APP, /curso\.archivoEditor \|\| \(esPython \? 'script\.py' : 'respuesta\.txt'\)/);
  assert.match(APP, /clase: 'editor__pestana'/);
  assert.match(APP, /clase: 'editor__gutter'/);
  assert.match(APP, /clase: 'editor__num'/);
  assert.match(APP, /clase: 'editor__linea-activa'/);
  assert.match(APP, /clase: 'editor__resaltado', atributos: \{ 'aria-hidden': 'true' \}/);
  assert.match(APP, /Editor\.tokenizarPython\(texto\)/);
  assert.match(APP, /'token token--' \+ token\.tipo/);
  assert.match(APP, /id: 'editor-codigo'/);
  assert.match(APP, /wrap: 'off'/);
  assert.match(APP, /spellcheck: 'false'/);
  assert.match(APP, /autocapitalize: 'off'/);
  assert.match(APP, /autocomplete: 'off'/);
  assert.match(APP, /autocorrect: 'off'/);
  assert.match(APP, /'Editor de código' : 'Editor de respuesta'/);
  assert.match(APP, /'Escribe aquí tu línea de Python' : 'Escribe aquí tu respuesta'/);
  assert.match(APP, /textarea\.readOnly = true/);
  assert.match(APP, /sincronizarScrollEditor/);
  assert.match(APP, /translate\(' \+ \(-ui\.textarea\.scrollLeft\)/);
  assert.match(APP, /actualizarLineaActivaEditor/);
});

test('la Terminal, Ejecutar y Comprobar usan el intérprete propio y guardan progreso', () => {
  assert.match(APP, /var Python = window\.MaxcodePython/);
  assert.match(APP, /var Editor = window\.MaxcodeEditor/);
  assert.match(APP, /plantilla\.split\('\{\{codigo\}\}'\)\.join\(ui\.textarea\.value\)/);
  assert.match(APP, /Python\.ejecutar\(programa, \{ entrada: entrada \}\)/);
  assert.match(APP, /texto: '▶ Ejecutar'/);
  assert.match(APP, /title: 'Ejecutar \(Ctrl\+Enter\)'/);
  assert.match(APP, /'aria-keyshortcuts': 'Control\+Enter'/);
  assert.match(APP, /title: esPython \? 'Comprobar \(Ctrl\+Shift\+Enter\)' : 'Comprobar \(Ctrl\+Enter\)'/);
  assert.match(APP, /'aria-keyshortcuts': esPython \? 'Control\+Shift\+Enter' : 'Control\+Enter'/);
  assert.match(APP, /Pulsa ▶ Ejecutar para ver la salida de tu código\./);
  assert.match(APP, /Pulsa Comprobar para ver el resultado de tu respuesta\./);
  assert.match(APP, /\(El código se ejecutó sin errores y sin salida\)/);
  assert.match(APP, /role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true'/);
  assert.match(APP, /aria-labelledby': 'titulo-terminal'/);
  assert.match(APP, /Logica\.evaluarRespuesta\(ui\.textarea\.value, ui\.ejercicio\)/);
  assert.match(APP, /Almacen\.guardarProgreso\(estado\.progreso\)/);
  assert.match(APP, /texto: resuelto \? 'Resuelto ✓' : 'Sin resolver'/);
  assert.match(APP, /estado\.borradores\[clave\] = textarea\.value/);
  assert.match(APP, /enfocarTrasAcertar/);
  assert.match(APP, /clase: 'feedback',\s*atributos: \{ role: 'status', 'aria-live': 'polite' \}/);
  assert.match(APP, /feedback--' \+ tipo/);
  assert.match(APP, /terminal__salida--' \+ tipo/);
});

test('el CSS define el IDE 40/60, editor con capas, tokens, terminal y responsive', () => {
  assert.match(CSS, /\.leccion-layout\s*\{[^}]*grid-template-columns: minmax\(0, 0\.4fr\) minmax\(0, 0\.6fr\);/);
  assert.match(CSS, /@media \(max-width: 959px\) \{[\s\S]*?\.leccion-layout \{\s*grid-template-columns: minmax\(0, 1fr\);/);
  assert.match(CSS, /\.editor__pestana\s*\{/);
  assert.match(CSS, /\.editor__gutter\s*\{/);
  assert.match(CSS, /\.editor__input,\s*\.editor__resaltado\s*\{/);
  assert.match(CSS, /\.editor--python \.editor__input\s*\{\s*color: transparent;/);
  assert.match(CSS, /\.token--palabraClave\s*\{/);
  assert.match(CSS, /\.token--funcion\s*\{/);
  assert.match(CSS, /\.token--cadena\s*\{/);
  assert.match(CSS, /\.token--numero\s*\{/);
  assert.match(CSS, /\.token--comentario\s*\{/);
  assert.match(CSS, /\.terminal__salida\s*\{/);
  assert.match(CSS, /\.terminal__salida--error \.terminal__linea--error\s*\{/);
  assert.match(CSS, /\.feedback--ok\s*\{/);
  assert.match(CSS, /\.feedback--error\s*\{/);
  assert.match(CSS, /\.feedback--aviso\s*\{/);
  assert.match(CSS, /\.editor__body:focus-within\s*\{/);
});

test('los atajos del editor están en keydown del textarea e ignoran la composición', () => {
  assert.match(APP, /textarea\.addEventListener\('keydown', manejarTeclaEditor\)/);
  assert.match(APP, /function manejarTeclaEditor\(evento\)/);
  assert.match(APP, /evento\.isComposing/);
  assert.match(APP, /var ctrlOMeta = evento\.ctrlKey \|\| evento\.metaKey/);
  assert.match(APP, /Editor\.indentar\(ta\.value, ta\.selectionStart, ta\.selectionEnd\)/);
  assert.match(APP, /Editor\.desindentar\(ta\.value, ta\.selectionStart, ta\.selectionEnd\)/);
  assert.match(APP, /Editor\.nuevaLinea\(/);
  assert.match(APP, /Editor\.alternarComentario\(/);
  assert.match(APP, /Editor\.moverLineas\(/);
  assert.match(APP, /Editor\.autoCerrar\(ta\.value, ta\.selectionStart, ta\.selectionEnd, tecla\)/);
  assert.match(APP, /tecla === 'Tab'/);
  assert.match(APP, /tecla === 'Enter'/);
  assert.match(APP, /tecla === 'ArrowUp' \|\| tecla === 'ArrowDown'/);
  assert.match(APP, /tecla === '\/' \|\| tecla === 'Slash' \|\| evento\.code === 'Slash'/);
  assert.match(APP, /tecla === '\(' \|\| tecla === '\[' \|\| tecla === '"' \|\| tecla === "'"/);
  assert.match(APP, /evento\.preventDefault\(\)/);
  assert.match(APP, /ui\.botonEjecutar\.click\(\)/);
  assert.match(APP, /ui\.botonComprobar\.click\(\)/);
  assert.match(APP, /function omitirCierreAutomatico\(ui, caracter\)/);
  assert.match(APP, /if \(ta\.readOnly\) \{[\s\S]*?if \(esPython && ctrlOMeta && !evento\.altKey && !evento\.shiftKey && tecla === 'Enter'\)/);
});

test('los botones de acción muestran su atajo y el auto-cierre es coherente', () => {
  assert.match(APP, /title: 'Ejecutar \(Ctrl\+Enter\)',\s*'aria-label': 'Ejecutar \(Ctrl\+Enter\)',\s*'aria-keyshortcuts': 'Control\+Enter'/);
  assert.match(APP, /'aria-label': esPython \? 'Comprobar \(Ctrl\+Shift\+Enter\)' : 'Comprobar \(Ctrl\+Enter\)'/);
  assert.match(APP, /title: 'Reiniciar: borra lo escrito y vuelve al inicio del ejercicio'/);
  assert.match(APP, /'aria-haspopup': 'dialog', 'aria-controls': 'dialogo-atajos'/);
  assert.match(APP, /aplicarCambioEditor\(ui, resultado\.texto, resultado\.inicio, resultado\.fin\)/);
  assert.match(APP, /if \(\(tecla === '"' \|\| tecla === "'"\) && omitirCierreAutomatico\(ui, tecla\)\)/);
  assert.match(APP, /if \(tecla === '\)' \|\| tecla === '\]'\)/);
});

test('el diálogo de atajos tiene filas aprobadas, abre con showModal y devuelve el foco', () => {
  assert.match(HTML, /<dialog id="dialogo-atajos" class="dialogo" aria-labelledby="titulo-atajos">/);
  for (const fila of [
    /<kbd>Tab<\/kbd><\/dt>\s*<dd>Sangrar 4 espacios<\/dd>/,
    /<kbd>Shift\+Tab<\/kbd><\/dt>\s*<dd>Quitar sangría<\/dd>/,
    /<kbd>Enter<\/kbd><\/dt>\s*<dd>Nueva línea con la misma sangría \(y 4 espacios después de :\)<\/dd>/,
    /<kbd>Ctrl\+\/<\/kbd><\/dt>\s*<dd>Comentar o descomentar \(Python\)<\/dd>/,
    /<kbd>Alt\+↑<\/kbd> \/ <kbd>Alt\+↓<\/kbd><\/dt>\s*<dd>Mover la línea o la selección<\/dd>/,
    /<kbd>Ctrl\+Enter<\/kbd><\/dt>\s*<dd>Ejecutar en Python; comprobar en Lógica<\/dd>/,
    /<kbd>Ctrl\+Shift\+Enter<\/kbd><\/dt>\s*<dd>Comprobar en Python<\/dd>/,
    /<kbd>\(<\/kbd> <kbd>\[<\/kbd> <kbd>"<\/kbd> <kbd>'<\/kbd><\/dt>\s*<dd>Cerrar automáticamente la pareja<\/dd>/,
  ]) {
    assert.match(HTML, fila);
  }
  assert.match(HTML, /<p class="dialogo__nota">En Mac usa Cmd en lugar de Ctrl\.<\/p>/);
  assert.match(HTML, /<button id="boton-cerrar-atajos" type="button" class="btn btn--primary">Cerrar<\/button>/);
  assert.match(APP, /function abrirDialogoAtajos\(origen\)/);
  assert.match(APP, /dialogoAtajos\.showModal\(\)/);
  assert.match(APP, /dialogoAtajos\.setAttribute\('open', ''\)/);
  assert.match(APP, /addEventListener\('close', devolverFocoDialogo\)/);
  assert.match(APP, /function devolverFocoDialogo\(\)/);
  assert.match(APP, /destino\.focus\(\)/);
  assert.match(APP, /abrirDialogoAtajos\(botonAtajos\)/);
  assert.match(APP, /botonCerrarAtajos\.addEventListener\('click', cerrarDialogoAtajos\)/);
  assert.match(CSS, /\.dialogo\s*\{/);
  assert.match(CSS, /\.dialogo::backdrop\s*\{/);
  assert.match(CSS, /\.dialogo__fila\s*\{/);
  assert.match(CSS, /\.dialogo kbd\s*\{/);
});

test('Reiniciar pide confirmación, vuelve al texto estable y no toca el progreso', () => {
  assert.match(APP, /botonReiniciar\.addEventListener\('click', reiniciarEjercicioActual\)/);
  assert.match(APP, /function reiniciarEjercicioActual\(\)/);
  assert.match(APP, /window\.confirm\('¿Borrar lo que escribiste\? Tu progreso no cambia\.'\)/);
  assert.match(APP, /ui\.textoEstable = textoInicial/);
  assert.match(APP, /ui\.botonReiniciar\.disabled = ui\.resuelto \|\| texto\.trim\(\) === ''/);
  assert.match(APP, /reiniciarTerminal\(\)/);
  assert.match(APP, /limpiarFeedback\(\)/);
  assert.match(APP, /ui\.textarea\.focus\(\)/);
  const inicio = APP.indexOf('function reiniciarEjercicioActual()');
  const fin = APP.indexOf('function crearSeccionEditor(', inicio);
  const bloque = APP.slice(inicio, fin);
  assert.ok(inicio > -1 && fin > inicio);
  assert.doesNotMatch(bloque, /guardarProgreso|agregarResuelto|localStorage/);
});

test('el arte Arcade es decorativo: sin «PRESS START» y oculto a lectores de pantalla', () => {
  const inicio = APP.indexOf('function crearArteHero()');
  const fin = APP.indexOf('function crearBarraProgreso(', inicio);
  assert.ok(inicio > -1 && fin > inicio);
  const bloque = APP.slice(inicio, fin);
  assert.match(bloque, /var arte = el\('div', \{ clase: 'arte-arcade', atributos: \{ 'aria-hidden': 'true' \} \}, \[/);
  assert.doesNotMatch(bloque, /PRESS START/);
  assert.doesNotMatch(bloque, /arte-arcade__label/);
  assert.doesNotMatch(CSS, /\.arte-arcade__label/);
});

test('la Terminal transparente muestra Programa ejecutado, Entrada simulada y Salida en orden', () => {
  assert.match(APP, /function mostrarResultadoPython\(resultado, programa, entrada\)/);
  const inicio = APP.indexOf('function mostrarResultadoPython(');
  const fin = APP.indexOf('function ejecutarPythonActual(', inicio);
  assert.ok(inicio > -1 && fin > inicio);
  const bloque = APP.slice(inicio, fin);

  const iPrograma = bloque.indexOf("'Programa ejecutado'");
  const iEntrada = bloque.indexOf("'Entrada simulada: '");
  const iSalida = bloque.indexOf("'Salida'");
  assert.ok(iPrograma > -1, 'Falta la etiqueta Programa ejecutado');
  assert.ok(iEntrada > iPrograma, 'La entrada simulada debe ir después del programa');
  assert.ok(iSalida > iEntrada, 'La salida debe ir después de la entrada simulada');

  assert.match(bloque, /clase: 'terminal__programa'/);
  assert.match(bloque, /texto: textoPrograma/);
  assert.match(bloque, /'Entrada simulada: ' \+ valoresEntrada\.join\(', '\)/);
  assert.match(bloque, /clase: 'terminal__entrada'/);
  assert.match(bloque, /clase: 'terminal__etiqueta'/);
  assert.match(bloque, /\(El código se ejecutó sin errores y sin salida\)/);
  assert.match(APP, /mostrarResultadoPython\(resultado, programa, entrada\)/);
  assert.match(APP, /var entrada = Array\.isArray\(ejecucion\.entrada\) \? ejecucion\.entrada : \[\];/);

  assert.match(CSS, /\.terminal__etiqueta\s*\{/);
  assert.match(CSS, /\.terminal__programa\s*\{[^}]*white-space: pre;/);
  assert.match(CSS, /\.terminal__programa\s*\{[^}]*overflow-x: auto;/);
  assert.match(CSS, /\.terminal__entrada\s*\{/);
});
