(function () {
  'use strict';

  var Logica = window.MaxcodeLogica;
  var Almacen = window.MaxcodeAlmacen;

  var TITULO_INICIO = 'Maxcode — Aprende lógica de programación';
  var contenedor = null;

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

  /* ---------- Vista de inicio ---------- */

  function crearTarjetaCurso(curso) {
    var resueltos = estado.progreso.resueltos;
    var avance = Logica.calcularProgresoCurso(curso, resueltos);
    var idTitulo = 'titulo-curso-' + curso.id;

    var relleno = el('div', { clase: 'progreso__relleno' });
    relleno.style.width = avance.porcentaje + '%';

    var barra = el(
      'div',
      {
        clase: 'progreso',
        atributos: {
          role: 'progressbar',
          'aria-valuemin': 0,
          'aria-valuemax': 100,
          'aria-valuenow': avance.porcentaje,
          'aria-label': 'Avance del curso ' + curso.nombre,
        },
      },
      [relleno]
    );

    var lista = el('ol', {
      clase: 'lecciones',
      atributos: { 'aria-label': 'Lecciones de ' + curso.nombre },
    });

    curso.lecciones.forEach(function (leccion, indice) {
      var completada = Logica.calcularLeccionCompletada(curso.id, leccion, resueltos);
      var estadoTexto = completada ? 'Completada ✓' : 'Pendiente';

      var enlace = el(
        'a',
        {
          clase: 'leccion' + (completada ? ' leccion--completada' : ''),
          atributos: { href: '#/leccion/' + encodeURIComponent(leccion.id) },
        },
        [
          el('span', {
            clase: 'leccion__numero',
            texto: numeroLeccion(indice),
            atributos: { 'aria-hidden': 'true' },
          }),
          el('span', { clase: 'leccion__titulo', texto: leccion.titulo }),
          el('span', {
            clase:
              'leccion__estado' +
              (completada ? ' leccion__estado--completada' : ' leccion__estado--pendiente'),
            texto: estadoTexto,
          }),
          el('span', {
            clase: 'leccion__flecha',
            texto: '→',
            atributos: { 'aria-hidden': 'true' },
          }),
        ]
      );

      lista.appendChild(el('li', { clase: 'lecciones__item' }, [enlace]));
    });

    return el('article', { clase: 'curso', atributos: { 'aria-labelledby': idTitulo } }, [
      el('p', { clase: 'curso__etiqueta', texto: 'Curso' }),
      el('h2', { clase: 'curso__nombre', texto: curso.nombre, atributos: { id: idTitulo } }),
      barra,
      el('p', {
        clase: 'curso__avance',
        texto:
          avance.porcentaje +
          ' % · ' +
          avance.completadas +
          ' de ' +
          avance.totalLecciones +
          ' lecciones completadas',
      }),
      lista,
    ]);
  }

  function renderizarInicio() {
    var seccion = el('section', {
      clase: 'inicio',
      atributos: { 'aria-labelledby': 'titulo-inicio' },
    });

    seccion.appendChild(
      el('div', { clase: 'portada' }, [
        el('p', { clase: 'portada__antetitulo', texto: 'Curso para principiantes' }),
        el('h1', {
          clase: 'portada__titulo',
          texto: 'Aprende lógica de programación en lecciones cortas',
          atributos: { id: 'titulo-inicio' },
        }),
        el('p', {
          clase: 'portada__texto',
          texto:
            'Explicaciones breves, ejemplos y ejercicios que se corrigen solos. Tu avance se guarda en este navegador.',
        }),
      ])
    );

    estado.contenido.cursos.forEach(function (curso) {
      seccion.appendChild(crearTarjetaCurso(curso));
    });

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

    retro.replaceChildren(el('p', { clase: 'mensaje mensaje--acierto', texto: mensajeAcierto }));
  }

  function comprobarRespuesta(formulario, retro, cabecera, campo, boton, curso, leccion, ejercicio, mensajes) {
    var veredicto = Logica.evaluarRespuesta(campo.value, ejercicio);
    formulario.classList.remove('ejercicio--error', 'ejercicio--aviso');

    if (veredicto === 'vacio') {
      formulario.classList.add('ejercicio--aviso');
      campo.setAttribute('aria-invalid', 'true');
      retro.replaceChildren(el('p', { clase: 'mensaje mensaje--aviso', texto: mensajes.vacio }));
      campo.focus();
      return;
    }

    if (veredicto === 'incorrecto') {
      formulario.classList.add('ejercicio--error');
      campo.setAttribute('aria-invalid', 'true');
      retro.replaceChildren(
        el('p', { clase: 'mensaje mensaje--error', texto: mensajes.error }),
        el('p', { clase: 'mensaje mensaje--pista', texto: mensajes.prefijoPista + ejercicio.pista })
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
    if (!estadoLeccion) {
      return;
    }
    var completada = Logica.calcularLeccionCompletada(curso.id, leccion, estado.progreso.resueltos);
    estadoLeccion.textContent = completada ? 'Lección completada ✓' : '';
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
    var sufijo = idSeguro(ejercicio.id);
    var idCampo = 'respuesta-' + sufijo;
    var idRetro = 'retro-' + sufijo;

    var campo = el('input', {
      clase: 'ejercicio__campo',
      atributos: {
        id: idCampo,
        name: 'respuesta',
        type: 'text',
        autocomplete: 'off',
        autocapitalize: 'off',
        autocorrect: 'off',
        spellcheck: 'false',
        'aria-describedby': idRetro,
      },
    });

    var boton = el('button', {
      clase: 'boton',
      texto: 'Comprobar',
      atributos: { type: 'submit' },
    });

    var etiqueta = el('label', {
      clase: 'ejercicio__label',
      texto: 'Tu respuesta al ejercicio ' + (indice + 1),
      atributos: { for: idCampo },
    });

    var retro = el('div', {
      clase: 'ejercicio__retro',
      atributos: { id: idRetro, role: 'status', 'aria-live': 'polite' },
    });

    var cabecera = el('div', { clase: 'ejercicio__cabecera' }, [
      el('span', { clase: 'ejercicio__numero', texto: 'Ejercicio ' + (indice + 1) }),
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
        etiqueta,
        el('div', { clase: 'ejercicio__controles' }, [campo, boton]),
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

    return el('li', { clase: 'ejercicios__item' }, [formulario]);
  }

  function renderizarLeccion(curso, leccion) {
    var mensajes = estado.contenido.mensajes;
    var numero = curso.lecciones.indexOf(leccion) + 1;
    var total = curso.lecciones.length;
    var completada = Logica.calcularLeccionCompletada(curso.id, leccion, estado.progreso.resueltos);

    var lista = el('ol', { clase: 'ejercicios__lista' });
    leccion.ejercicios.forEach(function (ejercicio, indice) {
      lista.appendChild(crearEjercicio(curso, leccion, ejercicio, indice, mensajes));
    });

    var articulo = el('article', { clase: 'leccion-vista' }, [
      el('a', { clase: 'volver', texto: '← Volver al inicio', atributos: { href: '#/' } }),
      el('header', { clase: 'leccion-cabecera' }, [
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
      ]),
      el('section', { clase: 'bloque', atributos: { 'aria-labelledby': 'titulo-explicacion' } }, [
        el('h2', {
          clase: 'bloque__titulo',
          texto: 'Explicación',
          atributos: { id: 'titulo-explicacion' },
        }),
        el('p', { clase: 'bloque__texto', texto: leccion.explicacion }),
      ]),
      el('section', { clase: 'bloque ejemplo', atributos: { 'aria-labelledby': 'titulo-ejemplo' } }, [
        el('h2', {
          clase: 'bloque__titulo',
          texto: 'Ejemplo',
          atributos: { id: 'titulo-ejemplo' },
        }),
        el('p', { clase: 'ejemplo__texto', texto: leccion.ejemplo }),
      ]),
      el('section', { clase: 'ejercicios', atributos: { 'aria-labelledby': 'titulo-ejercicios' } }, [
        el('h2', {
          clase: 'bloque__titulo',
          texto: 'Ejercicios',
          atributos: { id: 'titulo-ejercicios' },
        }),
        lista,
      ]),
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
        return;
      }
    }

    renderizarInicio();
  }

  function mostrarCargando() {
    document.title = TITULO_INICIO;
    contenedor.replaceChildren(
      el('p', { clase: 'estado', texto: 'Cargando contenido…', atributos: { role: 'status' } })
    );
  }

  function mostrarErrorCarga() {
    var boton = el('button', { clase: 'boton', texto: 'Reintentar', atributos: { type: 'button' } });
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
    estado.progreso = Almacen.leerProgreso();

    var enlaceSaltar = document.querySelector('.saltar');
    if (enlaceSaltar) {
      enlaceSaltar.addEventListener('click', function (evento) {
        evento.preventDefault();
        contenedor.focus();
      });
    }

    window.addEventListener('hashchange', function () {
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
