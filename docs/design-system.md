# Sistema de diseño — JOBS TECH

Estructura tomada de la metodología de 9 secciones de `awesome-design-md` (ver
`investigacion/1.2`). Todos los valores derivan de la investigación medida en
`investigacion/1.1` y están verificados, no estimados.

---

## 1. Tema visual

Servicio técnico Apple premium. **Una sola superficie para toda la página: negro puro.**
No hay alternancia de secciones claras y oscuras — el sitio es un continuo mate, y la
jerarquía la dan el tamaño tipográfico, el espacio y la elevación mínima de superficie.

La paleta deriva del **logotipo**, muestreado píxel a píxel con `sharp`
(ver `investigacion/1.6-identidad-logo.md`): fondo negro puro, lettering plateado frío
y el anillo espectral de la "o". El negro domina; el espectro aparece poco y siempre
como firma.

## 2. Paleta con roles semánticos

### Superficies — negro puro, acabado mate
| Token | Valor | Uso |
|---|---|---|
| `--negro` | `#000000` | Lienzo de toda la página. Es el fondo exacto del logo. |
| `--superficie-1` | `#060607` | Elevación mínima |
| `--superficie-2` | `#0e0e10` | Tarjetas de producto |
| `--superficie-3` | `#141417` | Estado hover/foco de tarjeta |

**Por qué negro puro y no `#1d1d1f`:** la versión anterior usaba el gris oscuro de
Apple y se leía *gris*, no negro. El logo está construido sobre `#000000` y cualquier
otro fondo lo recuadra. Apple reserva el negro puro para sus secciones inmersivas de
producto; acá toda la página lo es.

### Texto — plateado, tomado del lettering del logo
| Token | Valor | Contraste sobre negro | Nivel |
|---|---|---|---|
| `--texto` | `#f5f7fa` | **19,57:1** | AAA |
| `--texto-alto` | `#c2ccd8` | **12,92:1** | AAA |
| `--texto-medio` | `#8190a5` | **6,47:1** | AA — es el gris del "TECH" del logo |
| `--texto-bajo` | `#6b7787` | **4,61:1** | AA, solo metadatos |

### Espectro — el anillo de la "o", muestreado del logo
`#f8b988` durazno · `#fba5ba` rosa · `#c853c3` magenta · `#6e41d9` violeta ·
`#2054e8` azul · `#087bd5` cyan · `#1f8e7a` teal · `#30893b` verde ·
`#9caf24` lima · `#fed86f` ámbar

**Regla de uso:** el espectro no es un color de relleno. Aparece en exactamente dos
lugares: la línea que marca el servicio diferencial, y el propio logotipo. El acento
operativo (estrellas, enlaces) es `--acento: #fed86f`, el ámbar del anillo, con
**15,27:1** sobre negro.

Los tonos azul (`3,49:1`) y violeta (`3,42:1`) **no pasan AA para texto chico** sobre
negro: quedan reservados a trazos decorativos.

## 3. Tipografía

### Familia
**Schibsted Grotesk**, variable 400–900, self-hosteada (67 KB: 47 KB latin + 21 KB
latin-ext, `woff2`, `font-display: swap`).

```
--font-sans: 'Schibsted Grotesk', system-ui, -apple-system, 'Segoe UI', sans-serif;
```

**Por qué no SF Pro:** licencia de Apple, restringida a sus plataformas.

**Por qué no Inter,** aunque el `DESIGN.md` de Apple en getdesign.md la recomiende como
sustituto: la Taste Skill lista *"Inter + slate-900"* como default de LLM a evitar, y el
`craft-floor` de Impeccable es explícito — *"la fuente instalada más parecida es un
fracaso, no un fallback"*. Elegir Inter sería resolver el problema con el default.

**Por qué Schibsted Grotesk:** grotesca editorial diseñada para un grupo periodístico,
así que carga autoridad y neutralidad sin ser anónima. Aperturas cerradas y altura de x
alta como SF Pro, pero con carácter propio. Licencia OFL, variable en un solo archivo.
Una sola familia para display y cuerpo, igual que Apple usa una sola voz.

### Escala
Escalera de pesos **400 / 600 / 700**. El **500 está deliberatamente ausente**
(regla del sistema Apple, `investigacion/1.2`).

| Token | Tamaño | Peso | Line-height | Tracking | Uso |
|---|---|---|---|---|---|
| `--type-display` | `clamp(2.5rem, 8vw, 6rem)` | 600 | 1.04 | −0.015em | Titular del hero (techo 96px) |
| `--type-h2` | `clamp(2rem, 5vw, 3.5rem)` | 600 | 1.07 | −0.015em | Titular de sección |
| `--type-h3` | `clamp(1.375rem, 3vw, 1.75rem)` | 600 | 1.2 | −0.015em | Subtítulo |
| `--type-lead` | `clamp(1.125rem, 2.5vw, 1.5rem)` | 400 | 1.4 | −0.015em | Bajada |
| `--type-body` | `1.0625rem` (**17px**) | 400 | 1.47 | −0.015em | Cuerpo |
| `--type-caption` | `0.875rem` (14px) | 400 | 1.43 | −0.015em | Metadatos |
| `--type-fine` | `0.75rem` (12px) | 400 | 1.3 | 0 | Legales |

**Tres reglas no negociables:**
1. **Tracking −0.015em en toda la escala** salvo ≤12px. Medido constante en Apple
   (−1,44px/96px, −1,2px/80px, −0,224px/14px). Es el detalle de mayor impacto.
2. **Peso 600 para display, nunca 700.** El bold pesado lee como plantilla.
3. **Cuerpo a 17px, no 16px.** Fija el ritmo de lectura de la marca.

