# Registro de iteraciones

Ciclo exigido por el brief §6.3: construir → autoevaluar contra los tres pilares de la
matriz §6.2 → corregir → repetir. Cada iteración anota qué se evaluó, qué falló y por
qué se corrigió así.

**Método de control usado:** detector de anti-patrones de Impeccable (binario por CLI)
sobre el HTML construido y sobre la URL servida con navegador real a tres viewports,
más inspección visual con capturas de Chrome headless y medición de estilos computados.
No hubo revisión "a ojo" del código sin correrlo.

---

## v0.1 — Primera construcción completa

Nueve secciones, sistema de tokens, WebGPU con degradación en tres niveles.
Build limpio: 1,2 kB gzip de JS principal + 2,58 kB del módulo WebGPU en diferido.

### Evaluación

| Pilar | Resultado |
|---|---|
| Precisión técnica | ❌ 1 hallazgo real + 14 falsos positivos |
| Alineación de estilo | ⚠️ pendiente de inspección visual |
| Utilidad directa | ✅ las 5 ideas de marca repartidas, sin datos inventados |

**Detector sobre HTML estático: 14 hallazgos `cramped-padding`.** Al reescanear la
URL servida con navegador real, **desaparecieron los 14**. Causa: el análisis estático
no resuelve `padding-block: var(--space-section)` cuando el token es un `clamp()`. Son
artefactos del modo estático, no defectos.
**Conclusión metodológica:** para este proyecto el escaneo válido es el de URL con
navegador. El estático queda como señal secundaria.

**Hallazgo real:** `h2` en la sección de optimización desbordaba su caja por 33px.
Medido: la palabra "asesoramiento." ocupa 403px a 56px dentro de una columna de 370px.

### Correcciones
1. **Titular reemplazado**, no solo reencuadrado. "Rendimiento y asesoramiento." eran
   dos sustantivos abstractos; el `craft-floor` pide titulares concretos de 3–6
   palabras. Pasó a **"Primero, el diagnóstico."**, que además encuadra mejor el bloque
   de consultas que sigue y elimina la palabra larga.
2. Columna de intro ensanchada de `4fr/6fr` a `5fr/7fr`.

---

## v0.2 — Robustez del revelado

### Hallazgo
Verificando en navegador: **`IntersectionObserver` no dispara nunca** en Chrome
headless sin compositor, ni siquiera sobre un elemento en viewport. Los 25 elementos
`.reveal` quedaban en su estado inicial.

Eso expuso una debilidad de diseño que el navegador normal habría ocultado: el estado
inicial era `opacity: .55` en CSS, así que **si IO fallaba, el contenido quedaba
atenuado para siempre**. El razonamiento original ("parte de un estado ya visible, así
que degrada bien") era insuficiente: 55 % es legible pero se ve roto.

### Corrección — inversión al patrón seguro
- El estado atenuado ahora vive **solo bajo `.js-reveal`**, clase que agrega un script
  inline en el `<head>` (antes del primer pintado, para que no haya destello).
- Sin JS, con JS roto o con IO inerte, el contenido queda al **100 %**.
- Se agregó una **red de seguridad por temporizador**: si a los 1200 ms no se reveló
  nada, se quita `.js-reveal` y se muestra todo.

**Verificado:** tras el cambio, en el mismo navegador donde IO no dispara, los 25
elementos quedan en opacidad 1. El failsafe funciona.

---

## v0.3 — Honestidad del dato y composición numérica

### Hallazgos en la inspección visual

**1. El contador animado mostraba calificaciones falsas.** La captura de página
completa agarró el número grande en **"4,6"** mientras animaba hacia 5,0.

Esto no es un bug de timing: es un error de criterio de la v0.1. Animar una
calificación real implica, por diseño, **mostrar puntajes que no son los de la
empresa** durante casi un segundo. En una marca cuyo segundo atributo más mencionado
por sus clientes es la **honestidad** (20 menciones, `investigacion/1.5`), mostrar
"4,6" para un negocio con 5,0 es exactamente el tipo de detalle que contradice el
activo principal.

**Corrección: se eliminó la animación del contador.** El puntaje se muestra estático.
Esto revierte una decisión tomada en `investigacion/1.3`, donde se había reservado a
esa cifra "el único número animado de la página". La investigación estaba equivocada y
el documento quedó anotado.

**2. Coma tabular partiendo el número.** `font-variant-numeric: tabular-nums` da a la
coma de Schibsted Grotesk el ancho completo de un dígito, así que "5,0" se componía
como **"5 , 0"**. Muy visible a 176px.

**Corrección:** `tnum` se retiró de todo número con coma decimal (puntaje y
porcentaje) y se conservó solo donde cumple su función real: enteros y horarios, que
sí deben alinearse.

---

## Confirmación final

| Control | Resultado |
|---|---|
| Detector sobre URL, viewport 1280×800 | ✅ sin hallazgos |
| Detector sobre URL, viewport 390×844 | ✅ sin hallazgos |
| Detector sobre URL, viewport 768×1024 | ✅ sin hallazgos |
| Detector sobre `src/` | ✅ sin hallazgos |
| Build de producción | ✅ sin errores |
| Espaciado de la banda de prueba social | ✅ medido simétrico: 120 / 151 / 121 px |
| Fallback de WebGPU sin adaptador de GPU | ✅ verificado en entorno real sin GPU |

### Estado por pilar

| Pilar | Estado |
|---|---|
| **Precisión técnica** | ✅ salvo un punto: el render WebGPU en sí no pudo verificarse (ver abajo) |
| **Alineación de estilo** | ✅ detector limpio en tres viewports + inspección visual |
| **Utilidad directa** | ⚠️ completo en contenido, pendiente de assets fotográficos |

### Limitaciones que se declaran, no se disimulan

**1. El render de WebGPU no está verificado visualmente.** El entorno expone
`navigator.gpu` pero **no tiene adaptador de GPU** (`requestAdapter()` devuelve null,
consola: "No available adapters"). Consecuencia:

- ✅ **Sí se verificó** la degradación: el sitio detecta la ausencia, no rompe, y deja
  el campo estático SVG. Es justo el escenario de un Mac Intel, así que la verificación
  es representativa del público real.
- ❌ **No se verificó** que el shader WGSL compile en una GPU real ni cómo se ve
  animado. El código está completo y la ruta de fallo es correcta, pero el nivel 1
  necesita una prueba en una máquina con GPU antes de darse por bueno.

**2. Faltan assets fotográficos** (ver `investigacion/1.5`). La landing está construida
sin una sola fotografía: el campo de placa se genera por código. Funciona y es
coherente, pero el brief §3 pide fotografía de local y equipo de alta calidad, y eso
solo lo puede aportar el cliente.
