(function () {
  'use strict';

  var Logica = window.MaxcodeLogica;
  var Almacen = window.MaxcodeAlmacen;
  var Python = window.MaxcodePython;
  var Editor = window.MaxcodeEditor;

  var TITULO_INICIO = 'Maxcode — Aprende lógica de programación y Python';
  var contenedor = null;
  var barraLateral = null;
  var telon = null;
  var botonCursos = null;
  var mqEscritorio = null;
  var drawerAbierto = false;
  var dialogoAtajos = null;
  var origenDialogoAtajos = null;

  var estado = {
    contenido: null,
    progreso: Logica.crearProgresoVacio(),
    cargando: true,
    error: false,
    leccionActual: null,
    ejercicioIndice: 0,
    borradores: {},
    ui: null,
  };

  function el(etiqueta, opciones, hijos) {
    var elemento = document.createElement(etiqueta);
    var opcionesUsadas = opciones || {};

    if (opcionesUsadas.clase) {
      elemento.className = opcionesUsadas.clase;
    }
    if (opcionesUsadas.texto !== undefined) {
      elemento.textContent = opcionesUsadas.texto;
    }
    if (opcionesUsadas.estilo) {
      elemento.style.cssText = String(opcionesUsadas.estilo);
    }
    if (opcionesUsadas.atributos) {
      Object.keys(opcionesUsadas.atributos).forEach(function (nombre) {
        var valor = opcionesUsadas.atributos[nombre];
        if (valor !== null && valor !== undefined && valor !== false) {
          elemento.setAttribute(nombre, valor === true ? '' : String(valor));
        }
      });
    }

    (hijos || []).forEach(function (hijo) {
      if (hijo) {
        elemento.appendChild(hijo);
      }
    });

    return elemento;
  }

  function numeroLeccion(indice) {
    return String(indice + 1).padStart(2, '0');
  }

  function idSeguro(texto) {
    return String(texto).replace(/[^a-zA-Z0-9_-]/g, '-');
  }

  /* ---------- Arte decorativo hero ---------- */

  function crearArteHero() {
    var contenedorArte = el('div', { clase: 'hero__arte' });
    var arte = el('div', { clase: 'arte-arcade', atributos: { 'aria-hidden': 'true' } }, [
      el('div', { clase: 'arte-arcade__grid', atributos: { 'aria-hidden': 'true' } }),
      el('div', { clase: 'arte-arcade__tile' }, [
        el('small', { texto: 'NIVEL' }),
        el('strong', { texto: '01' }),
        el('span', { texto: 'LISTO' }),
      ]),
      el('span', { clase: 'arte-arcade__chip arte-arcade__chip--a', texto: 'BCA' }),
      el('span', { clase: 'arte-arcade__chip arte-arcade__chip--b', texto: '14' }),
      el('span', { clase: 'arte-arcade__chip arte-arcade__chip--c', texto: '12' }),
      el('span', { clase: 'arte-arcade__star arte-arcade__star--a', atributos: { 'aria-hidden': 'true' }, texto: '✦' }),
      el('span', { clase: 'arte-arcade__star arte-arcade__star--b', atributos: { 'aria-hidden': 'true' }, texto: '✦' }),
    ]);
    contenedorArte.appendChild(arte);
    return contenedorArte;
  }

  /* ---------- Barra lateral fija y drawer ---------- */

  function esEscritorio() {
    return !!(mqEscritorio && mqEscritorio.matches);
  }

  function aplicarInertBarra() {
    if (!barraLateral) {
      return;
    }
    if (!esEscritorio() && !drawerAbierto) {
      barraLateral.setAttribute('inert', '');
    } else {
      barraLateral.removeAttribute('inert');
    }
  }

  function abrirDrawer() {
    if (!barraLateral || esEscritorio() || drawerAbierto) {
      return;
    }
    drawerAbierto = true;
    document.body.classList.add('drawer-abierto');
    if (telon) {
      telon.hidden = false;
    }
    if (botonCursos) {
      botonCursos.setAttribute('aria-expanded', 'true');
    }
    barraLateral.removeAttribute('inert');
    var cerrar = barraLateral.querySelector('.barra-lateral__cerrar');
    if (cerrar) {
      cerrar.focus();
    }
  }

  function cerrarDrawer(devolverFoco) {
    var estabaAbierto = drawerAbierto;
    drawerAbierto = false;
    document.body.classList.remove('drawer-abierto');
    if (telon) {
      telon.hidden = true;
    }
    if (botonCursos) {
      botonCursos.setAttribute('aria-expanded', 'false');
    }
    aplicarInertBarra();
    if (estabaAbierto && devolverFoco !== false && !esEscritorio() && botonCursos) {
      botonCursos.focus();
    }
  }

  function alCambiarViewport() {
    if (esEscritorio()) {
      drawerAbierto = false;
      document.body.classList.remove('drawer-abierto');
      if (telon) {
        telon.hidden = true;
      }
      if (botonCursos) {
        botonCursos.setAttribute('aria-expanded', 'false');
      }
    }
    aplicarInertBarra();
  }

  function renderizarBarraLateral(leccionActualId) {
    if (!barraLateral || !estado.contenido || !Array.isArray(estado.contenido.cursos)) {
      return;
    }
    var cursos = estado.contenido.cursos;
    var resueltos = estado.progreso.resueltos;

    var cerrar = el('button', {
      clase: 'btn btn--ghost barra-lateral__cerrar',
      texto: 'Cerrar',
      atributos: { type: 'button' },
    });
    var cabeza = el('div', { clase: 'barra-lateral__head' }, [
      el('a', {
        clase: 'marca',
        texto: 'Maxcode',
        atributos: { href: '#/', 'aria-label': 'Maxcode, volver al inicio' },
      }),
      cerrar,
    ]);

    var nav = el('nav', {
      clase: 'barra-lateral__nav',
      atributos: { 'aria-label': 'Cursos y lecciones' },
    });

    var inicio = el('a', {
      clase: 'barra-lateral__inicio',
      texto: 'Inicio',
      atributos: { href: '#/' },
    });
    if (!leccionActualId) {
      inicio.setAttribute('aria-current', 'page');
    }
    nav.appendChild(inicio);

    cursos.forEach(function (curso) {
      if (!curso || !Array.isArray(curso.lecciones)) {
        return;
      }
      var avance = Logica.calcularProgresoCurso(curso, resueltos);
      var lista = el('ol', {
        clase: 'barra-lateral__lecciones',
        atributos: { 'aria-label': 'Lecciones de ' + curso.nombre },
      });

      curso.lecciones.forEach(function (leccion, indice) {
        if (!leccion) {
          return;
        }
        var completada = Logica.calcularLeccionCompletada(curso.id, leccion, resueltos);
        var actual = leccionActualId === leccion.id;
        var clase = 'barra-lateral__leccion' +
          (completada ? ' barra-lateral__leccion--completada' : '') +
          (actual ? ' barra-lateral__leccion--actual' : '');
        var enlace = el('a', {
          clase: clase,
          atributos: { href: '#/leccion/' + encodeURIComponent(leccion.id) },
        }, [
          el('span', {
            clase: 'barra-lateral__num',
            texto: numeroLeccion(indice),
            atributos: { 'aria-hidden': 'true' },
          }),
          el('span', { clase: 'barra-lateral__titulo', texto: leccion.titulo }),
          el('span', {
            clase: 'barra-lateral__estado',
            texto: completada ? 'Completada ✓' : 'Pendiente',
          }),
        ]);
        if (actual) {
          enlace.setAttribute('aria-current', 'page');
        }
        lista.appendChild(el('li', {}, [enlace]));
      });

      nav.appendChild(el('section', { clase: 'barra-lateral__curso' }, [
        el('div', { clase: 'barra-lateral__curso-head' }, [
          el('h2', { clase: 'barra-lateral__curso-nombre', texto: curso.nombre }),
          el('span', {
            clase: 'barra-lateral__porcentaje',
            texto: avance.porcentaje + ' %',
          }),
        ]),
        lista,
      ]));
    });

    barraLateral.replaceChildren(cabeza, nav);
    aplicarInertBarra();
  }

  /* ---------- Vista de inicio ---------- */

  function crearTarjetaCurso(curso, indiceCurso) {
    if (!curso || !Array.isArray(curso.lecciones)) {
      return null;
    }
    var resueltos = estado.progreso.resueltos;
    var avance = Logica.calcularProgresoCurso(curso, resueltos);
    var pendiente = Logica.buscarPrimeraLeccionPendiente([curso], resueltos);
    var destino = (pendiente && pendiente.leccion) || curso.lecciones[0] || null;
    var idTitulo = 'curso-' + idSeguro(curso.id);

    var barra = el('div', {
      clase: 'progreso-nivel__bar',
      atributos: {
        role: 'progressbar',
        'aria-valuenow': avance.porcentaje,
        'aria-valuemin': 0,
        'aria-valuemax': 100,
        'aria-label': 'Avance de ' + curso.nombre,
      },
    }, [el('i', { estilo: 'width:' + avance.porcentaje + '%' })]);

    var hijos = [
      el('div', { clase: 'tarjeta-curso__head' }, [
        el('div', {}, [
          el('p', { clase: 'kicker' }, [
            el('span', { clase: 'kicker__dot', atributos: { 'aria-hidden': 'true' } }),
            el('span', { texto: 'Curso ' + numeroLeccion(indiceCurso) }),
          ]),
          el('h2', {
            clase: 'tarjeta-curso__nombre',
            texto: curso.nombre,
            atributos: { id: idTitulo },
          }),
        ]),
        el('strong', {
          clase: 'tarjeta-curso__porcentaje',
          texto: avance.porcentaje + ' %',
        }),
      ]),
      barra,
      el('p', {
        clase: 'tarjeta-curso__meta',
        texto: avance.completadas + ' de ' + avance.totalLecciones + ' lecciones completadas',
      }),
    ];

    if (destino) {
      hijos.push(el('a', {
        clase: 'btn btn--primary tarjeta-curso__btn',
        atributos: { href: '#/leccion/' + encodeURIComponent(destino.id) },
      }, [
        el('span', { texto: 'Continuar' }),
        el('span', { clase: 'btn__flecha', atributos: { 'aria-hidden': 'true' }, texto: '→' }),
      ]));
    }

    return el('article', {
      clase: 'tarjeta-curso',
      atributos: { 'aria-labelledby': idTitulo },
    }, hijos);
  }

  function renderizarInicio() {
    var cursos = estado.contenido.cursos;
    var resueltos = estado.progreso.resueltos;
    var avance = Logica.calcularProgresoGlobal(cursos, resueltos);
    var pendiente = Logica.buscarPrimeraLeccionPendiente(cursos, resueltos);

    var seccion = el('section', {
      clase: 'inicio',
      atributos: { 'aria-labelledby': 'titulo-inicio' },
    });

    var acciones = [];
    if (pendiente) {
      acciones.push(el('a', {
        clase: 'btn btn--primary',
        atributos: { href: '#/leccion/' + encodeURIComponent(pendiente.leccion.id) },
      }, [
        el('span', { texto: avance.completadas === 0 ? 'Empezar la lección 1' : 'Continuar' }),
        el('span', { clase: 'btn__flecha', atributos: { 'aria-hidden': 'true' }, texto: '→' }),
      ]));
    }

    // Hero
    var hero = el('section', { clase: 'hero' }, [
      el('div', { clase: 'hero__copy' }, [
        el('p', { clase: 'kicker' }, [
          el('span', { clase: 'kicker__dot', atributos: { 'aria-hidden': 'true' } }),
          el('span', { texto: 'Tu ruta de aprendizaje' }),
        ]),
        el('h1', { clase: 'titulo', atributos: { id: 'titulo-inicio' } }, [
          el('span', { texto: 'Aprende a pensar como ' }),
          el('span', { clase: 'titulo--marca', texto: 'programador' }),
          el('span', { texto: '.' }),
        ]),
        el('p', { clase: 'lead', texto: 'Aprende lógica de programación y Python en lecciones cortas. Sin instalar nada.' }),
        acciones.length ? el('div', { clase: 'acciones' }, acciones) : null,
        el('div', { clase: 'progreso-nivel' }, [
          el('div', { clase: 'progreso-nivel__head' }, [
            el('span', { texto: 'Tu avance' }),
            el('strong', { texto: avance.porcentaje + ' %' }),
          ]),
          el('div', {
            clase: 'progreso-nivel__bar',
            atributos: {
              role: 'progressbar',
              'aria-valuenow': avance.porcentaje,
              'aria-valuemin': 0,
              'aria-valuemax': 100,
              'aria-label': 'Avance global de todos los cursos',
            },
          }, [el('i', { estilo: 'width:' + avance.porcentaje + '%' })]),
          el('p', {
            clase: 'progreso-nivel__meta',
            texto: avance.completadas + ' de ' + avance.totalLecciones + ' lecciones completadas',
          }),
        ]),
      ]),
      crearArteHero(),
    ]);

    seccion.appendChild(hero);

    // Tarjetas resumen (sin listas largas de lecciones)
    var tarjetas = [];
    cursos.forEach(function (curso, indice) {
      var tarjeta = crearTarjetaCurso(curso, indice);
      if (tarjeta) {
        tarjetas.push(tarjeta);
      }
    });
    if (tarjetas.length > 0) {
      seccion.appendChild(el('section', {
        clase: 'tarjetas-cursos',
        atributos: { 'aria-label': 'Resumen de cursos' },
      }, tarjetas));
    }

    // Footer
    seccion.appendChild(
      el('footer', { clase: 'pie' }, [
        el('span', { texto: 'Maxcode · aprender haciendo' }),
        el('span', { texto: 'HTML, CSS y JavaScript · sin cuentas' }),
      ])
    );

    contenedor.replaceChildren(seccion);
    document.title = TITULO_INICIO;
  }

  /* ---------- Vista de lección tipo IDE ---------- */

  function esCursoPython(curso) {
    return !!(curso && curso.lenguaje === 'python');
  }

  function claveDeEjercicio(curso, leccion, ejercicio) {
    if (!curso || !leccion || !ejercicio) {
      return '';
    }
    return Logica.claveEjercicio(curso.id, leccion.id, ejercicio.id);
  }

  function esPunteroGrueso() {
    return !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  }

  function lineaDePosicion(texto, posicion) {
    return String(texto).slice(0, posicion).split('\n').length - 1;
  }

  function crearFragmentoTokensPython(texto) {
    var tokens = Editor.tokenizarPython(texto);
    var fragmento = document.createDocumentFragment();
    tokens.forEach(function (token) {
      if (token.tipo === 'texto') {
        fragmento.appendChild(document.createTextNode(token.texto));
      } else {
        fragmento.appendChild(el('span', {
          clase: 'token token--' + token.tipo,
          texto: token.texto,
        }));
      }
    });
    return fragmento;
  }

  function actualizarNumerosEditor() {
    var ui = estado.ui;
    if (!ui || !ui.numeros) {
      return;
    }
    var lineas = ui.textarea.value.split('\n');
    var fragmento = document.createDocumentFragment();
    lineas.forEach(function (_, indice) {
      fragmento.appendChild(el('span', { clase: 'editor__num', texto: String(indice + 1) }));
    });
    ui.numeros.replaceChildren(fragmento);
  }

  function actualizarLineaActivaEditor() {
    var ui = estado.ui;
    if (!ui || !ui.textarea || !ui.lineaActiva) {
      return;
    }
    var estilo = window.getComputedStyle(ui.textarea);
    var altoLinea = parseFloat(estilo.lineHeight) || 21;
    var rellenoSuperior = parseFloat(estilo.paddingTop) || 12;
    var cursor = typeof ui.textarea.selectionStart === 'number' ? ui.textarea.selectionStart : 0;
    var linea = lineaDePosicion(ui.textarea.value, cursor);
    ui.lineaActiva.style.top = (rellenoSuperior + linea * altoLinea - ui.textarea.scrollTop) + 'px';
    ui.lineaActiva.style.height = altoLinea + 'px';
    if (ui.numeros) {
      var numeros = ui.numeros.children;
      for (var i = 0; i < numeros.length; i++) {
        numeros[i].classList.toggle('editor__num--activa', i === linea);
      }
    }
  }

  function sincronizarScrollEditor() {
    var ui = estado.ui;
    if (!ui || !ui.textarea) {
      return;
    }
    if (ui.capa) {
      ui.capa.style.transform = 'translate(' + (-ui.textarea.scrollLeft) + 'px,' +
        (-ui.textarea.scrollTop) + 'px)';
    }
    if (ui.numeros) {
      ui.numeros.style.transform = 'translateY(' + (-ui.textarea.scrollTop) + 'px)';
    }
    actualizarLineaActivaEditor();
  }

  function refrescarEditor() {
    var ui = estado.ui;
    if (!ui || !ui.textarea) {
      return;
    }
    if (ui.capaCodigo) {
      ui.capaCodigo.replaceChildren(crearFragmentoTokensPython(ui.textarea.value));
    }
    actualizarNumerosEditor();
    actualizarLineaActivaEditor();
    if (ui.botonReiniciar && !ui.sinEjercicio) {
      ui.botonReiniciar.disabled = ui.resuelto || ui.textarea.value.trim() === '';
    }
  }

  function guardarBorradorActual() {
    var ui = estado.ui;
    if (!ui || ui.resuelto || !ui.ejercicio || !ui.curso || !ui.leccion) {
      return;
    }
    var clave = claveDeEjercicio(ui.curso, ui.leccion, ui.ejercicio);
    if (clave) {
      estado.borradores[clave] = ui.textarea.value;
    }
  }

  function partirLineas(texto) {
    var lineas = String(texto === null || texto === undefined ? '' : texto).split('\n');
    if (lineas.length > 1 && lineas[lineas.length - 1] === '') {
      lineas.pop();
    }
    return lineas;
  }

  function pintarLineasTerminal(lineas, tipo) {
    var ui = estado.ui;
    if (!ui || !ui.terminalSalida) {
      return;
    }
    var salida = ui.terminalSalida;
    salida.className = 'terminal__salida' + (tipo ? ' terminal__salida--' + tipo : '');
    var fragmento = document.createDocumentFragment();
    lineas.forEach(function (linea) {
      var esError = typeof linea === 'object' && linea !== null;
      var texto = esError ? linea.texto : linea;
      fragmento.appendChild(el('span', {
        clase: 'terminal__linea' + (esError ? ' terminal__linea--error' : ''),
        texto: texto === '' ? '\u00a0' : String(texto),
      }));
    });
    salida.replaceChildren(fragmento);
    salida.scrollTop = 0;
  }

  function pintarFeedback(texto, tipo) {
    var ui = estado.ui;
    if (!ui || !ui.feedback) {
      return;
    }
    ui.feedback.className = 'feedback' + (tipo ? ' feedback--' + tipo : '');
    ui.feedback.textContent = texto;
  }

  function mostrarResultadoPython(resultado) {
    if (!resultado) {
      return;
    }
    var salida = typeof resultado.salida === 'string' ? resultado.salida : '';
    if (resultado.ok) {
      if (salida === '') {
        pintarLineasTerminal(['(El código se ejecutó sin errores y sin salida)'], '');
      } else {
        pintarLineasTerminal(partirLineas(salida), '');
      }
      return;
    }
    var lineas = [];
    if (salida !== '') {
      partirLineas(salida).forEach(function (linea) {
        lineas.push(linea);
      });
    }
    if (resultado.error) {
      lineas.push({ texto: resultado.error, error: true });
    }
    pintarLineasTerminal(lineas, 'error');
  }

  function ejecutarPythonActual() {
    var ui = estado.ui;
    if (!ui || !ui.esPython || !ui.ejercicio) {
      return;
    }
    var ejecucion = ui.ejercicio.ejecucion || {};
    var plantilla = typeof ejecucion.plantilla === 'string' && ejecucion.plantilla !== ''
      ? ejecucion.plantilla
      : '{{codigo}}';
    var programa = plantilla.split('{{codigo}}').join(ui.textarea.value);
    var entrada = Array.isArray(ejecucion.entrada) ? ejecucion.entrada : [];
    var resultado = Python.ejecutar(programa, { entrada: entrada });
    mostrarResultadoPython(resultado);
  }

  function enfocarTrasAcertar() {
    var ui = estado.ui;
    if (!ui) {
      return;
    }
    if (ui.botonSiguiente && !ui.botonSiguiente.disabled) {
      ui.botonSiguiente.focus();
    } else if (ui.botonAnterior && !ui.botonAnterior.disabled) {
      ui.botonAnterior.focus();
    } else if (ui.textarea) {
      ui.textarea.focus();
    }
  }

  function actualizarEstadoLeccion(curso, leccion) {
    var estadoLeccion = contenedor.querySelector('.leccion-cabecera__estado');
    if (estadoLeccion) {
      var completada = Logica.calcularLeccionCompletada(curso.id, leccion, estado.progreso.resueltos);
      estadoLeccion.textContent = completada ? 'Lección completada ✓' : '';
    }
    renderizarBarraLateral(leccion.id);
  }

  function resolverEjercicioActual(mensajeAcierto) {
    var ui = estado.ui;
    if (!ui || !ui.ejercicio) {
      return;
    }
    var clave = claveDeEjercicio(ui.curso, ui.leccion, ui.ejercicio);
    estado.progreso = Logica.agregarResuelto(estado.progreso, clave);
    Almacen.guardarProgreso(estado.progreso);
    if (clave) {
      delete estado.borradores[clave];
    }

    ui.resuelto = true;
    ui.textarea.readOnly = true;
    ui.textarea.removeAttribute('aria-invalid');
    ui.chip.textContent = 'Resuelto ✓';
    ui.chip.className = 'editor__chip editor__chip--resuelto';
    ui.editor.classList.add('editor--resuelto');
    ui.botonComprobar.disabled = true;
    ui.botonReiniciar.disabled = true;

    if (ui.esPython) {
      pintarFeedback(mensajeAcierto, 'ok');
    } else {
      pintarLineasTerminal([mensajeAcierto], 'ok');
    }
    actualizarEstadoLeccion(ui.curso, ui.leccion);
    enfocarTrasAcertar();
  }

  function comprobarActual() {
    var ui = estado.ui;
    if (!ui || !ui.ejercicio || ui.resuelto) {
      return;
    }
    var mensajes = estado.contenido.mensajes;
    var veredicto = Logica.evaluarRespuesta(ui.textarea.value, ui.ejercicio);

    if (veredicto === 'vacio') {
      ui.textarea.setAttribute('aria-invalid', 'true');
      if (ui.esPython) {
        pintarFeedback(mensajes.vacio, 'aviso');
      } else {
        pintarLineasTerminal([mensajes.vacio], 'aviso');
      }
      ui.textarea.focus();
      return;
    }

    if (veredicto === 'incorrecto') {
      ui.textarea.setAttribute('aria-invalid', 'true');
      var conPista = mensajes.error + '\n' + mensajes.prefijoPista + ui.ejercicio.pista;
      if (ui.esPython) {
        pintarFeedback(conPista, 'error');
      } else {
        pintarLineasTerminal(partirLineas(conPista), 'error');
      }
      ui.textarea.focus();
      return;
    }

    ui.textarea.removeAttribute('aria-invalid');
    resolverEjercicioActual(mensajes.acierto);
  }

  /* ---------- Atajos del editor, diálogo y reinicio ---------- */

  function abrirDialogoAtajos(origen) {
    if (!dialogoAtajos || dialogoAtajos.open) {
      return;
    }
    origenDialogoAtajos = origen || null;
    if (typeof dialogoAtajos.showModal === 'function') {
      dialogoAtajos.showModal();
    } else {
      dialogoAtajos.setAttribute('open', '');
    }
  }

  function devolverFocoDialogo() {
    if (dialogoAtajos && dialogoAtajos.open) {
      return;
    }
    var destino = origenDialogoAtajos;
    origenDialogoAtajos = null;
    if (destino && destino.isConnected && !destino.disabled) {
      destino.focus();
    } else if (estado.ui && estado.ui.botonAtajos && estado.ui.botonAtajos.isConnected) {
      estado.ui.botonAtajos.focus();
    }
  }

  function cerrarDialogoAtajos() {
    if (!dialogoAtajos) {
      return;
    }
    if (typeof dialogoAtajos.close === 'function' && dialogoAtajos.open) {
      dialogoAtajos.close();
    } else {
      dialogoAtajos.removeAttribute('open');
    }
    devolverFocoDialogo();
  }

  function textoAyudaTerminal(esPython) {
    return esPython
      ? 'Pulsa ▶ Ejecutar para ver la salida de tu código.'
      : 'Pulsa Comprobar para ver el resultado de tu respuesta.';
  }

  function limpiarFeedback() {
    var ui = estado.ui;
    if (!ui || !ui.feedback) {
      return;
    }
    ui.feedback.className = 'feedback';
    ui.feedback.replaceChildren();
  }

  function reiniciarTerminal() {
    var ui = estado.ui;
    if (!ui || !ui.terminalSalida) {
      return;
    }
    ui.terminalSalida.className = 'terminal__salida';
    ui.terminalSalida.textContent = textoAyudaTerminal(ui.esPython);
    ui.terminalSalida.scrollTop = 0;
  }

  function actualizarBotonReiniciar(ui, texto) {
    if (ui.botonReiniciar && !ui.sinEjercicio) {
      ui.botonReiniciar.disabled = ui.resuelto || texto.trim() === '';
    }
  }

  function aplicarCambioEditor(ui, texto, inicio, fin) {
    if (!ui || !ui.textarea) {
      return;
    }
    ui.textarea.value = texto;
    if (typeof inicio === 'number' && typeof fin === 'number') {
      ui.textarea.setSelectionRange(inicio, fin);
    }
    guardarBorradorActual();
    ui.textarea.removeAttribute('aria-invalid');
    if (ui.capaCodigo) {
      ui.capaCodigo.replaceChildren(crearFragmentoTokensPython(texto));
    }
    actualizarNumerosEditor();
    sincronizarScrollEditor();
    actualizarBotonReiniciar(ui, texto);
  }

  function aplicarResultadoEditor(ui, resultado) {
    if (!resultado) {
      return;
    }
    aplicarCambioEditor(ui, resultado.texto, resultado.inicio, resultado.fin);
  }

  function omitirCierreAutomatico(ui, caracter) {
    var ta = ui.textarea;
    if (ta.selectionStart !== ta.selectionEnd) {
      return false;
    }
    if (ta.value.charAt(ta.selectionStart) !== caracter) {
      return false;
    }
    ta.setSelectionRange(ta.selectionStart + 1, ta.selectionStart + 1);
    sincronizarScrollEditor();
    return true;
  }

  function manejarTeclaEditor(evento) {
    var ui = estado.ui;
    if (!ui || !ui.textarea || !ui.ejercicio || evento.isComposing) {
      return;
    }
    var ta = ui.textarea;
    var tecla = evento.key;
    var ctrlOMeta = evento.ctrlKey || evento.metaKey;
    var esPython = ui.esPython;

    if (ta.readOnly) {
      if (esPython && ctrlOMeta && !evento.altKey && !evento.shiftKey && tecla === 'Enter') {
        evento.preventDefault();
        if (ui.botonEjecutar && !ui.botonEjecutar.disabled) {
          ui.botonEjecutar.click();
        }
      }
      return;
    }
    if (ui.sinEjercicio) {
      return;
    }

    if (ctrlOMeta && !evento.altKey) {
      if (tecla === 'Enter') {
        if (evento.shiftKey) {
          if (!esPython) {
            return;
          }
          evento.preventDefault();
          if (ui.botonComprobar && !ui.botonComprobar.disabled) {
            ui.botonComprobar.click();
          }
          return;
        }
        evento.preventDefault();
        if (esPython) {
          if (ui.botonEjecutar && !ui.botonEjecutar.disabled) {
            ui.botonEjecutar.click();
          }
        } else if (ui.botonComprobar && !ui.botonComprobar.disabled) {
          ui.botonComprobar.click();
        }
        return;
      }
      if (esPython && (tecla === '/' || tecla === 'Slash' || evento.code === 'Slash')) {
        evento.preventDefault();
        aplicarResultadoEditor(
          ui,
          Editor.alternarComentario(ta.value, ta.selectionStart, ta.selectionEnd)
        );
      }
      return;
    }

    if (evento.altKey && !evento.shiftKey && (tecla === 'ArrowUp' || tecla === 'ArrowDown')) {
      evento.preventDefault();
      aplicarResultadoEditor(
        ui,
        Editor.moverLineas(
          ta.value,
          ta.selectionStart,
          ta.selectionEnd,
          tecla === 'ArrowUp' ? -1 : 1
        )
      );
      return;
    }

    if (tecla === 'Tab' && !evento.altKey) {
      evento.preventDefault();
      aplicarResultadoEditor(
        ui,
        evento.shiftKey
          ? Editor.desindentar(ta.value, ta.selectionStart, ta.selectionEnd)
          : Editor.indentar(ta.value, ta.selectionStart, ta.selectionEnd)
      );
      return;
    }

    if (tecla === 'Enter' && !evento.altKey && !evento.shiftKey) {
      evento.preventDefault();
      aplicarResultadoEditor(
        ui,
        Editor.nuevaLinea(ta.value, ta.selectionStart, ta.selectionEnd)
      );
      return;
    }

    if (!evento.altKey) {
      if (tecla === ')' || tecla === ']') {
        if (omitirCierreAutomatico(ui, tecla)) {
          evento.preventDefault();
        }
        return;
      }
      if (tecla === '(' || tecla === '[' || tecla === '"' || tecla === "'") {
        if ((tecla === '"' || tecla === "'") && omitirCierreAutomatico(ui, tecla)) {
          evento.preventDefault();
          return;
        }
        var resultado = Editor.autoCerrar(ta.value, ta.selectionStart, ta.selectionEnd, tecla);
        if (resultado) {
          evento.preventDefault();
          aplicarResultadoEditor(ui, resultado);
        }
      }
    }
  }

  function reiniciarEjercicioActual() {
    var ui = estado.ui;
    if (!ui || !ui.ejercicio || ui.resuelto) {
      return;
    }
    if (ui.textarea.value.trim() !== '' &&
        !window.confirm('¿Borrar lo que escribiste? Tu progreso no cambia.')) {
      return;
    }
    var texto = typeof ui.textoEstable === 'string' ? ui.textoEstable : '';
    var clave = claveDeEjercicio(ui.curso, ui.leccion, ui.ejercicio);
    if (clave) {
      if (texto === '') {
        delete estado.borradores[clave];
      } else {
        estado.borradores[clave] = texto;
      }
    }
    ui.textarea.value = texto;
    ui.textarea.removeAttribute('aria-invalid');
    ui.textarea.focus();
    ui.textarea.setSelectionRange(texto.length, texto.length);
    ui.textarea.scrollTop = 0;
    ui.textarea.scrollLeft = 0;
    if (ui.capaCodigo) {
      ui.capaCodigo.replaceChildren(crearFragmentoTokensPython(texto));
    }
    actualizarNumerosEditor();
    sincronizarScrollEditor();
    actualizarBotonReiniciar(ui, texto);
    reiniciarTerminal();
    limpiarFeedback();
  }

  function crearSeccionEditor(ui, esPython, archivo, etiqueta, placeholder, textoInicial, resuelto, sinEjercicio) {
    var chip = el('span', {
      clase: 'editor__chip' + (resuelto ? ' editor__chip--resuelto' : ''),
      texto: resuelto ? 'Resuelto ✓' : 'Sin resolver',
    });
    var head = el('div', { clase: 'editor__head' }, [
      el('span', { clase: 'editor__pestana' }, [
        el('span', { clase: 'editor__pestana-icono', atributos: { 'aria-hidden': 'true' } }),
        el('span', { texto: archivo }),
      ]),
      chip,
    ]);

    var numeros = el('div', { clase: 'editor__gutter-numeros' });
    var gutter = el('div', {
      clase: 'editor__gutter',
      atributos: { 'aria-hidden': 'true' },
    }, [numeros]);

    var lineaActiva = el('div', { clase: 'editor__linea-activa', atributos: { 'aria-hidden': 'true' } });
    var capa = null;
    var textarea = el('textarea', {
      clase: 'editor__input',
      atributos: {
        id: 'editor-codigo',
        wrap: 'off',
        spellcheck: 'false',
        autocapitalize: 'off',
        autocomplete: 'off',
        autocorrect: 'off',
        placeholder: placeholder,
        rows: '1',
      },
    });
    textarea.value = textoInicial;
    if (resuelto || sinEjercicio) {
      textarea.readOnly = true;
    }
    if (sinEjercicio) {
      textarea.disabled = true;
    }

    var areaHijos = [lineaActiva];
    if (esPython) {
      capa = el('pre', { clase: 'editor__resaltado', atributos: { 'aria-hidden': 'true' } }, [
        el('code'),
      ]);
      areaHijos.push(capa);
    }
    areaHijos.push(textarea);
    var area = el('div', { clase: 'editor__area' }, areaHijos);
    var cuerpo = el('div', { clase: 'editor__body' }, [gutter, area]);
    var label = el('label', {
      clase: 'visualmente-oculta',
      texto: etiqueta,
      atributos: { for: 'editor-codigo' },
    });

    var botonEjecutar = null;
    if (esPython) {
      botonEjecutar = el('button', {
        clase: 'btn btn--primary btn--accion',
        texto: '▶ Ejecutar',
        atributos: {
          type: 'button',
          title: 'Ejecutar (Ctrl+Enter)',
          'aria-label': 'Ejecutar (Ctrl+Enter)',
          'aria-keyshortcuts': 'Control+Enter',
        },
      });
    }
    var botonComprobar = el('button', {
      clase: 'btn btn--cielo btn--accion',
      texto: 'Comprobar',
      atributos: {
        type: 'button',
        title: esPython ? 'Comprobar (Ctrl+Shift+Enter)' : 'Comprobar (Ctrl+Enter)',
        'aria-label': esPython ? 'Comprobar (Ctrl+Shift+Enter)' : 'Comprobar (Ctrl+Enter)',
        'aria-keyshortcuts': esPython ? 'Control+Shift+Enter' : 'Control+Enter',
      },
    });
    var botonReiniciar = el('button', {
      clase: 'btn btn--ghost btn--accion',
      texto: 'Reiniciar',
      atributos: {
        type: 'button',
        title: 'Reiniciar: borra lo escrito y vuelve al inicio del ejercicio',
      },
    });
    var botonAtajos = el('button', {
      clase: 'btn btn--ghost btn--accion',
      texto: 'Atajos',
      atributos: { type: 'button', 'aria-haspopup': 'dialog', 'aria-controls': 'dialogo-atajos' },
    });

    if (resuelto || sinEjercicio) {
      botonComprobar.disabled = true;
    }
    if (sinEjercicio) {
      botonReiniciar.disabled = true;
      botonAtajos.disabled = true;
      if (botonEjecutar) {
        botonEjecutar.disabled = true;
      }
    }

    var accionesHijos = [];
    if (botonEjecutar) {
      accionesHijos.push(botonEjecutar);
    }
    accionesHijos.push(botonComprobar, botonReiniciar, botonAtajos);
    var acciones = el('div', { clase: 'editor__acciones' }, accionesHijos);

    var feedback = null;
    if (esPython) {
      feedback = el('div', {
        clase: 'feedback',
        atributos: { role: 'status', 'aria-live': 'polite' },
      });
    }

    var seccion = el('section', {
      clase: 'editor' + (esPython ? ' editor--python' : ' editor--texto'),
      atributos: { 'aria-label': etiqueta },
    }, [label, head, cuerpo, acciones]);
    if (feedback) {
      seccion.appendChild(feedback);
    }

    ui.editor = seccion;
    ui.textarea = textarea;
    ui.chip = chip;
    ui.capa = capa;
    ui.capaCodigo = capa ? capa.querySelector('code') : null;
    ui.numeros = numeros;
    ui.lineaActiva = lineaActiva;
    ui.feedback = feedback;
    ui.botonEjecutar = botonEjecutar;
    ui.botonComprobar = botonComprobar;
    ui.botonReiniciar = botonReiniciar;
    ui.botonAtajos = botonAtajos;
    ui.textoEstable = textoInicial;

    if (sinEjercicio) {
      return seccion;
    }

    if (botonEjecutar) {
      botonEjecutar.addEventListener('click', ejecutarPythonActual);
    }
    botonComprobar.addEventListener('click', comprobarActual);
    botonReiniciar.addEventListener('click', reiniciarEjercicioActual);
    botonAtajos.addEventListener('click', function () {
      abrirDialogoAtajos(botonAtajos);
    });

    textarea.addEventListener('input', function () {
      var actual = estado.ui;
      if (!actual || actual.resuelto) {
        return;
      }
      var clave = claveDeEjercicio(actual.curso, actual.leccion, actual.ejercicio);
      if (clave) {
        estado.borradores[clave] = textarea.value;
      }
      textarea.removeAttribute('aria-invalid');
      if (actual.capaCodigo) {
        actual.capaCodigo.replaceChildren(crearFragmentoTokensPython(textarea.value));
      }
      actualizarNumerosEditor();
      actualizarLineaActivaEditor();
      actualizarBotonReiniciar(actual, textarea.value);
    });
    textarea.addEventListener('scroll', sincronizarScrollEditor);
    textarea.addEventListener('keydown', manejarTeclaEditor);
    textarea.addEventListener('keyup', actualizarLineaActivaEditor);
    textarea.addEventListener('click', actualizarLineaActivaEditor);
    textarea.addEventListener('focus', actualizarLineaActivaEditor);

    return seccion;
  }

  function crearSeccionTerminal(esPython) {
    var salida = el('div', {
      clase: 'terminal__salida',
      atributos: { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' },
    });
    salida.textContent = textoAyudaTerminal(esPython);
    var head = el('div', { clase: 'terminal__head' }, [
      el('h2', {
        clase: 'terminal__titulo',
        texto: 'Terminal',
        atributos: { id: 'titulo-terminal' },
      }),
      el('span', { clase: 'terminal__puntos', atributos: { 'aria-hidden': 'true' } }, [
        el('i'),
        el('i'),
        el('i'),
      ]),
    ]);
    return el('section', {
      clase: 'terminal',
      atributos: { 'aria-labelledby': 'titulo-terminal' },
    }, [head, salida]);
  }

  function cambiarEjercicio(nuevoIndice) {
    var actual = estado.leccionActual;
    if (!actual) {
      return;
    }
    var ejercicios = Array.isArray(actual.leccion.ejercicios) ? actual.leccion.ejercicios : [];
    var indiceAnterior = estado.ejercicioIndice;
    if (nuevoIndice < 0 || nuevoIndice >= ejercicios.length || nuevoIndice === indiceAnterior) {
      return;
    }
    guardarBorradorActual();
    estado.ejercicioIndice = nuevoIndice;
    renderizarLeccionActual();
    var ui = estado.ui;
    if (!ui) {
      return;
    }
    var direccion = nuevoIndice > indiceAnterior ? 1 : -1;
    if (esPunteroGrueso()) {
      var boton = direccion > 0 ? ui.botonSiguiente : ui.botonAnterior;
      if (!boton || boton.disabled) {
        boton = direccion > 0 ? ui.botonAnterior : ui.botonSiguiente;
      }
      if (boton) {
        boton.focus();
      }
    } else if (ui.textarea) {
      ui.textarea.focus();
    }
  }

  function renderizarLeccionActual() {
    var actual = estado.leccionActual;
    if (!actual) {
      return;
    }
    var curso = actual.curso;
    var leccion = actual.leccion;
    var esPython = esCursoPython(curso);
    var ejercicios = Array.isArray(leccion.ejercicios) ? leccion.ejercicios : [];
    var total = ejercicios.length;
    var indice = total > 0 ? Math.max(0, Math.min(estado.ejercicioIndice, total - 1)) : 0;
    estado.ejercicioIndice = indice;
    var ejercicio = total > 0 ? ejercicios[indice] : null;
    var hayEjercicio = !!(ejercicio && typeof ejercicio === 'object');
    var clave = hayEjercicio ? claveDeEjercicio(curso, leccion, ejercicio) : '';
    var resuelto = hayEjercicio && Logica.estaResuelto(clave, estado.progreso.resueltos);
    var completada = Logica.calcularLeccionCompletada(curso.id, leccion, estado.progreso.resueltos);
    var mensajes = estado.contenido.mensajes;

    var numero = curso.lecciones.indexOf(leccion) + 1;
    var totalLecciones = curso.lecciones.length;

    var cabeceraHijos = [
      el('p', {
        clase: 'leccion-cabecera__etiqueta',
        texto: curso.nombre + ' · Lección ' + numero + ' de ' + totalLecciones,
      }),
      el('h1', {
        clase: 'leccion-cabecera__titulo',
        texto: leccion.titulo,
        atributos: { id: 'titulo-leccion' },
      }),
      el('p', {
        clase: 'leccion-cabecera__estado',
        texto: completada ? 'Lección completada ✓' : '',
        atributos: { role: 'status' },
      }),
    ];
    if (typeof leccion.descripcion === 'string' && leccion.descripcion.trim() !== '') {
      cabeceraHijos.push(el('p', {
        clase: 'leccion-cabecera__descripcion',
        texto: leccion.descripcion,
      }));
    }

    var contenidoEjemplo =
      typeof leccion.ejemplo === 'string' && leccion.ejemplo.indexOf('\n') !== -1
        ? el('pre', { clase: 'panel__codigo' }, [el('code', { texto: leccion.ejemplo })])
        : el('p', { texto: leccion.ejemplo });

    var instruccionesHijos = cabeceraHijos.concat([
      el('section', {
        clase: 'panel',
        atributos: { 'aria-labelledby': 'titulo-explicacion' },
      }, [
        el('p', {
          clase: 'panel__label',
          texto: 'Explicación',
          atributos: { id: 'titulo-explicacion' },
        }),
        el('p', { texto: leccion.explicacion }),
      ]),
      el('section', {
        clase: 'panel panel--ejemplo',
        atributos: { 'aria-labelledby': 'titulo-ejemplo' },
      }, [
        el('p', {
          clase: 'panel__label',
          texto: 'Ejemplo',
          atributos: { id: 'titulo-ejemplo' },
        }),
        contenidoEjemplo,
      ]),
    ]);

    if (hayEjercicio) {
      instruccionesHijos.push(el('section', {
        clase: 'ejercicio-enunciado',
        atributos: { 'aria-labelledby': 'titulo-ejercicio-actual' },
      }, [
        el('p', {
          clase: 'ejercicio-indicador',
          texto: 'Ejercicio ' + (indice + 1) + ' de ' + total,
        }),
        el('h2', {
          clase: 'visualmente-oculta',
          texto: 'Enunciado del ejercicio',
          atributos: { id: 'titulo-ejercicio-actual' },
        }),
        el('p', { clase: 'ejercicio-texto', texto: ejercicio.enunciado }),
      ]));
    }

    var instrucciones = el('section', { clase: 'leccion-instrucciones' }, instruccionesHijos);

    var archivo = curso.archivoEditor || (esPython ? 'script.py' : 'respuesta.txt');
    var etiquetaEditor = esPython ? 'Editor de código' : 'Editor de respuesta';
    var placeholder = esPython ? 'Escribe aquí tu línea de Python' : 'Escribe aquí tu respuesta';
    var textoInicial = '';
    if (hayEjercicio) {
      if (resuelto) {
        textoInicial = typeof ejercicio.respuestaCorrecta === 'string' ? ejercicio.respuestaCorrecta : '';
      } else {
        textoInicial = clave && typeof estado.borradores[clave] === 'string' ? estado.borradores[clave] : '';
      }
    }

    var ui = {
      curso: curso,
      leccion: leccion,
      ejercicio: hayEjercicio ? ejercicio : null,
      esPython: esPython,
      resuelto: resuelto,
      sinEjercicio: !hayEjercicio,
    };
    estado.ui = ui;

    var seccionEditor = crearSeccionEditor(
      ui, esPython, archivo, etiquetaEditor, placeholder, textoInicial, resuelto, !hayEjercicio
    );
    var seccionTerminal = crearSeccionTerminal(esPython);
    ui.terminalSalida = seccionTerminal.querySelector('.terminal__salida');

    var botonAnterior = el('button', {
      clase: 'btn btn--ghost practica-nav__btn',
      texto: '← Anterior',
      atributos: { type: 'button' },
    });
    var botonSiguiente = el('button', {
      clase: 'btn btn--ghost practica-nav__btn',
      texto: 'Siguiente →',
      atributos: { type: 'button' },
    });
    if (indice <= 0 || !hayEjercicio) {
      botonAnterior.disabled = true;
    }
    if (indice >= total - 1 || !hayEjercicio) {
      botonSiguiente.disabled = true;
    }
    ui.botonAnterior = botonAnterior;
    ui.botonSiguiente = botonSiguiente;
    botonAnterior.addEventListener('click', function () {
      cambiarEjercicio(estado.ejercicioIndice - 1);
    });
    botonSiguiente.addEventListener('click', function () {
      cambiarEjercicio(estado.ejercicioIndice + 1);
    });

    var navegacion = el('nav', {
      clase: 'practica-nav',
      atributos: { 'aria-label': 'Navegación de ejercicios' },
    }, [botonAnterior, botonSiguiente]);

    var ide = el('div', { clase: 'ide' }, [seccionEditor, seccionTerminal, navegacion]);
    var practica = el('section', {
      clase: 'leccion-practica',
      atributos: { 'aria-label': 'Editor y terminal' },
    }, [ide]);

    var layout = el('div', { clase: 'leccion-layout' }, [instrucciones, practica]);
    var articulo = el('article', { clase: 'leccion-vista' }, [layout]);

    contenedor.replaceChildren(articulo);
    document.title = leccion.titulo + ' — Maxcode';
    refrescarEditor();
    if (hayEjercicio && resuelto) {
      if (esPython) {
        pintarFeedback(mensajes.acierto, 'ok');
      } else {
        pintarLineasTerminal([mensajes.acierto], 'ok');
      }
    }
  }

  function renderizarLeccion(curso, leccion) {
    estado.leccionActual = { curso: curso, leccion: leccion };
    estado.ejercicioIndice = Logica.indiceEjercicioInicial(
      curso, leccion, estado.progreso.resueltos
    );
    estado.borradores = {};
    renderizarLeccionActual();
  }

  /* ---------- Enrutado y carga ---------- */

  function renderizar() {
    if (!estado.contenido) {
      return;
    }

    var ruta = Logica.parsearHash(window.location.hash);
    if (ruta.vista === 'leccion') {
      var resultado = Logica.buscarLeccionPorId(estado.contenido.cursos, ruta.leccionId);
      if (resultado) {
        renderizarLeccion(resultado.curso, resultado.leccion);
        renderizarBarraLateral(resultado.leccion.id);
        return;
      }
    }

    estado.leccionActual = null;
    estado.ui = null;
    renderizarInicio();
    renderizarBarraLateral(null);
  }

  function mostrarCargando() {
    document.title = TITULO_INICIO;
    contenedor.replaceChildren(
      el('p', { clase: 'estado', texto: 'Cargando contenido…', atributos: { role: 'status' } })
    );
  }

  function mostrarErrorCarga() {
    var boton = el('button', { clase: 'btn btn--primary', texto: 'Reintentar', atributos: { type: 'button' } });
    boton.addEventListener('click', cargarContenido);

    contenedor.replaceChildren(
      el('div', { clase: 'estado estado--error', atributos: { role: 'alert' } }, [
        el('p', { texto: 'No se pudo cargar el contenido del curso.' }),
        boton,
      ])
    );
  }

  function cargarContenido() {
    estado.cargando = true;
    estado.error = false;
    mostrarCargando();

    fetch('contenido.json')
      .then(function (respuesta) {
        if (!respuesta.ok) {
          throw new Error('Error ' + respuesta.status);
        }
        return respuesta.json();
      })
      .then(function (datos) {
        if (!datos || !Array.isArray(datos.cursos) || !datos.mensajes) {
          throw new Error('Contenido con formato inválido');
        }
        estado.contenido = datos;
        estado.cargando = false;
        renderizar();
      })
      .catch(function () {
        estado.cargando = false;
        estado.error = true;
        mostrarErrorCarga();
      });
  }

  function registrarServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(function () {
        // Sin service worker la página sigue funcionando con conexión.
      });
    }
  }

  function iniciar() {
    contenedor = document.getElementById('app');
    barraLateral = document.getElementById('barra-lateral');
    telon = document.getElementById('telon');
    botonCursos = document.getElementById('boton-cursos');
    mqEscritorio = typeof window.matchMedia === 'function'
      ? window.matchMedia('(min-width: 960px)')
      : null;
    estado.progreso = Almacen.leerProgreso();

    if (botonCursos) {
      botonCursos.addEventListener('click', abrirDrawer);
    }
    if (telon) {
      telon.addEventListener('click', function () {
        cerrarDrawer(true);
      });
    }
    dialogoAtajos = document.getElementById('dialogo-atajos');
    if (dialogoAtajos) {
      dialogoAtajos.addEventListener('close', devolverFocoDialogo);
    }
    var botonCerrarAtajos = document.getElementById('boton-cerrar-atajos');
    if (botonCerrarAtajos) {
      botonCerrarAtajos.addEventListener('click', cerrarDialogoAtajos);
    }
    if (barraLateral) {
      barraLateral.addEventListener('click', function (evento) {
        var objetivo = evento.target;
        var cerrar = objetivo && objetivo.closest ? objetivo.closest('.barra-lateral__cerrar') : null;
        if (cerrar) {
          cerrarDrawer(true);
          return;
        }
        var enlace = objetivo && objetivo.closest ? objetivo.closest('a') : null;
        if (enlace && drawerAbierto) {
          cerrarDrawer(false);
          window.setTimeout(function () {
            if (contenedor) {
              contenedor.focus({ preventScroll: true });
            }
          }, 0);
        }
      });
    }
    document.addEventListener('keydown', function (evento) {
      if (evento.key === 'Escape' && drawerAbierto) {
        cerrarDrawer(true);
      }
      if (evento.key === 'Escape' && dialogoAtajos && dialogoAtajos.open &&
          typeof dialogoAtajos.showModal !== 'function') {
        cerrarDialogoAtajos();
      }
    });
    if (mqEscritorio) {
      if (typeof mqEscritorio.addEventListener === 'function') {
        mqEscritorio.addEventListener('change', alCambiarViewport);
      } else if (typeof mqEscritorio.addListener === 'function') {
        mqEscritorio.addListener(alCambiarViewport);
      }
    }
    aplicarInertBarra();

    var enlaceSaltar = document.querySelector('.saltar');
    if (enlaceSaltar) {
      enlaceSaltar.addEventListener('click', function (evento) {
        evento.preventDefault();
        contenedor.focus();
      });
    }

    window.addEventListener('hashchange', function () {
      if (drawerAbierto) {
        cerrarDrawer(false);
      }
      renderizar();
      window.scrollTo(0, 0);
      if (contenedor) {
        contenedor.focus({ preventScroll: true });
      }
    });

    if (document.readyState === 'complete') {
      registrarServiceWorker();
    } else {
      window.addEventListener('load', registrarServiceWorker);
    }

    cargarContenido();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();