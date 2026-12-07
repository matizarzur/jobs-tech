# Decisiones de diseño y arquitectura

Registro de decisiones relevantes y su justificación. Orden cronológico.

---

## D-001 — Vía de instalación de Impeccable: marketplace propio, no el oficial
**Fecha:** 2026-09-13 · **Estado:** aplicada

**Contexto.** El brief pide verificar e instalar Impeccable. En el cache del
marketplace oficial (`claude-plugins-official`) había una copia del 25-ago con
**solo `SKILL.md`**, sin `reference/` ni `scripts/`: no utilizable. Al refrescar el
catálogo, Impeccable **ya no aparece** entre los 538 plugins oficiales.

**Decisión.** Instalar desde el marketplace propio del autor,
`pbakaus/impeccable` → plugin `impeccable@impeccable` v4.3.1.

**Por qué.** Es la vía documentada en impeccable.style y la única que entrega el
paquete completo (35 playbooks en `reference/` + binario del detector de slop en
`scripts/`). Sin `reference/craft-floor.md` y `reference/new-work.md` la skill no
aporta nada: son los archivos que cargan el piso de calidad y las prohibiciones.

**Alternativa descartada.** Depender del marketplace oficial: ya no la distribuye.

---

## D-002 — Poda de las skills instaladas por Taste Skill
**Fecha:** 2026-09-13 · **Estado:** aplicada

**Contexto.** `npx skills add https://github.com/Leonxlnx/taste-skill` instaló
**13 skills** a nivel proyecto, no solo la relevante. Todas se auto-cargan al
iniciar sesión.

**Decisión.** Conservar 4 y eliminar 9, con el lockfile podado en consecuencia.

| Conservada | Razón |
|---|---|
| `design-taste-frontend` | Núcleo anti-slop para landings. Aporta los diales `DESIGN_VARIANCE` / `MOTION_INTENSITY` / `VISUAL_DENSITY`, la disciplina anti-default y el paso obligatorio de *Design Read*. |
| `high-end-visual-design` | Criterio de acabado premium, alineado con el objetivo de estética Apple. |
| `minimalist-ui` | Coincide con la dirección estética pedida (sobria, espacio en blanco). |
| `full-output-enforcement` | Evita entregas truncadas o a medias. |

| Eliminada | Razón del descarte |
|---|---|
| `industrial-brutalist-ui` | Contradice directamente la dirección estética: brutalismo vs. minimalismo Apple. |
| `imagegen-frontend-web`, `imagegen-frontend-mobile` | Generación de imágenes por IA. La landing usa fotografía real de local/equipo (ver restricción: no inventar contenido de la empresa). |
| `image-to-code` | No hay mockups de origen que convertir. |
| `design-taste-frontend-v1`, `gpt-taste`, `stitch-design-taste` | Variantes duplicadas de la misma skill; criterios superpuestos y potencialmente divergentes. |
| `redesign-existing-projects` | No es un rediseño: no hay sitio previo. |
| `brandkit` | Se solapa con `ui-ux-pro-max:brand`, ya instalada y activa. |

**Por qué.** Dos motivos. (1) **Coherencia de criterio:** cargar a la vez
`industrial-brutalist-ui` y `minimalist-ui` mete instrucciones estéticas
contradictorias en el mismo contexto y degrada la decisión de diseño.
(2) **Costo de contexto:** 13 skills auto-cargadas consumen presupuesto que se
necesita para la investigación y la implementación.

**Reversible.** `npx -y skills add https://github.com/Leonxlnx/taste-skill`
reinstala el set completo.

---

## D-003 — Reinicio de sesión antes de escribir código
**Fecha:** 2026-09-13 · **Estado:** aplicada

**Contexto.** Claude Code enumera plugins y skills al iniciar sesión. Impeccable y
Taste Skill quedaron instaladas y habilitadas, pero no cargadas en la sesión en que
se instalaron (verificado con `ListSkills`).

**Decisión.** Reiniciar la sesión antes de empezar la fase de investigación e
implementación, con toda la fase 0 ya commiteada en `/docs`.

