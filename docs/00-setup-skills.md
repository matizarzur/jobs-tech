# Fase 0 — Verificación e instalación de skills

Registro de la verificación exigida por la sección 0 del brief. Fecha: 2026-09-13.

## Resultado

| Skill | Estado | Versión | Vía de instalación | Activa en sesión |
|---|---|---|---|---|
| **UI/UX Pro Max** | Ya estaba instalada | 2.13.0 | marketplace `nextlevelbuilder/ui-ux-pro-max-skill` | ✅ Sí |
| **Impeccable** (anti-slop) | Instalada en esta sesión | 4.3.1 | marketplace `pbakaus/impeccable` | ❌ Requiere reinicio |
| **Taste Skill** | Instalada en esta sesión | — | `npx skills add` (Vercel Agent Skills CLI) | ❌ Requiere reinicio |

## Detalle de cada caso

### 1. UI/UX Pro Max — OK sin intervención
Ya estaba instalada y habilitada a nivel usuario. Disponible en esta sesión como
`ui-ux-pro-max:*` (sub-skills: `ui-ux-pro-max`, `ui-styling`, `design-system`,
`design`, `brand`, `banner-design`, `slides`).

Base de datos local consultable: 79 estilos, 192 paletas de producto, 74 pares
tipográficos, 119 guidelines de UX, 17 presets de GSAP, 22 stacks.

### 2. Impeccable — instalada, pendiente de activación

**Hallazgo relevante:** existía una copia *parcial y obsoleta* en el cache del
marketplace oficial (`claude-plugins-official`, del 25-ago) con **solo `SKILL.md`**,
sin los directorios `reference/` ni `scripts/`. Es decir: inservible.

Al refrescar el catálogo oficial (`claude plugin marketplace update`) resultó que
**Impeccable ya no figura en el marketplace oficial** (538 plugins, ninguno es
Impeccable) y el directorio parcial desapareció.

La vía correcta de distribución es su **marketplace propio**:

```
claude plugin marketplace add pbakaus/impeccable
claude plugin install impeccable@impeccable
```

Ambos comandos se ejecutaron con éxito. Quedó habilitada en `~/.claude/settings.json`
(`"impeccable@impeccable": true`) con el contenido completo:

- `reference/` → 35 playbooks (`craft-floor.md`, `new-work.md`, `critique.md`,
  `audit.md`, `polish.md`, `animate.md`, `typeset.md`, `layout.md`, `adapt.md`,
  `optimize.md`, etc.)
- `scripts/` → binario compilado `impeccable` + el detector de slop y el modo
  `live-browser`.

**Nota técnica:** la v4.3.1 **no** trae `scripts/context.mjs` (el `SKILL.md` de la
copia vieja lo mencionaba); ahora se usa el binario `scripts/impeccable`, que no
depende de Node.

### 3. Taste Skill — instalada, pendiente de activación

No es un plugin de Claude Code ni un paquete npm: se distribuye vía la
**Agent Skills CLI** de Vercel Labs.

```
npx -y skills add https://github.com/Leonxlnx/taste-skill
```

Se instaló con éxito **a nivel proyecto**, no a nivel usuario:

- Fuente real: `.agents/skills/<skill>/SKILL.md`
- Symlinks para Claude Code: `.claude/skills/<skill>` → `../../.agents/skills/<skill>`
- Lockfile: `skills-lock.json`

La skill principal para este proyecto es **`design-taste-frontend`** (87 KB),
descrita como *"Anti-slop frontend skill for landing pages, portfolios, and
redesigns"* — exactamente el caso de uso de esta landing. Aporta el sistema de
diales (`DESIGN_VARIANCE`, `MOTION_INTENSITY`, `VISUAL_DENSITY`), la disciplina
anti-default y el paso obligatorio de **"Design Read"** previo a escribir código.

**Efecto colateral a resolver:** el instalador trajo **13 skills**, varias
irrelevantes o directamente contradictorias entre sí para una landing de estética
Apple (`industrial-brutalist-ui` vs `minimalist-ui`), más generadores de imágenes
(`imagegen-frontend-web`, `imagegen-frontend-mobile`, `image-to-code`) y variantes
duplicadas (`design-taste-frontend-v1`, `gpt-taste`, `stitch-design-taste`).

Todas se auto-cargan al iniciar sesión, lo que suma costo de contexto y ruido de
criterio. **Recomendación:** podar a las relevantes
(`design-taste-frontend`, `high-end-visual-design`, `minimalist-ui`,
`full-output-enforcement`) y dejar registrado el descarte. Pendiente de decisión.

## Bloqueo: activación requiere reiniciar la sesión

Claude Code enumera plugins y skills **al iniciar la sesión**. Impeccable y Taste
Skill quedaron correctamente instaladas en disco y habilitadas en configuración,
pero **no están cargadas en la sesión actual**: no se pueden invocar por la
herramienta `Skill`, y —más importante— **el hook detector de slop de Impeccable no
se dispara** tras editar archivos de UI.

Verificado con `ListSkills`, que solo devuelve las skills previas al alta.

Este es el único punto que no se puede resolver desde la autonomía del agente
(sección 6.4): reiniciar la sesión es una acción del usuario.
