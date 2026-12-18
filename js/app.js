(function () {
  'use strict';

  var Logica = window.MaxcodeLogica;
  var Almacen = window.MaxcodeAlmacen;

  var TITULO_INICIO = 'Maxcode — Aprende lógica de programación y Python';
  var contenedor = null;
  var barraLateral = null;
  var telon = null;
  var botonCursos = null;
  var mqEscritorio = null;
  var drawerAbierto = false;

  var estado = {
    contenido: null,
    progreso: Logica.crearProgresoVacio(),
    cargando: true,
    error: false,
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
    var arte = el('div', { clase: 'arte-arcade' }, [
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
      el('span', { clase: 'arte-arcade__label', texto: 'PRESS START' }),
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

  /* ---------- Vista de lección ---------- */

  function aplicarEstadoResuelto(formulario, retro, campo, boton, cabecera, mensajeAcierto) {
    formulario.classList.remove('ejercicio--error', 'ejercicio--aviso');
    formulario.classList.add('ejercicio--resuelto');
    campo.disabled = true;
    boton.disabled = true;
    campo.removeAttribute('aria-invalid');

    if (!cabecera.querySelector('.ejercicio__estado')) {
      cabecera.appendChild(el('span', { clase: 'ejercicio__estado', texto: 'Resuelto ✓' }));
    }

    retro.replaceChildren(el('p', { clase: 'retro retro--ok', texto: mensajeAcierto }));
  }

  function comprobarRespuesta(formulario, retro, cabecera, campo, boton, curso, leccion, ejercicio, mensajes) {
    var veredicto = Logica.evaluarRespuesta(campo.value, ejercicio);
    formulario.classList.remove('ejercicio--error', 'ejercicio--aviso');

    if (veredicto === 'vacio') {
      formulario.classList.add('ejercicio--aviso');
      campo.setAttribute('aria-invalid', 'true');
      retro.replaceChildren(el('p', { clase: 'retro retro--aviso', texto: mensajes.vacio }));
      campo.focus();
      return;
    }

    if (veredicto === 'incorrecto') {
      formulario.classList.add('ejercicio--error');
      campo.setAttribute('aria-invalid', 'true');
      retro.replaceChildren(
        el('p', { clase: 'retro retro--error', texto: mensajes.error }),
        el('p', { clase: 'retro retro--pista', texto: mensajes.prefijoPista + ejercicio.pista })
      );
      campo.focus();
      return;
    }

    var clave = Logica.claveEjercicio(curso.id, leccion.id, ejercicio.id);
    estado.progreso = Logica.agregarResuelto(estado.progreso, clave);
    Almacen.guardarProgreso(estado.progreso);
    aplicarEstadoResuelto(formulario, retro, campo, boton, cabecera, mensajes.acierto);
    actualizarEstadoLeccion(curso, leccion);
    enfocarSiguienteEjercicio(formulario);
  }

  function actualizarEstadoLeccion(curso, leccion) {
    var estadoLeccion = contenedor.querySelector('.leccion-cabecera__estado');
    if (estadoLeccion) {
      var completada = Logica.calcularLeccionCompletada(curso.id, leccion, estado.progreso.resueltos);
      estadoLeccion.textContent = completada ? 'Lección completada ✓' : '';
    }

    var chipResueltos = contenedor.querySelector('.leccion-cabecera__resueltos');
    if (chipResueltos && Array.isArray(leccion.ejercicios)) {
      var resueltos = 0;
      leccion.ejercicios.forEach(function (ejercicio) {
        var clave = Logica.claveEjercicio(curso.id, leccion.id, ejercicio.id);
        if (Logica.estaResuelto(clave, estado.progreso.resueltos)) {
          resueltos++;
        }
      });
      chipResueltos.textContent = resueltos + ' de ' + leccion.ejercicios.length + ' resueltos';
    }
    renderizarBarraLateral(leccion.id);
  }

  function enfocarSiguienteEjercicio(formulario) {
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    var ejercicios = Array.prototype.slice.call(contenedor.querySelectorAll('.ejercicio'));
    var indice = ejercicios.indexOf(formulario);
    var siguiente = null;
    var i;

    for (i = indice + 1; i < ejercicios.length && !siguiente; i += 1) {
      var campo = ejercicios[i].querySelector('input');
      if (campo && !campo.disabled) {
        siguiente = campo;
      }
    }
    for (i = 0; i < indice && !siguiente; i += 1) {
      var anterior = ejercicios[i].querySelector('input');
      if (anterior && !anterior.disabled) {
        siguiente = anterior;
      }
    }

    if (siguiente) {
      siguiente.focus();
      return;
    }

    var volver = contenedor.querySelector('.volver');
    if (volver) {
      volver.focus();
    }
  }

  function crearEjercicio(curso, leccion, ejercicio, indice, mensajes) {
    var clave = Logica.claveEjercicio(curso.id, leccion.id, ejercicio.id);
    var resuelto = Logica.estaResuelto(clave, estado.progreso.resueltos);

    var campo = el('input', {
      clase: 'ejercicio__campo',
      atributos: {
        type: 'text',
        autocomplete: 'off',
        autocapitalize: 'off',
        autocorrect: 'off',
        spellcheck: 'false',
        placeholder: 'Tu respuesta',
        'aria-label': 'Tu respuesta al ejercicio ' + (indice + 1),
      },
    });

    var boton = el('button', {
      clase: 'btn',
      texto: 'Comprobar',
      atributos: { type: 'submit' },
    });

    var retro = el('div', { clase: 'ejercicio__retro', atributos: { role: 'status', 'aria-live': 'polite' } });

    var cabecera = el('div', { clase: 'ejercicio__head' }, [
      el('span', { clase: 'ejercicio__num', texto: ejercicio.id }),
    ]);

    var formulario = el(
      'form',
      {
        clase: 'ejercicio',
        atributos: { novalidate: true },
      },
      [
        cabecera,
        el('p', { clase: 'ejercicio__enunciado', texto: ejercicio.enunciado }),
        el('div', { clase: 'ejercicio__row' }, [campo, boton]),
        retro,
      ]
    );

    if (resuelto) {
      aplicarEstadoResuelto(formulario, retro, campo, boton, cabecera, mensajes.acierto);
    } else {
      formulario.addEventListener('submit', function (evento) {
        evento.preventDefault();
        comprobarRespuesta(formulario, retro, cabecera, campo, boton, curso, leccion, ejercicio, mensajes);
      });
    }

    return formulario;
  }

  function renderizarLeccion(curso, leccion) {
    var mensajes = estado.contenido.mensajes;
    var numero = curso.lecciones.indexOf(leccion) + 1;
    var total = curso.lecciones.length;
    var completada = Logica.calcularLeccionCompletada(curso.id, leccion, estado.progreso.resueltos);

    var ejerciciosContainer = el('section', { clase: 'ejercicios' });
    leccion.ejercicios.forEach(function (ejercicio, indice) {
      ejerciciosContainer.appendChild(crearEjercicio(curso, leccion, ejercicio, indice, mensajes));
    });

    var resueltos = 0;
    leccion.ejercicios.forEach(function (ejercicio) {
      var clave = Logica.claveEjercicio(curso.id, leccion.id, ejercicio.id);
      if (Logica.estaResuelto(clave, estado.progreso.resueltos)) {
        resueltos++;
      }
    });

    var cabeceraHijos = [
      el('p', {
        clase: 'leccion-cabecera__etiqueta',
        texto: curso.nombre + ' · Lección ' + numero + ' de ' + total,
      }),
      el('h1', { clase: 'leccion-cabecera__titulo', texto: leccion.titulo }),
      el('p', {
        clase: 'leccion-cabecera__estado',
        texto: completada ? 'Lección completada ✓' : '',
        atributos: { role: 'status' },
      }),
    ];
    if (typeof leccion.descripcion === 'string' && leccion.descripcion.trim() !== '') {
      cabeceraHijos.push(
        el('p', { clase: 'leccion-cabecera__descripcion', texto: leccion.descripcion })
      );
    }
    cabeceraHijos.push(el('div', { clase: 'leccion-cabecera__meta' }, [
      el('span', {
        clase: 'chip leccion-cabecera__resueltos',
        texto: resueltos + ' de ' + leccion.ejercicios.length + ' resueltos',
      }),
      el('span', { clase: 'chip chip--ghost', texto: '~ 6 min' }),
    ]));

    var contenidoEjemplo =
      typeof leccion.ejemplo === 'string' && leccion.ejemplo.indexOf('\n') !== -1
        ? el('pre', { clase: 'panel__codigo' }, [el('code', { texto: leccion.ejemplo })])
        : el('p', { texto: leccion.ejemplo });

    var articulo = el('article', { clase: 'leccion-vista' }, [
      el('a', { clase: 'volver', texto: '← Volver al curso', atributos: { href: '#/' } }),
      el('header', { clase: 'leccion-cabecera' }, cabeceraHijos),
      el('div', { clase: 'grid-2' }, [
        el('section', { clase: 'panel', atributos: { 'aria-labelledby': 'titulo-explicacion' } }, [
          el('p', { clase: 'panel__label', texto: 'Explicación', atributos: { id: 'titulo-explicacion' } }),
          el('p', { texto: leccion.explicacion }),
        ]),
        el('section', { clase: 'panel panel--ejemplo', atributos: { 'aria-labelledby': 'titulo-ejemplo' } }, [
          el('p', { clase: 'panel__label', texto: 'Ejemplo', atributos: { id: 'titulo-ejemplo' } }),
          contenidoEjemplo,
        ]),
      ]),
      ejerciciosContainer,
    ]);

    contenedor.replaceChildren(articulo);
    document.title = leccion.titulo + ' — Maxcode';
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