**Por qué.** Sin la carga real no se puede invocar Impeccable por la herramienta
`Skill` y, sobre todo, **su hook detector de slop no se dispara** al editar archivos
de UI — que es el método de control del pilar *Alineación de estilo* de la matriz
6.2 del brief. Trabajar sin ese control y descubrirlo con la landing a medias sería
mucho más caro que reiniciar con cero código escrito. Se documentó todo en
`docs/00-setup-skills.md` y `docs/brief.md` para que el reinicio no pierda contexto.

---

## D-004 — Stack: Astro con CSS propio, sin Tailwind ni shadcn
**Fecha:** 2026-09-13 · **Estado:** aplicada

**Contexto.** 21st.dev, la biblioteca que el brief indica como base de componentes,
asume React + Tailwind + shadcn/ui.

**Decisión.** Astro 5 con CSS de custom properties. Una sola dependencia de producción.
Los componentes de 21st.dev se reimplementan adaptados en vez de instalarse.

**Por qué.** Tres razones. (1) La investigación 1.1 dejó **valores exactos medidos**
(734px, 1068px, −0.015em, 250ms, easeOutCubic); expresarlos como tokens CSS es más
preciso que traducirlos a una escala de utilidades ajena. (2) El brief §4 pide evitar
librerías innecesarias, y para nueve secciones estáticas React no aporta nada: Astro
entrega cero JS por defecto y aun así permite componentizar. (3) La restricción §7
prohíbe copiar literal los componentes, así que la compatibilidad de stack con
21st.dev no tenía valor real.

**Costo aceptado.** No se puede pegar código de 21st.dev. Es justamente lo que el brief
pide evitar.

---

## D-005 — Sin animación en la calificación
**Fecha:** 2026-09-13 · **Estado:** aplicada (revierte una decisión previa)

**Contexto.** `investigacion/1.3` había reservado a la cifra de reputación "el único
número animado de la página", por ser el activo de confianza más fuerte.

**Hallazgo.** Una captura de la página completa agarró el contador en **"4,6"** camino
a 5,0. No es un problema de timing: animar una calificación real implica, por diseño,
mostrar durante casi un segundo un puntaje que no es el de la empresa.

**Decisión.** Se eliminó la animación. El puntaje se muestra estático.

**Por qué.** El segundo atributo más mencionado por los clientes en Google es la
**honestidad** (20 menciones). Una landing que muestra "4,6" para un negocio con 5,0
contradice, en un detalle, el activo que el resto de la página construye. Además
elimina JavaScript y una clase entera de fallos.

**Nota:** `investigacion/1.3` quedó anotado con la reversión para que la investigación
no contradiga al código.

---

## D-006 — Paleta derivada del logo, con negro puro
**Fecha:** 2026-09-13 · **Estado:** aplicada (reemplaza a D-001 en lo cromático)

**Contexto.** El cliente señaló que la paleta anterior estaba "totalmente errónea": el
`#1d1d1f` de Apple se leía gris, no negro, y el acento cobre no tenía respaldo en la
identidad real de la marca.

**Decisión.** Muestrear el logotipo con `sharp` y construir la paleta desde ahí:
`#000000` de fondo, plateados `#f5f7fa` → `#8190a5` del lettering, y el anillo
espectral de la "o" como firma. Acento operativo `#fed86f`.

**Por qué.** El cobre era una deducción mía a partir del oficio (soldadura de placas);
el espectro es la identidad que la marca ya tiene. Entre inventar un acento coherente
y usar el que el cliente ya eligió, gana el segundo. Además el logo está construido
sobre negro puro: cualquier otro fondo lo recuadra visiblemente.

---

## D-007 — Página de superficie única, sin alternancia de temas
**Fecha:** 2026-09-13 · **Estado:** aplicada

**Contexto.** La versión anterior alternaba secciones claras y oscuras, siguiendo el
ritmo de las páginas de producto de Apple. El cliente pidió explícitamente que la
página fuera armoniosa y no cambiara de color en cada sección.

**Decisión.** Toda la página sobre `#000000`. El ritmo lo dan el espaciado, la
tipografía y la elevación mínima de las tarjetas (`#0e0e10`).

