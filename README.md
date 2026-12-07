# Landing page — JOBS TECH

Sitio de **JOBS TECH**, servicio técnico Apple especializado en Mendoza, Argentina.

## Stack

| Pieza | Elección | Por qué |
|---|---|---|
| Framework | **Astro 5** | Cero JavaScript por defecto. Da componentización real sin costo en runtime. |
| Estilos | **CSS con custom properties** | Sin Tailwind: los tokens salen de valores medidos y exactos (ver `docs/design-system.md`), y una utilidad genérica solo agregaría peso. |
| Tipografía | **Schibsted Grotesk** variable, self-hosteada | 67 kB para todo el rango 400–900. Sin llamadas a Google Fonts. |
| Animación | **CSS + IntersectionObserver** | Sin GSAP ni Framer Motion: nada de lo que hace la página las necesita. |
| Efecto del hero | **Anillo del logo que gira con el scroll** | Capa propia recortada sobre la "o"; JS mínimo, sin canvas. Ver `docs/decisiones.md` D-014 y D-015. |

**Dependencias de producción: una** (`astro`). El brief pedía evitar librerías
innecesarias y se tomó literal.

## Cómo levantarlo

```bash
npm install
npm run dev
```

Queda en `http://localhost:4321`.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción en `dist/` |
| `npm run preview` | Sirve el build |
| `npm run check` | Chequeo de tipos |
| `npm run servir` | Sirve `dist/` sin validación de host (para túneles) |
| `npm run deploy` | Build y publicación en Cloudflare |

## Publicación

En línea: **https://jobstech.jobstech-landing.workers.dev**

```bash
npm run deploy
```

Se despliega como **sitio estático puro**: `wrangler.jsonc` no declara `main`, así que
no hay código de servidor, solo assets servidos desde el borde.

> Si alguna vez se corre `wrangler pages project create`, tener cuidado: ejecuta
> `astro add cloudflare` por su cuenta, agrega el adaptador y convierte el build en un
> Worker con SSR. Este proyecto no lo necesita.

Para apuntar a otro dominio (el canonical y las etiquetas de Open Graph lo usan):

```bash
SITE_URL=https://jobstech.com.ar npm run deploy
```

## Estructura

```
src/
  components/       Una sección de la landing por componente
    Nav.astro         Barra superior sticky
    Intro.astro       Hero: logo animado, titular, CTA y prueba social
    LogoAnimado.astro Logo en capas con el anillo de la "o" aparte
    ServicioTecnico.astro  Servicios, con énfasis en Mac y foto de placa
    Productos.astro   Catálogo en dos bodegones (equipos y accesorios)
    Opiniones.astro   Sello de Google + reseñas reales
    SelloGoogle.astro Sello de reputación; solo anima el renglón de estrellas
    Estrellas.astro   Calificación animada
    Ubicacion.astro   Mapa embebido, dirección y horarios
    Footer.astro
    Icono.astro       Sistema de iconografía (SVG autorado, trazo 1.5)
    iconos.ts         Trazos de los iconos
  data/
    negocio.ts        Fuente única de verdad. Solo datos verificados.
    sello-estrellas.json  Posiciones de las estrellas del sello (generado)
  layouts/
    Base.astro        Shell HTML: SEO, Open Graph, JSON-LD de LocalBusiness
  pages/
    index.astro       Ensamblado de las 5 secciones + nav y footer
  scripts/
    reveal.ts         Revelado recurrente por scroll, con red de seguridad
    anillo.ts         Giro del anillo atado al scroll
  styles/
    tokens.css        Tokens del sistema de diseño
    base.css          Reset, fuentes, superficies del navegador
public/
  fonts/            Schibsted Grotesk (woff2, 2 subsets)
  img/              Logo en capas, anillo, placa, bodegones, sello y og.jpg (WebP)
scripts/            Preparación de assets (Node): recortar-fondo, preparar-sello,
                    extraer-anillo, preparar-logos; captura.mjs y servir.mjs
assets/originales/  Originales del cliente; no se publican (D-010)
docs/               Investigación, sistema de diseño, decisiones, iteraciones
```

## Peso del build

| Recurso | Tamaño |
|---|---|
| `index.html` (con JS inline, ~2,5 kB) | 24 kB |
| CSS | 21 kB |
| Fuentes | 76 kB (2 subsets) |
| Imágenes | 375 kB (la foto de placa es 156 kB) |
| **Total** | **~470 kB** |

## Decisiones que conviene conocer antes de tocar el código

- **La paleta sale del logo.** Negro puro dominante, lettering plateado frío y el
  anillo espectral de la "o". El acento operativo es el **ámbar `#fed86f`** del anillo
  y es el único: no agregar un segundo color de acento (ver `docs/design-system.md`).
- **Superficie única.** Toda la página es negra, sin alternar secciones claras y oscuras
  (D-007).
- **El contenido no se inventa.** Todo dato del negocio sale de `src/data/negocio.ts` y
  está verificado en `docs/investigacion/1.5-contenido-cliente.md`. No agregar campos
  sin respaldo.
- **Los originales no se publican.** Viven en `assets/originales/` y los scripts de
  `scripts/` generan los WebP de `public/img/`. Para cambiar una imagen, regenerarla
  con su script, no editar el WebP a mano.
- **El revelado por scroll es a prueba de fallos:** el estado atenuado solo se aplica si
  el JS lo habilita, y hay un temporizador que lo desarma si algo no funciona.

## Documentación

| Documento | Contenido |
|---|---|
| [`docs/brief.md`](docs/brief.md) | Especificación original del cliente |
| [`docs/investigacion/`](docs/investigacion/) | Los 5 bloques de investigación previos al código |
| [`docs/design-system.md`](docs/design-system.md) | Paleta, tipografía, espaciado, movimiento, guardrails |
| [`docs/decisiones.md`](docs/decisiones.md) | Decisiones de arquitectura y diseño, con su porqué |
| [`docs/iteraciones.md`](docs/iteraciones.md) | Ciclo de autoevaluación y correcciones |
| [`docs/ESTADO.md`](docs/ESTADO.md) | Estado del proyecto y pendientes |