Line-height contextual: 1.04–1.07 en display (casi sin aire), 1.47 en cuerpo (respira).
Medida de lectura 65–75ch, garantizada por el contenedor de texto de 734px.

## 4. Layout y grilla

| Token | Valor | Uso |
|---|---|---|
| `--container-text` | `734px` | Contenedor de lectura |
| `--container-content` | `1068px` | Contenedor de contenido y media |
| `--container-wide` | `1440px` | Límite exterior |

Valores medidos en el CSS de producción de Apple: 734px con 498 usos, 1068px con 371.

### Espaciado — base 8px
`--space-2xs: 4px` · `--space-xs: 8px` · `--space-sm: 12px` · `--space-md: 17px` ·
`--space-lg: 24px` · `--space-xl: 32px` · `--space-2xl: 48px` ·
`--space-3xl: 64px` · `--space-section: clamp(64px, 10vw, 120px)`

`--space-md` es 17px, no 16: acompaña la línea de 25px del cuerpo.

**Aire alrededor de titulares:** ≥64px arriba, 48–64px abajo. Más espacio sobre un
titular que debajo — el titular pertenece al contenido que sigue.

### Ritmo de secciones
Secciones **a sangre, sin radio, sin gap**. El cambio de color de superficie **es** el
divisor. Nunca una línea separadora entre secciones.

## 5. Profundidad y elevación

| Nivel | Tratamiento | Uso |
|---|---|---|
| Plano | sin sombra ni borde | Secciones, nav, footer |
| Hairline | borde de 1px | Tarjetas de utilidad |
| Backdrop blur | `backdrop-filter: blur(20px)` sobre superficie al 80 % | **Solo** el nav sticky |
| Sombra de producto | `rgba(0,0,0,.22) 3px 5px 30px` | **Solo** fotografía |

**Exactamente una sombra en todo el sistema, y va sobre fotografía.** Nunca en
tarjetas, botones ni texto. La elevación de UI viene del cambio de color de superficie.
El blur es un efecto específico para el nav, no decoración.

## 6. Formas

`--radius-sm: 6px` · `--radius-md: 12px` · `--radius-lg: 22px` · `--radius-pill: 999px`

La píldora se reserva a la acción primaria. No mezclar gramáticas de radio: nada
intermedio entre los escalones definidos.

Área táctil mínima **44 × 44px**.

## 7. Movimiento

| Token | Valor |
|---|---|
| `--ease-out` | `cubic-bezier(0.33, 1, 0.68, 1)` (easeOutCubic) |
| `--ease-in-out` | `cubic-bezier(0.45, 0, 0.55, 1)` |
| `--dur-micro` | `120ms` |
| `--dur-base` | `250ms` |
| `--dur-slow` | `400ms` |

Curva y duraciones medidas en el CSS de Apple (250ms es el valor dominante, 27 usos).

- Revelado por scroll: 400 ms con `--ease-out`, **desde un estado ya visible**
  (`opacity: .55` → `1`, `translateY(12px)` → `0`). Nunca desde `opacity: 0`: si JS
  falla, el contenido igual se lee.
- Botones: `transform: scale(0.95)` en `:active`, 120 ms.
- **Un solo momento autorado:** el hero. El resto son revelados casi imperceptibles.
- `prefers-reduced-motion: reduce` desactiva todo movimiento y fija el estado final.
- Sin scroll suavizado por JS. Sin librerías de animación.

## 8. Guardrails — qué no hacer

- **No** alternar secciones claras y oscuras: la página es un continuo negro.
- **No** resplandores radiales de fondo detrás del hero. El detector los marca como
  `radial-spotlight-glow` y son un cliché de hero generado.
- **No** usar el espectro como relleno o gradiente de texto: solo firma puntual.
- **No** un segundo color de acento fuera del ámbar.
- **No** sombras en tarjetas, botones ni texto.
- **No** gradientes decorativos de fondo. La atmósfera viene de la fotografía.
- **No** texto con gradiente.
- **No** glass/blur como decoración; solo el nav.
- **No** peso 500 en ningún lugar.
- **No** cuerpo a 16px ni line-height de cuerpo por debajo de 1.47.
- **No** grillas de cards iguales de ícono + título + texto como estructura de página.
  Cards anidadas, nunca.
- **No** *kicker* ni *eyebrow* sobre un titular. Ban absoluto del `craft-floor`: el
  titular se sostiene solo.
- **No** numerar secciones (01 / 02 / 03).
- **No** emoji ni glifos Unicode como iconografía: SVG propio, trazo consistente.
- **No** radios a sangre en secciones full-bleed.
- **No** cruzar los tokens de acento entre superficies.

## 9. Responsive

Breakpoints estructurales, derivados de los contenedores (`contenedor + 1px`):

| Nombre | Ancho | Cambios |
|---|---|---|
| Móvil | ≤ 479px | Una columna; display baja a 2.5rem |
| Móvil grande | 480–734px | Una columna; padding de sección 64px |
| Tablet | 735–1068px | Pares asimétricos pasan a apilados; nav colapsa |
| Escritorio | 1069–1440px | Layout completo |
| Amplio | ≥ 1441px | Contenido fijo en 1440px |

**Mobile-first:** el CSS base es móvil y los breakpoints son `min-width`. Nada crítico
detrás de un `hover` — quien busca "arreglar iPhone Mendoza" está en el teléfono, y muy
posiblemente en el que quiere arreglar.

## 10. Superficies del navegador

Lo que no se dibuja también lleva el diseño. Se tematizan desde la paleta:
selección de texto, caret, anillo de foco (`:focus-visible`, nunca `outline: none` sin
reemplazo), `text-underline-offset`, y numerales tabulares en datos.
