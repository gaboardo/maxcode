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

test('el service worker usa la caché maxcode-1.3.1', () => {
  const SW = fs.readFileSync(path.join(RAIZ, 'sw.js'), 'utf8');
  assert.match(SW, /var CACHE = 'maxcode-1\.3\.1'/);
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

test('el() aplica la opción estilo y las dos barras de progreso reciben su ancho', () => {
  const inicio = APP.indexOf('function el(etiqueta, opciones, hijos)');
  const fin = APP.indexOf('function numeroLeccion(', inicio);
  assert.ok(inicio > -1 && fin > inicio);
  const bloque = APP.slice(inicio, fin);
  assert.match(bloque, /opcionesUsadas\.estilo/);
  assert.match(bloque, /elemento\.style\.cssText = String\(opcionesUsadas\.estilo\)/);
  const barras = APP.match(/el\('i', \{ estilo: 'width:' \+ avance\.porcentaje \+ '%' \}\)/g) || [];
  assert.equal(barras.length, 2);
});

test('el arte Arcade es decorativo: sin «PRESS START» y oculto a lectores de pantalla', () => {
  const inicio = APP.indexOf('function crearArteHero()');
  const fin = APP.indexOf('/* ---------- Barra lateral fija', inicio);
  assert.ok(inicio > -1 && fin > inicio);
  const bloque = APP.slice(inicio, fin);
  assert.match(bloque, /var arte = el\('div', \{ clase: 'arte-arcade', atributos: \{ 'aria-hidden': 'true' \} \}, \[/);
  assert.doesNotMatch(bloque, /PRESS START/);
  assert.doesNotMatch(bloque, /arte-arcade__label/);
  assert.doesNotMatch(CSS, /\.arte-arcade__label/);
});