**Por qué.** La alternancia de Apple funciona cuando cada bloque es una escena de
producto fotografiada. Sin ese material, alternar claro y oscuro solo produce cortes
arbitrarios. Un continuo negro además hace que las fotos con fondo recortado floten,
que es el efecto premium buscado.

---

## D-008 — Recorte de fondo por inundación para las fotos de producto
**Fecha:** 2026-09-13 · **Estado:** aplicada

**Contexto.** Siete de las ocho fotos de producto vinieron sobre fondo blanco de
estudio y una sobre negro opaco. Sobre una página negra, el blanco cantaba.

**Decisión.** `scripts/recortar-fondo.mjs`: relleno por inundación desde los bordes,
des-premultiplicado del borde y recorte del aire sobrante.

**Por qué inundación y no umbral de luminancia.** Los productos Apple son plateados y
blancos: un umbral global volvía transparente el cuerpo de un MacBook. El relleno
parte del perímetro y solo alcanza el fondo conectado, así que los blancos interiores
quedan intactos. El des-premultiplicado evita el halo blanco que deja el antialias al
componer sobre negro.

**Casos especiales documentados en el script:** los AirPods (cuerpo blanco puro que
toca el fondo) usan tolerancia 4 más filtro de mediana contra el ruido JPEG; el Apple
Watch se recorta contra negro en vez de blanco.

---

## D-009 — Animación del logotipo diseñada, no replicada
**Fecha:** 2026-09-13 · **Estado:** aplicada

**Contexto.** El cliente pidió incluir una animación del logo "basada en el mockup del
video" (`animation_idea.mp4`).

**Hallazgo.** El video **no tiene movimiento**. Se muestrearon 24 fotogramas a lo largo
de sus 10 s y se calculó la diferencia absoluta acumulada entre consecutivos: da
**exactamente 0**. Es una imagen fija renderizada como video. No había animación que
replicar.

**Decisión.** Diseñar la animación tomando del mockup su registro —oscuro, calmo, sin
estridencia— y construirla sobre el **asset real**, en tres capas:

1. **Entrada** (una vez): opacidad, escala 0,955 → 1 y desenfoque que se resuelve.
2. **Refracción del anillo** (24 s, en bucle): rotación de tono sobre un recorte de
   300×300 centrado en la "o". Como el resto del logotipo es plateado casi sin
   saturación, `hue-rotate` solo afecta visiblemente al anillo.
3. **Destello especular** (12 s): una banda de luz recortada con la silueta del propio
   logo, como luz sobre vidrio.

**Por qué no se redibujó el logo.** Vectorizarlo habría implicado reinterpretar la
marca. Animar el PNG real conserva el lettering exacto que diseñó el cliente.

**Detalle técnico que costó dos iteraciones.** El recorte del anillo trae su propio
halo; superpuesto al halo del logo base producía un recuadro claro visible alrededor de
la "o". Se resolvió con una máscara radial anular (radios 60 % y 90 % del medio lado,
derivados de la medición: anillo entre 89 y 138 px).

**Ubicación del anillo, medida y no estimada:** se buscaron los píxeles con saturación
> 0,60 y se tomó la mediana → centro en 35,38 % / 44,13 % del logo recortado.

---

## D-010 — Assets: originales fuera de `public/`, publicados en WebP
**Fecha:** 2026-09-13 · **Estado:** aplicada

**Contexto.** El build pesaba **12 MB**. Astro copia todo `public/` a `dist/`, así que
se estaban publicando los originales sin usar —incluido el video de referencia de
2,8 MB— más PNG sin optimizar.

**Decisión.**
- Los originales pasan a `assets/originales/` (fuera de `public/`, versionados para
  poder reproducir el pipeline).
- `public/` contiene solo lo que se publica, en **WebP**.

**Resultado: 12 MB → 632 KB**, un 95 % menos.

