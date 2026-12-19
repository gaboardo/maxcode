# Maxcode

**Aprende a programar practicando, sin instalar nada.**

Maxcode es una plataforma web, en español, para aprender a programar con lecciones cortas y ejercicios que se corrigen solos. Funciona directamente en el navegador: sin cuentas, sin servidor y sin instalar herramientas. El avance se guarda en tu propio dispositivo y, después de la primera visita, la web también funciona sin conexión.

**[▶ Probar Maxcode](https://gaboardo.github.io/maxcode/)**

> Proyecto final del curso *Introducción a la Programación* · Versión **1.4.1** · Autor: Gabriel David Izquierdo Panduro

---

## ¿Por qué Maxcode?

Empezar a programar suele tener demasiadas barreras: instalar un editor y un intérprete, crear cuentas, y encontrar material en otro idioma. Maxcode busca que alguien pueda abrir una página, elegir un curso y escribir su primera línea de código en segundos.

Está pensado para:

- **Estudiantes de secundaria y bachillerato** que empiezan a programar.
- **Autodidactas de habla hispana** que quieren aprender por su cuenta.
- **Docentes** que necesitan un recurso listo para usar, sin infraestructura tecnológica.

## Qué puedes hacer

- Elegir un curso y seguir **lecciones cortas** con explicación, ejemplo y tres ejercicios cada una.
- Escribir tus respuestas en un **editor tipo IDE** con números de línea, resaltado de Python y atajos de teclado como los de VS Code.
- Recibir **corrección inmediata** y ver tu avance por lección y por curso.
- Ejecutar programas de Python y ver el resultado en una **terminal transparente** que muestra el programa, la entrada simulada y la salida.
- Seguir practicando **sin conexión** una vez cargada la página.

## Cursos incluidos

| Curso | Lecciones | Ejercicios |
|-------|:---------:|:----------:|
| **Lógica de programación** | 8 | 24 |
| **Python básico** | 10 | 30 |
| **Total** | 18 | **54** |

Maxcode está diseñado para crecer: los datos y la interfaz ya admiten varios cursos, y cada uno calcula su avance por separado. Añadir un curso nuevo consiste en agregarlo al archivo `contenido.json`.

## Cómo corrige los ejercicios

Cada ejercicio declara su respuesta correcta y una regla de comparación. La corrección **no ejecuta** lo que escribe el estudiante: normaliza su respuesta y la compara con la correcta.

| Regla | Qué hace | Ejemplo de acierto |
|-------|----------|--------------------|
| `texto` | Recorta espacios, colapsa los espacios repetidos y pasa a minúsculas. Distingue tildes. | `FALSO` ≡ `falso` |
| `expresion` | Quita todos los espacios y pasa a minúsculas. | `puntos = 7` ≡ `Puntos=7` |
| `numero` | Convierte ambas respuestas a número y compara su valor. | `18` ≡ `18.0` |
| `codigo` | Recorta los espacios exteriores e ignora los de alrededor de operadores fuera de comillas. Respeta mayúsculas y el interior de las cadenas. | `print( "Hola" )` ≡ `print("Hola")` |

La ejecución real de código ocurre solo al pulsar **▶ Ejecutar** en el curso de Python, dentro de un intérprete propio y aislado (`js/python.js`), sin `eval`, sin `new Function`, sin librerías externas y sin red.

## Decisiones de diseño

- **Stack mínimo:** HTML, CSS y JavaScript puros. Sin frameworks, librerías, npm ni bundler.
- **Datos solo locales:** el único dato del usuario es su progreso, guardado en `localStorage`. Nada sale del navegador.
- **Lógica separada de la interfaz:** las funciones de corrección, progreso y navegación son puras y se prueban sin DOM.
- **Contenido aparte del código:** cursos, lecciones, ejercicios y mensajes viven en `contenido.json`.
- **Funciona sin conexión:** un service worker con estrategia *cache-first* guarda la aplicación tras la primera visita.
- **Accesible y adaptable:** diseño desde 320 px de ancho, foco visible, controles táctiles amplios y regiones con `aria-live`.
- **Estilo Arcade:** paleta de alto contraste inspirada en el retro-gaming, con fuentes autoalojadas (Press Start 2P, Space Grotesk y JetBrains Mono, licencia OFL).

## Cómo se construyó

Maxcode se desarrolló con **Spec-Driven Development (SDD)**: primero se escribe y aprueba qué se va a hacer, y solo después se programa.

`Constitución → Especificación → Plan → Tareas → Implementación → Validación`

- [`docs/constitution.md`](docs/constitution.md): los principios innegociables del proyecto.
- [`specs/`](specs/): cuatro especificaciones aprobadas, cada una con su plan y sus tareas.
- [`docs/pruebas.md`](docs/pruebas.md): evidencia de pruebas automáticas y funcionales.

El contenido de los cursos y las reglas de corrección se redactaron con ayuda de IA, y cada texto fue revisado y aprobado por el autor.

## Empezar en local

No hay dependencias que instalar ni nada que compilar. Como la página carga `contenido.json` con `fetch`, debe servirse por HTTP (abrir `index.html` con doble clic no funciona).

```bash
git clone https://github.com/gaboardo/maxcode.git
cd maxcode
python -m http.server 8765 --bind 127.0.0.1
```

Abre <http://127.0.0.1:8765/> en tu navegador. Sirve cualquier servidor estático, por ejemplo la extensión Live Server de VS Code.

## Pruebas

Requiere [Node.js](https://nodejs.org/) 20 o superior. Usa el ejecutor de pruebas integrado (`node:test`), sin dependencias.

```bash
node --test
```

Resultado actual: **100 de 100 pruebas en verde**, repartidas en 7 archivos que cubren el contenido, la lógica de corrección y progreso, el almacenamiento, el intérprete de Python, el editor, el service worker y la interfaz.

## Estructura del proyecto

```
.
├── index.html          # Cáscara HTML
├── styles.css          # Estilos Arcade, adaptables y accesibles
├── fuentes.css         # Fuentes autoalojadas
├── sw.js               # Service worker (caché maxcode-1.4.1)
├── contenido.json      # Cursos, lecciones, ejercicios y mensajes
├── js/
│   ├── logica.js       # Corrección, progreso y navegación (funciones puras)
│   ├── almacen.js      # Lectura y escritura defensiva en localStorage
│   ├── python.js       # Intérprete de Python propio y aislado
│   ├── editor.js       # Transformaciones del editor y resaltado de Python
│   └── app.js          # Vistas, eventos y atajos
├── tests/              # Pruebas automáticas (node --test)
├── docs/               # Constitución, decisiones y evidencia de pruebas
└── specs/              # Especificaciones, planes y tareas (SDD)
```

## Publicar en GitHub Pages

El proyecto es un sitio estático que se sirve desde la raíz:

1. Sube el contenido a la rama `main` de un repositorio público.
2. Ve a **Settings → Pages**.
3. En **Build and deployment** elige **Deploy from a branch**, la rama `main` y la carpeta `/ (root)`.
4. En unos minutos el sitio queda en `https://<usuario>.github.io/<repositorio>/`.

Las rutas son relativas, así que funciona en la raíz de un dominio y en un subdirectorio.

> Si modificas archivos cacheados, sube la versión de `CACHE` en `sw.js` (por ejemplo, `maxcode-1.4.2`) para que los navegadores que ya visitaron el sitio descarguen los cambios.

## Qué sigue

Ideas para próximas versiones:

- **Más cursos**, incluidos otros lenguajes como JavaScript.
- **Pistas progresivas** y **modo reto**.
- **Insignias** y **racha de días** practicando.
- **Modo oscuro** y estilos visuales alternativos.
- **Ejercicios multilínea** con sangría.

Quedan fuera por decisión: cuentas de usuario, servidor, base de datos y sincronización entre dispositivos.

## Créditos

Proyecto desarrollado por **Gabriel David Izquierdo Panduro** para el curso *Introducción a la Programación* (2026-20).
