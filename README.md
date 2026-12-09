# Nuestro álbum de recuerdos

Página web hecha para Melany: bienvenida para elegir canción, reproductor flotante, línea del tiempo, galería, carta y contador de días juntos.

**Link:** https://andreleyends.github.io/melany/

## Estructura

```
melany/
├── index.html                 Estructura de la página (portada, secciones, carta, mensaje)
├── manifest.webmanifest       Nombre e íconos para instalarla como app
├── sw.js                      Service worker: app instalable que siempre busca la versión nueva
├── assets/
│   ├── favicon.svg            Ícono de la pestaña
│   ├── share.jpg              Imagen que sale al compartir el link (1200×630)
│   ├── icons/                 Íconos de la app (180, 192 y 512 px)
│   ├── img/                   Fotos optimizadas (NN.jpg)
│   └── music/                 Canciones (MP3, 128 kbps)
├── css/
│   ├── variables.css          Colores, fuentes y sombras
│   ├── base.css               Reset y estilos generales
│   ├── components.css         Polaroid y botón
│   └── sections/              Un archivo por sección
│       ├── hero.css           Portada
│       ├── intro.css          Frase que se enciende al bajar
│       ├── timeline.css       Línea del tiempo
│       ├── gallery.css        Galería y visor de fotos
│       ├── letter.css         Sobre y carta
│       ├── counter.css        Contador
│       ├── welcome.css        Pantalla de bienvenida (elegir canción)
│       ├── player.css         Reproductor flotante tipo isla
│       ├── lock.css           Bloqueo con cuenta regresiva
│       ├── mapa.css           Mapa de nuestros lugares
│       └── cartitas.css       Cartitas "Ábrela cuando…"
└── js/
    ├── main.js                Punto de entrada: arma la página
    ├── config.js              Fecha de inicio y ruta de las fotos
    ├── data/
    │   ├── recuerdos.js       Momentos de la línea del tiempo y fotos de la galería
    │   ├── cartitas.js        Textos de las cartitas "Ábrela cuando…"
    │   └── canciones.js       Lista de canciones del reproductor
    └── modules/
        ├── motion.js          GSAP, scroll suave (Lenis) y bloqueo de scroll
        ├── animations.js      Animaciones de scroll de cada sección
        ├── dither.js          Efecto de puntitos de la foto que se revela
        ├── welcome.js         Bienvenida: elegir canción para entrar
        ├── player.js          Reproductor flotante (isla)
        ├── timeline.js        Dibuja la línea del tiempo
        ├── gallery.js         Dibuja la galería
        ├── lightbox.js        Visor de fotos (teclado y swipe)
        ├── letter.js          Abre el sobre
        ├── counter.js         Contador en vivo y próximo aniversario
        ├── aniversario.js     Cálculo de los días que faltan para cada día 20
        ├── mapa.js            Mapa de lugares (camino que se dibuja)
        ├── cartitas.js        Sobres que se abren
        └── lock.js            Bloqueo hasta el aniversario (?andre para saltarlo)
```

## Cómo editar

| Quiero cambiar…                     | Archivo                        |
|-------------------------------------|--------------------------------|
| Un recuerdo o agregar uno nuevo     | `js/data/recuerdos.js`         |
| Las fotos de la galería             | `js/data/recuerdos.js` (`GALLERY`) |
| Las fotos de Molly                  | `js/data/recuerdos.js` (`MOLLY`) |
| Los lugares del mapa                | `js/data/recuerdos.js` (`place` en cada momento) |
| Las cartitas "Ábrela cuando…"       | `js/data/cartitas.js`          |
| La carta                            | `index.html`                   |
| Las canciones                       | `js/data/canciones.js` + MP3 en `assets/music/` |
| La fecha del contador               | `js/config.js`                 |
| Los colores                         | `css/variables.css`            |
| La frase de la entrada              | `index.html` (`#intro-text`)   |
| La velocidad de las animaciones     | `js/modules/animations.js`     |

Para agregar una foto: guárdala en `assets/img/` con un número (por ejemplo `60.jpg`) y agrega `"60"` en `recuerdos.js`.

## Compartir e instalar como app

- **Al compartir el link** (WhatsApp, Instagram…) sale la imagen `assets/share.jpg` con el título. WhatsApp guarda la vista previa un tiempo, así que si cambias la imagen puede tardar en verse la nueva.
- **Instalar en el celular:**
  - Android (Chrome): menú ⋮ → *Agregar a la pantalla principal* / *Instalar app*.
  - iPhone (Safari): botón Compartir → *Agregar a inicio*.
- **Se actualiza sola:** `sw.js` siempre pide primero la versión más nueva a internet y solo usa la copia guardada si no hay señal. Las fotos y cambios que subas aparecen la próxima vez que se abra, sin reinstalar.

## Animaciones

Usa [GSAP](https://gsap.com) (ScrollTrigger y SplitText) y [Lenis](https://lenis.darkroom.engineering) desde un CDN. Si no cargan, o si el celular tiene activado "reducir movimiento", la página se ve completa pero sin animaciones.

## Probar en local

La página usa módulos de JavaScript, así que no funciona abriendo `index.html` con doble clic. Usa un servidor local:

```bash
# Opción 1: Python
python -m http.server 8000
# luego abre http://localhost:8000

# Opción 2: VS Code → extensión "Live Server" → clic derecho en index.html → Open with Live Server
```

## Publicación

GitHub Pages publica automáticamente la rama `main` en cada `git push`.
