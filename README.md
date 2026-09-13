# Landing page — JOBS TECH

Sitio de **JOBS TECH**, servicio técnico Apple especializado en Mendoza, Argentina.

## Stack

| Pieza | Elección | Por qué |
|---|---|---|
| Framework | **Astro 5** | Cero JavaScript por defecto. Da componentización real sin costo en runtime. |
| Estilos | **CSS con custom properties** | Sin Tailwind: los tokens salen de valores medidos y exactos (ver `docs/design-system.md`), y una utilidad genérica solo agregaría peso. |
| Tipografía | **Schibsted Grotesk** variable, self-hosteada | 67 kB para todo el rango 400–900. Sin llamadas a Google Fonts. |
| Animación | **CSS + IntersectionObserver** | Sin GSAP ni Framer Motion: nada de lo que hace la página las necesita. |
| Efecto del hero | **WebGPU** con degradación en 3 niveles | Ver `docs/investigacion/1.3-animaciones-webgpu.md`. |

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
  components/     Una sección de la landing por componente
    Icono.astro     Sistema de iconografía (SVG autorado, trazo 1.5)
    iconos.ts       Trazos de los iconos
    CampoPlaca.astro  Capa visual del hero: SVG estático + canvas WebGPU
  data/
    negocio.ts      Fuente única de verdad. Solo datos verificados.
  layouts/
    Base.astro      Shell HTML: SEO, Open Graph, JSON-LD de LocalBusiness
  pages/
    index.astro     Ensamblado de las 9 secciones
  scripts/
    reveal.ts       Revelado por scroll, con red de seguridad
    webgpu-board.ts Shader WGSL del campo de placa
    board-svg.ts    Generador determinístico del campo estático
  styles/
    tokens.css      Tokens del sistema de diseño
    base.css        Reset, fuentes, superficies del navegador
public/fonts/       Schibsted Grotesk (woff2, 2 subsets)
docs/               Investigación, sistema de diseño, decisiones, iteraciones
```

## Peso del build

| Recurso | Tamaño |
|---|---|
| `index.html` | 52 kB |
| CSS | 20 kB |
| JS principal | 4 kB (1,2 kB gzip) |
| JS de WebGPU | 8 kB (2,58 kB gzip) — **carga diferida, solo si hay soporte** |
| Fuentes | 68 kB (2 subsets) |
| **Total** | **168 kB** |

## Decisiones que conviene conocer antes de tocar el código

- **El acento es cobre, no azul.** Remite a las trazas y la soldadura de placas, que es
  el diferenciador real del negocio. Clonar el azul de Apple habría hecho de esto una
  imitación. Hay **dos tokens** de acento, uno por superficie: no cruzarlos, cada uno
  falla el contraste AA sobre la superficie contraria.
- **No hay una sola fotografía.** El campo de placa del hero se genera por código
  (WebGPU y, como respaldo, un SVG determinístico). Faltan los assets del cliente.
- **El contenido no se inventa.** Todo dato del negocio sale de `src/data/negocio.ts` y
  está verificado en `docs/investigacion/1.5-contenido-cliente.md`. No agregar campos
  sin respaldo.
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
