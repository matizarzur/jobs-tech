# Estado del proyecto — punto de retomada

**Última actualización:** 2026-09-13 · **Fase:** landing completa, pendiente de
aprobación final del cliente (Nivel 3, brief §6.1).

## Qué está hecho

- ✅ **Fase 0 — skills.** Las tres instaladas y verificadas. Ver `00-setup-skills.md`.
- ✅ **Fase 1 — investigación.** Los cinco bloques documentados en `investigacion/`,
  con mediciones reales (CSS de producción de Apple, ficha de Google Maps en vivo).
- ✅ **Sistema de diseño.** `design-system.md`, con contrastes WCAG calculados.
- ✅ **Implementación.** Nueve secciones, Astro + CSS propio, una sola dependencia.
- ✅ **Ciclo de iteración.** Tres rondas documentadas en `iteraciones.md`.
- ✅ **Verificación.** Detector de anti-patrones limpio en tres viewports; build sin
  errores; fallback de WebGPU probado en entorno sin GPU.

## Pendiente de decisión del cliente

1. **Assets fotográficos.** La landing no usa ninguna fotografía. Hacen falta fotos del
   local, del banco de trabajo y del equipo. Es lo que más elevaría el resultado.
2. **Verificar WebGPU en una máquina con GPU.** El código está completo y el fallback
   verificado, pero el shader no se pudo probar en una GPU real (el entorno no tiene
   adaptador). Ver `iteraciones.md`, limitación 1.
3. **Confirmar el enlace de WhatsApp** (`wa.link/57cwc4`): proviene de un agregador.
4. **Correo de contacto:** no figura en ninguna fuente pública.
5. **Dominio.** `astro.config.mjs` usa `https://jobstech.com.ar` como placeholder para
   canonical y Open Graph. Cambiar al dominio real antes de publicar.
6. **Imagen de Open Graph.** Falta `public/img/og.jpg` (1200×630).

## Punto de aprobación

El brief fija **Nivel 3**: queda un visto bueno explícito del cliente antes de dar el
proyecto por cerrado.

## Cómo retomar

Leer `brief.md` (especificación) y este archivo. El detector de slop se corre así:

```
./.claude/skills/impeccable/scripts/impeccable detect http://localhost:4321/ --viewport 390x844
```

Requiere `IMPECCABLE_BROWSER` apuntando a un Chrome si no hay uno en el PATH.