| Asset | Antes | Después |
|---|---|---|
| `placa` | 2016 KB PNG | **152 KB** WebP |
| `logo-jobstech` | 1362 KB PNG | **157 KB** WebP |
| `logo-anillo` | 242 KB PNG | **28 KB** WebP |
| 8 productos | 1385 KB PNG | **145 KB** WebP |
| video sin usar | 2801 KB | **no se publica** |

El WebP conserva el alfa de los recortes y funciona también como `mask-image`, que era
el único uso que podía romperse; se verificó renderizado.

---

## D-011 — Publicación para revisión del cliente
**Fecha:** 2026-09-13 · **Estado:** parcial, requiere una acción del usuario

**Contexto.** Hacía falta un enlace para que el cliente final revise la landing.

**Problema encontrado.** `astro preview` responde **403** a través de un túnel: Vite
valida el encabezado `Host` y rechaza cualquier dominio que no conozca. Agregar
`vite.preview.allowedHosts` no alcanzó.

**Decisión.** Servir el build con `scripts/servir.mjs`, un servidor estático mínimo
sin validación de host. El sitio es estático: no necesita Vite para mostrarse.

**Limitación de ngrok gratuito.** Intercala una página de advertencia que menciona
contraseñas y tarjetas de crédito antes de mostrar el sitio. Se verificó que solo se
evita con la cabecera `ngrok-skip-browser-warning`, que el navegador del cliente no
envía, o con cuenta paga. Para una demostración a un cliente, esa primera impresión es
mala.

**Camino elegido: deploy permanente.** El sitio son 672 KB de archivos estáticos.
Queda preparado `npm run deploy` (Cloudflare Pages vía wrangler).
**Pendiente del usuario:** `npx wrangler login` — es una autorización de cuenta y no
corresponde que la haga el agente.

**Hallazgo asociado.** Faltaba `public/img/og.jpg`: el layout la referenciaba pero no
existía, así que el enlace compartido por WhatsApp no mostraba vista previa. Se generó
con la misma composición del hero (logotipo centrado sobre negro, 1200×630, 39 KB).

**Nota de configuración.** `astro.config.mjs` ahora toma la URL del sitio de
`SITE_URL`, para que el canonical y las URLs de Open Graph apunten al dominio real del
despliegue sin tocar código.

---

## D-012 — Revelado recurrente, y por desplazamiento en vez de opacidad
**Fecha:** 2026-09-13 · **Estado:** aplicada

**Pedido.** Que la animación de entrada del texto funcione en cualquier momento de la
visita, no solo en la primera bajada.

**Diagnóstico.** El revelado era de una sola vez: `io.unobserve()` al revelar. Después
de la primera pasada, nada volvía a animarse.

**Decisión 1 — dos observadores, no uno.**
- *Entrada*: `rootMargin` negativo abajo, para revelar cuando el elemento entró de
  verdad y no apenas asoma.
- *Salida*: `rootMargin` en cero, para reiniciar solo cuando quedó completamente fuera
  de pantalla.

Con un único observador de margen negativo, el ratio se calcula contra la caja
recortada: un elemento dentro de esa franja inferior daba ratio 0 —"fuera"— estando
todavía a la vista, y se reiniciaba delante del visitante. **Medido: 17 reinicios
visibles en un recorrido completo. Con dos observadores, 0.** Que el reinicio sea
invisible no es un detalle: texto que se apaga a la vista se lee como un error.

**Decisión 2 — se anima el desplazamiento, no la opacidad.**

Al hacer recurrente el revelado, el detector marcó `content-hidden-at-rest`: el **90 %
del texto** quedaba en opacidad 0 mientras no se lo recorriera. Para quien mira da
igual; es texto oculto para un rastreador, y este negocio llega a sus clientes por
búsqueda.

Se verificó que **esto no era una regresión**: se midió la versión anterior y la nueva
sin scroll, y ambas dan 90 % oculto y 4/32 revelados. La condición existía desde antes;
hacer recurrente el efecto solo la volvió visible para el detector.

