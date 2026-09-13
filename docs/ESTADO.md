# Estado del proyecto — punto de retomada

**Última actualización:** 2026-09-13 · **Fase actual:** 0 completada, 1 sin iniciar

## Qué está hecho
- ✅ **Fase 0 — verificación e instalación de skills.** Ver `00-setup-skills.md`.
  Las 3 skills del brief quedaron instaladas y habilitadas.
- ✅ Repo inicializado, `.gitignore`, brief persistido en `brief.md`.
- ✅ Poda de skills redundantes de Taste Skill (13 → 4). Ver `decisiones.md` D-002.

## Qué sigue (fase 1 — investigación)
Arrancar por acá, en este orden:

1. **Cargar las skills** ya activas en la sesión nueva: `impeccable` y
   `design-taste-frontend`. Impeccable pide `init` (PRODUCT.md) antes de trabajo de
   diseño nuevo, y su playbook `reference/new-work.md` para decidir el mundo visual.
   Taste exige declarar un **"Design Read"** en una línea antes de generar código.
2. **1.5 primero, no 1.1.** El contenido real del cliente (Instagram + Google Maps)
   condiciona qué secciones tienen sustento y qué fotografía existe. Investigar la
   estética antes del contenido lleva a diseñar secciones sin material real.
3. **1.1 Apple** como base del `design-system.md` (caso de estudio: iPhone 18 Pro).
4. **1.2 / 1.3 / 1.4** — componentes, animaciones, principios de conversión.
5. Recién entonces: `design-system.md` → implementación → ciclo 6.3 en `iteraciones.md`.

## Punto de aprobación pendiente
El brief fija **Nivel 3**: queda un visto bueno final explícito del cliente antes de
cerrar el proyecto. No darlo por cerrado sin eso.

## Riesgos abiertos
- **WebGPU (pilar Precisión técnica).** Exigido por el brief §3 con fallback
  obligatorio. Soporte real desigual, sobre todo en Safari/iOS — que es *justo* el
  público de esta marca (usuarios Apple). Hay que verificar viabilidad temprano y, si
  no da, activar excepción 6.4 en vez de entregarlo callado.
- **Contenido de empresa (pilar Utilidad directa).** Si Instagram y Google Maps no
  arrojan datos públicos suficientes (dirección, horarios, fotos usables), hay que
  frenar y pedirlos: la restricción §7 prohíbe inventarlos.
