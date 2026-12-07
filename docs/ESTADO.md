# Estado del proyecto — punto de retomada

**Última actualización:** 2026-12-07 · **Fase:** landing completa, pendiente de
aprobación final del cliente (Nivel 3, brief §6.1).

## Qué está hecho

- ✅ **Fase 0 — skills.** Las tres instaladas y verificadas. Ver `00-setup-skills.md`.
- ✅ **Fase 1 — investigación.** Los cinco bloques documentados en `investigacion/`,
  con mediciones reales (CSS de producción de Apple, ficha de Google Maps en vivo).
- ✅ **Sistema de diseño.** `design-system.md`, con contrastes WCAG calculados.
- ✅ **Implementación.** Cinco secciones (Intro, Servicio técnico, Productos, Opiniones,
  Ubicación) más nav y footer. Astro + CSS propio, una sola dependencia de producción.
- ✅ **Ciclo de iteración.** Tres rondas documentadas en `iteraciones.md`.
- ✅ **Verificación.** Build sin errores y `astro check` sin diagnósticos. El detector de anti-patrones devuelve un aviso
  asumido, no un defecto abierto: `bounce-easing` por la curva con rebote de la
  animación de entrada (decisión de diseño, viene de `Estrellas.astro` y es anterior a
  los cambios del 19/09).
- ✅ **Contraste con referencia externa (2026-09-19).** El cliente aportó un style
  reference de Apple en tema claro; queda archivado y comparado contra el sistema
  vigente en `investigacion/1.7-referencia-apple-light.md`. Confirma siete reglas del
  sistema; las divergencias (tema negro, acento ámbar, Schibsted) quedan justificadas.
  **No se cambió el sistema de diseño.**

## Cambios posteriores a la entrega

- **2026-09-19 — catálogo, sello de Google y recomposición de dos secciones.** Ver
  `decisiones.md` D-017. El cliente entregó tres imágenes: dos bodegones (equipos y
  accesorios) que reemplazan a las ocho fotos sueltas de producto, y el sello de
  reputación de Google que reemplaza a las cinco estrellas en "Lo que dicen los
  clientes". Opiniones pasó a titular → sello → reseñas, sin el párrafo intermedio, y
  todos los titulares de sección quedaron sobre el mismo eje izquierdo. Del sello se
  anima solo el renglón de estrellas.
  Assets: `scripts/recortar-fondo.mjs` (reescrito con barrera de gradiente) y
  `scripts/preparar-sello.mjs` (nuevo, parte el sello en seis archivos).
  Componente nuevo: `SelloGoogle.astro`.
- **2026-12-07 — bodegones sobre fondo oscuro.** Ver `decisiones.md` D-018. El
  cliente reemplazó los dos bodegones por versiones sobre fondo casi negro; ya no se
  recortan, solo se funde el borde (`scripts/preparar-bodegones.mjs`).
- **2026-12-07 — documentación al día.** Se quitaron las referencias a WebGPU: el
  shader del hero (`CampoPlaca`, `webgpu-board.ts`) salió con el rediseño del 13/09
  (commit `c94eea9`) y el único efecto actual es el anillo que gira con el scroll
  (D-014, D-015). `iteraciones.md` conserva las menciones porque es registro histórico.

## Pendiente de decisión del cliente

1. **Fotos propias del local.** Las imágenes de producto son bodegones de catálogo,
   no fotos del negocio. Siguen faltando fotos del local, del banco de trabajo y del
   equipo: es lo que más elevaría el resultado.
2. **Confirmar el enlace de WhatsApp** (`wa.link/57cwc4`): proviene de un agregador.
3. **Correo de contacto:** no figura en ninguna fuente pública.
4. **Dominio.** `astro.config.mjs` usa `https://jobstech.com.ar` como placeholder para
   canonical y Open Graph. Cambiar al dominio real antes de publicar.
5. **Imagen de Open Graph.** `public/img/og.jpg` (1200×630) existe (última versión en `b6dd136`);
   conviene que el cliente la valide, porque es la vista previa al compartir el enlace.
6. **Dos datos del sello de Google.** El sello dice "Based on 308 reviews" y es un
   gráfico genérico con la leyenda "Verified by Google": no es un widget oficial de
   Google. El dato verificado en la ficha es 5,0 con 307 opiniones (`investigacion/1.5`),
   así que el número está dentro de lo razonable, pero conviene que el cliente confirme
   que quiere usar la marca de Google de esta forma.
7. **Qué equipos se comercializan.** El bodegón de equipos muestra iPad y Watch, y el
   texto del bloque los enumera. Solo está verificada la venta de MacBook
   (`investigacion/1.5`). Confirmar la lista o recortarla.
8. **Texto deformado en la foto de equipos.** Es una imagen generada y los rótulos del
   iPad y la esfera del reloj tienen texto ilegible. Casi no se nota a tamaño de
   tarjeta; decidir si se acepta o se pide otra versión.

## Punto de aprobación

El brief fija **Nivel 3**: queda un visto bueno explícito del cliente antes de dar el
proyecto por cerrado.

## Cómo retomar

Leer `brief.md` (especificación) y este archivo. El detector de slop se corre así:

```
./.claude/skills/impeccable/scripts/impeccable detect http://localhost:4321/ --viewport 390x844
```

Requiere `IMPECCABLE_BROWSER` apuntando a un Chrome si no hay uno en el PATH.
