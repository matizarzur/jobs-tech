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