Un piso de opacidad tampoco servía. Por cálculo: `--texto-bajo` (#6b7787) ya está al
límite de AA con 4,61:1 sobre negro, así que **necesitaría opacidad 0,99** para seguir
cumpliendo. Cualquier fundido perceptible lo vuelve ilegible. Con piso 0,42 el detector
devolvió 12 avisos de bajo contraste.

**Resolución:** el texto se mueve pero no se desvanece. Cero texto oculto, cero pérdida
de contraste, y sigue leyéndose como una entrada. Es además lo que pide el
`craft-floor`: revelar desde un estado ya visible.

Las estrellas conservan el fundido: son iconografía decorativa, no texto, así que no
arrastran el problema de legibilidad.

**Verificado:** detector limpio en 4 viewports, 0 % de texto oculto, rearme en ambos
sentidos y 0 reinicios visibles en un recorrido completo.

---

## D-013 — Entrada del hero en cascada, y un bug de scoping que tenía muertas tres animaciones
**Fecha:** 2026-09-13 · **Estado:** aplicada

**Pedido.** Más movimiento al abrir la página, y menos en el revelado por scroll.

**Decisión.** Se separan los dos momentos:
- **Entrada del hero:** animación propia en cascada (`.entra`), 46 px de recorrido,
  900 ms, escalonada 110 ms entre titular, bajada, botones y prueba social. Corre una
  sola vez, por CSS, sin depender del observador.
- **Revelado por scroll:** se baja de 26 px / 700 ms a **13 px / 400 ms**.

Se anima solo el desplazamiento, nunca la opacidad del texto: el titular es el
contenido más importante de la página para búsqueda y no puede quedar invisible ni un
instante (ver D-012).

### El bug que apareció al medir

La cascada no corría. Al inspeccionar el CSS compilado, el selector había quedado así:

```
.js-reveal[data-astro-cid-u43ozx4m] .entra[data-astro-cid-u43ozx4m]
```

Astro **scopea todas las partes** de un selector dentro del `<style>` de un componente.
`.js-reveal` vive en `<html>`, que no lleva ese atributo, así que la regla no coincidía
nunca.

Revisando el resto del CSS compilado aparecieron **11 selectores rotos por lo mismo**, y
no eran solo los nuevos:

| Componente | Animación afectada |
|---|---|
| `Estrellas.astro` | El despliegue escalonado de las cinco estrellas |
| `LogoAnimado.astro` | Entrada, refracción del anillo y destello especular |
| `Intro.astro` | La cascada nueva |

Es decir: **la animación de las estrellas y las tres capas del logotipo nunca se
ejecutaron**. Se habían dado por verificadas mirando capturas, y esa verificación fue
insuficiente: en imágenes fijas la diferencia era demasiado sutil para afirmar nada.

**Corrección:** `:global(.js-reveal)` en los tres componentes.

**Verificado midiendo estilos computados, no a ojo:**

| Momento | Titular | Estrellas | Logo | Anillo | Destello |
|---|---|---|---|---|---|
| 150 ms | 46,0 px | opacidad 0, girando | opacidad 0 | — | 0 |
| 400 ms | 29,5 px | opacidad 0,87 | opacidad 0,51 | — | 0 |
| 900 ms | 1,4 px | opacidad 1 | opacidad 0,96 | — | 0 |
| 3 s | 0 | 1 | 1 | `hue-rotate(29°)` | 0 |
| 11 s | 0 | 1 | 1 | `hue-rotate(149°)` | 0 |
| 11,8 s | 0 | 1 | 1 | `hue-rotate(161°)` | **1** |

**Lección de método:** una animación no se da por verificada con capturas fijas. Si el
efecto es sutil, hay que leer los estilos computados a lo largo del tiempo.

---

## D-014 — El anillo gira con el scroll en vez de cambiar de tono
**Fecha:** 2026-09-13 · **Estado:** aplicada

**Pedido.** Que el anillo de la "o" gire a medida que se desciende, hasta desaparecer,
conservando la paleta original de la marca.

**Decisión.** Se elimina la rotación de tono (`hue-rotate`) y se reemplaza por una
rotación geométrica atada al scroll: una vuelta completa mientras el hero sale de
pantalla, más un desvanecido del logotipo sobre el último 45 % del recorrido.

El filtro quedó en `none`, así que **los colores son exactamente los del logotipo**.
Antes el tono se desplazaba y la marca se veía con colores que no son los suyos.

### Por qué rotar no rompe el recorte

La capa del anillo es una copia del logo recortada con `clip-path: circle()` centrado
en la "o". Si se rotara sobre el centro de la imagen, el anillo saldría del recorte. Se
rota con `transform-origin` en el centro del propio anillo (28,9 % / 54,9 %, medido):
como un anillo es rotacionalmente simétrico **se mapea sobre sí mismo**, el recorte
queda alineado y solo se ve girar el color.

### Por qué JavaScript y no `animation-timeline` de CSS

Las animaciones por scroll declarativas de CSS no tienen soporte parejo en el parque de
equipos de este público —usuarios de Apple, muchos con equipos viejos, ver
`investigacion/1.3`—. El módulo son unas pocas líneas, corre dentro de
`requestAnimationFrame` y solo escucha mientras el hero está a la vista.

### Un detalle que costó una iteración

El desvanecido no se aplicaba. La animación de entrada del logo usa `fill: both`, así
que al terminar deja fijada `opacity: 1`, y **una animación gana sobre una declaración
normal**: puesta la opacidad sobre el mismo elemento, nunca tomaba efecto. Se resolvió
escribiendo las variables en el contenedor `.marca-hero`, donde no hay animación que
compita; `--giro` igual llega al anillo por herencia.

**Verificado midiendo estilos computados:**

| scrollY | `--giro` | opacidad del logo | filtro |
|---|---|---|---|
| 0 | 0° | 1,000 | `none` |
| 150 | 64,9° | 1,000 | `none` |
| 350 | 151,4° | 1,000 | `none` |
| 550 | 238,0° | 0,847 | `none` |
| 700 | 302,9° | 0,285 | `none` |
| 850 | 360,0° | 0,000 | `none` |


---

## D-015 — El anillo que gira necesita ser su propio asset
**Fecha:** 2026-09-13 · **Estado:** aplicada · **corrige a D-014**

**Síntoma.** Al girar, el anillo arrastraba pedazos del lettering hacia adentro: se
veía un borrón de color sobre la "o" y alcanzaba parte de la "J".

**Causa medida.** La capa que giraba era una copia del logotipo recortada con
`clip-path: circle()`. Se midió sobre el PNG:

| | distancia al centro del anillo |
|---|---|
| Radio exterior del anillo | **79,6 px** |
| Trazo más cercano de la "J" | **74,0 px** |

Es decir que **se solapan radialmente**: no existe ningún círculo que contenga el
anillo entero y excluya la letra. El recorte circular era necesariamente demasiado
grande o demasiado chico, y al rotar la capa los trazos vecinos entraban al recorte.

La suposición de D-014 —"un anillo es simétrico, así que se mapea sobre sí mismo"— era
correcta para el anillo, pero ignoraba que el recorte también dejaba pasar lo que había
alrededor.

**Corrección.** `scripts/extraer-anillo.mjs` genera dos archivos con alfas
complementarios, aislando el anillo por saturación —es lo único cromático del
logotipo—:

| Archivo | Contenido | Peso |
|---|---|---|
| `anillo.webp` | Solo el anillo, 133×133, centrado | 4 KB |
| `logo-base.webp` | El logotipo con el hueco del anillo | 11 KB |

Superpuestos reconstruyen el original exacto, así que no hay dos anillos dibujados uno
sobre otro ni costura en el borde. Y como el asset que gira **no contiene letras**,
arrastrarlas es imposible por construcción.

La colocación sale medida del propio script, en porcentaje del logotipo, para que
acompañe cualquier tamaño: `left 20,415 %`, `top 24,419 %`, `width 21,212 %`.

**Lección.** Recortar una región de una imagen compuesta es frágil cuando los
elementos vecinos están a menor distancia que el propio elemento. Separar el elemento
a su propio asset elimina la clase entera de problemas.

---

## D-016 — Auditoría de la vista móvil
**Fecha:** 2026-09-13 · **Estado:** aplicada

Auditoría medida sobre 360×640, 390×844 y 430×932 con emulación táctil. Cinco
defectos encontrados; ninguno se veía en el escritorio.

### 1. Las fotos de producto reventaban su caja *(el más visible)*

`aspect-ratio: 5/4` fijaba la caja, pero la imagen se acotaba con `max-height: 88%`, y
**un porcentaje no resuelve contra una altura derivada de `aspect-ratio`**. El límite
quedaba indefinido y las fotos verticales crecían a su tamaño natural.

| Producto | Caja antes | Caja después |
|---|---|---|
| MacBook Pro | 133×106 | 133×106 |
| **iPhone 17** | **133×221** | **133×106** |
| iPhone 16 | 133×159 | 133×106 |
| AirPods Pro | 133×160 | 133×106 |

Las tarjetas saltaban de **243 px a 351 px** según la fila.

**Corrección:** la imagen pasa a `position: absolute` con `inset: 0` y `object-fit:
contain`. En posicionamiento absoluto el porcentaje se resuelve contra el bloque
contenedor, que sí es definido. Resultado: **una sola altura de caja por viewport**.

### 2. Nombres que envuelven descuadraban la fila

"Apple Watch Ultra" ocupa dos líneas y arrastraba a su vecina. Se reserva el alto de
dos líneas en `.nombre`.

### 3. Objetivos táctiles por debajo de 44 px

| Elemento | Antes | Después |
|---|---|---|
| CTA del nav | 130×**40** | 130×**44** |
| Enlace de dirección | 350×**26** | 350×**44** |
| Enlace de teléfono | 350×**26** | 350×**44** |

### 4. Botones del hero desparejos

`276×50` y `153×52`: distinto ancho y distinto alto. El alto difería porque solo el
secundario tenía borde. Se le da al primario un borde transparente, y en pantallas
angostas ambos se estiran al mismo ancho. Ahora: **300×52 los dos**.

### 5. Horarios con cifra tabular

`font-variant-numeric: tabular-nums` da a los dos puntos el ancho de un dígito, así que
"9:00" se componía como "9 : 00". Mismo problema que ya había aparecido con la coma
decimal (ver `iteraciones.md` v0.3). Se quita de los horarios.

### Sin hallazgos

Desborde horizontal, texto que desborda su caja, imágenes deformadas y el detector de
anti-patrones: limpios en los cinco viewports probados.

**Nota de método:** el bug de las fotos no aparece si se mira la página sin desplazar,
porque son `loading="lazy"` y las cajas todavía están vacías. Hay que recorrer la
página antes de medir.

---

## D-017 — El catálogo pasa a dos bodegones centrados, y el sello reemplaza a las estrellas
**Fecha:** 2026-09-19 · **Estado:** aplicada

**Contexto.** El cliente entregó tres imágenes: dos bodegones (equipos y accesorios)
para reemplazar al catálogo de ocho productos sueltos, y el sello de reputación de
Google para "Lo que dicen los clientes". Pidió además que la sección de productos
quedara centrada y que la de opiniones se reordenara.

**Decisión.**

1. **Un solo eje para todos los titulares de sección: el izquierdo.** Se probó centrar
   productos y opiniones y se descartó: con servicio técnico y ubicación alineados a la
   izquierda, dos secciones centradas se leen como un error de maquetado, no como
   jerarquía. El hero es la única excepción, y lo es por patrón. Las dos tiles de
   producto ocupan el ancho del contenedor, así que sus bordes coinciden con los del
   titular; lo que se centra es el contenido DENTRO de cada tile.

2. **Sin caja de proporción fija.** Los dos bodegones tienen relaciones muy distintas
   (2,54 contra 1,32). Encajonarlos en la misma dejaba al panorámico flotando en una
   caja casi vacía; cada foto conserva su proporción y el sobrante lo absorbe la
   tarjeta.

3. **Opiniones: titular, sello, reseñas.** Se quitó el párrafo que iba entre el
   titular y el sello: decía en texto lo mismo que el sello muestra. Hay más aire
   entre el sello y las reseñas que entre el titular y el sello, para que titular y
   sello se lean como una sola unidad. Es el patrón de
   prueba social que usan Apple y la mayoría de las landings medidas: un dato de
   reputación agregado, visualmente compacto, sostenido por testimonios con nombre y
   apellido debajo.

4. **Se anima el sello, pero no entero: solo sus cinco estrellas.** Rotar y escalar la
   tarjeta completa se probó y se descartó — a ese tamaño el gesto se lee como un
   juguete. Para poder animar solo las estrellas, el asset se parte en seis archivos
   (la placa sin estrellas y cada estrella por separado, con su caja en porcentaje);
   las estrellas se superponen exactamente donde estaban.

5. **Las estrellas del sello no usan fundido, solo transform.** Las del hero sí
   arrancan en `opacity: 0`, pero ahí son SVG dibujado. Acá son archivos, y un raster
   que empieza invisible es lo que el detector marca como `buried-raster` y lo que el
   sistema prohíbe: revelar desde un estado ya visible, nunca desde cero.

**Costo asumido.** El párrafo que se quitó era el único texto en español que enunciaba
la calificación; el sello lo dice en inglés y con el número de reseñas del asset (308),
no con el verificado (307). Queda cubierto por la etiqueta accesible del sello, que sí
usa el dato real, y por el pendiente 7 de `ESTADO.md`.

6. **El recorte de accesorios pasa a tener parámetros por zona.** Un solo juego de
   umbrales no alcanzaba para esa foto: la caja del cable es un blíster de frente
   transparente que el relleno vaciaba —sobre negro quedaba un marco hueco con el
   texto flotando— mientras que la franja del piso necesitaba lo contrario, una
   barrera más agresiva para despegar las sombras de contacto. Ahora la barrera se
   declara por zona (2 en la caja, 9 en el piso, 7 general) y hay una zona de borrado
   directo bajo el iPhone, donde el reflejo es gris oscuro y para el algoritmo ni
   siquiera cuenta como fondo. El recorte por `extract` de la caja del contenido, en
   vez de `trim()`, es lo que hace que esas coordenadas sean medibles sobre la salida.

**Nota sobre los PNG.** El cliente reenvió las tres imágenes convertidas a PNG. La
conversión no recupera transparencia ni detalle —son los mismos píxeles ya aplanados,
verificado: mismo tamaño, sin canal alfa y con el recorte dando idéntica cobertura—,
pero se adoptan como fuente por ser el material que el cliente entregó último y no
agregar una segunda generación de compresión con pérdida.

---

## D-018 — Los bodegones pasan a versiones sobre fondo oscuro, sin recorte
**Fecha:** 2026-12-07 · **Estado:** aplicada · **reemplaza el recorte de D-017**

**Problema.** El recorte automático de accesorios no tenía arreglo de fondo: la foto
tiene un piso blanco brillante con reflejos y varios objetos blancos apoyados sobre
blanco. Sin contorno que separe objeto de fondo, el relleno vaciaba el frente del
adaptador Lightning, serruchaba la base de las cajas y dejaba halos en los AirPods.
Los huecos encerrados (vidrio del protector, ventanas de las fundas) se podían resolver
con semillas, pero el piso no.

**Decisión.** El cliente entregó versiones propias de los dos bodegones sobre fondo
casi negro (`img-prod-corrjida.jpeg`, `img-acc-correjida.jpeg`, fondo `#0d0d0f`). Ya no
se recortan: `scripts/preparar-bodegones.mjs` quita el margen vacío, agrega margen del
color del fondo donde el producto llega al marco y **funde los cuatro bordes a
transparente**. Sin ese fundido, en hover la tarjeta pasa a `#141417` y la foto se
leería como un rectángulo más oscuro.

`recortar-fondo.mjs` queda en el repo pero ya no participa del catálogo.

**Pendiente.** La foto de equipos es generada: los rótulos de las apps del iPad y la
esfera del reloj tienen texto deformado ("Aop Btore", "Badio"). A tamaño de tarjeta casi
no se percibe; conviene que el cliente lo sepa.
