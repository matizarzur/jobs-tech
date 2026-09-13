# Brief del proyecto — Landing Page JOBS TECH

> Especificación original del cliente, persistida en el repo para dar continuidad
> entre sesiones. **Fuente de verdad del proyecto.** Fecha: 2026-09-13.

## Rol y modo de trabajo
Agente senior de diseño y desarrollo frontend. Responsable de **investigar, decidir
y documentar**. No consultar decisiones de diseño resolubles investigando (paleta,
tipografía, estructura, animaciones). Trabajo autónomo, iterativo, con buenas
prácticas de ingeniería: commits atómicos, ramas si corresponde, código limpio,
componentes reutilizables, accesibilidad, performance.

**Regla dura:** fase de investigación documentada en el repo *antes* de escribir
código. No mostrar resultado final sin registro del proceso.

## 1. Investigación obligatoria (documentada en `/docs/investigacion/`)
Cada punto es un insumo que debe moldear decisiones reales de diseño, contenido y
código. Si el resultado final no se puede trazar hasta esta investigación, está mal
hecho.

- **1.1 Estética Apple — base del sistema de diseño.** Lenguaje visual actual:
  tipografía, jerarquía, espacio en blanco, animaciones de scroll,
  microinteracciones, paleta (neutros, negro/blanco, acentos sutiles), fotografía de
  producto. Caso de estudio: `apple.com/la/iphone-18-pro/` → extraer patrones de
  layout, *timing* y curvas de animación, y paleta. Punto de partida del
  `design-system.md`, no una imagen de referencia suelta. Objetivo: que se *sienta*
  construida con ese criterio, no que se parezca superficialmente.
- **1.2 Bancos de componentes — base de la implementación.**
  - `21st.dev` → componentes de alta calidad (hero, cards de servicios, "sobre
    nosotros", galerías) que encajen con 1.1. Deben terminar **integrados en el
    código**, adaptados a la marca.
  - `getdesign.md` → definir estructura y ritmo general (orden de secciones,
    proporciones, jerarquía).
  - `awesome-design-md` → *breakdown* real del sistema de diseño de una marca premium
    (grillas, ritmo tipográfico, espaciado) y aplicarlo, documentando qué se tomó y
    por qué.
- **1.3 Animaciones — parte central, no un extra.** La landing se sostiene en
  animaciones fluidas de calidad profesional (WebGPU donde tenga sentido). Definir
  desde la investigación qué usa Apple (scroll-driven, parallax sutil, transiciones
  de producto) y aplicar esa lógica.
- **1.4 Principios de conversión y UX para landings.** Jerarquía visual, CTA claros,
  F/Z-pattern, above the fold, velocidad de carga, mobile-first → definen la
  estructura final de secciones.
- **1.5 Contenido real del cliente — base de la narrativa.**
  - Instagram `@jobstech.mza` → tono de marca, servicios que muestran, fotos de
    local/equipo. Define tono de copy y estilo fotográfico.
  - Ficha Google Maps ("JOBS TECH - Servicio Tecnico iPhone, iPad y MacBook",
    Mendoza) → datos objetivos públicos (dirección, horarios, rating, reseñas
    destacadas) como contenido real (ubicación/contacto, prueba social).
  - **Filtro de calidad:** no volcar información cruda. Curaduría sobre cantidad.

## 2. Contenido de marca (dato provisto — no inventar de más)

> "Jobs Tech nace para brindar soluciones expeditivas a usuarios de Apple.
> Realizamos servicio técnico especializado y comercializamos accesorios y
> dispositivos. Contamos con recursos humanos altamente capacitados en reparación
> compleja de placas y disponemos de una amplia gama de repuestos de alta calidad
> para dejar operativo tu equipo. También podemos ayudarte a mejorar el rendimiento
> de tu Mac y te asesoramos para que puedas sacarle el máximo provecho a tu
> herramienta de trabajo."

**No pegarlo como bloque único.** Separar en ideas independientes repartidas en
distintas secciones:
1. Origen y propósito de la marca.
2. Servicio técnico especializado (reparación de placas, equipo capacitado).
3. Repuestos de alta calidad / disponibilidad.
4. Optimización de rendimiento y asesoramiento para Mac.
5. Venta de accesorios y dispositivos.

Cada bloque con **su propio tratamiento visual** — no repetir cinco veces el mismo
layout de texto+ícono.

## 3. Diseño visual
- Sobrio, elegante, minimalista, inspirado en Apple. Espacio en blanco generoso,
  tipografía protagonista, fotografía de producto/local de alta calidad.
- Paleta: neutros (blancos, negros, grises) + acento de marca sutil. Definida por el
  agente en base a 1.1 y documentada en `/docs/design-system.md`.
- Animaciones fluidas con **WebGPU** donde tenga sentido (efecto hero o transición de
  scroll premium), **con fallback funcional** si el navegador no lo soporta.
- **Responsive / mobile-first obligatorio.**

## 4. Buenas prácticas técnicas
Código limpio y componentizado con nombres semánticos · accesibilidad (contraste,
alt, navegación por teclado) · performance (lazy loading, assets optimizados, evitar
librerías innecesarias) · SEO básico (metatags, HTML semántico, Open Graph) ·
estructura clara y versionable con Git.

## 5. Documentación obligatoria
- `/docs/investigacion/` — hallazgos de investigación.
- `/docs/design-system.md` — paleta, tipografía, espaciados, componentes.
- `/README.md` — cómo levantar el proyecto, stack, estructura de carpetas.
- `/docs/decisiones.md` — decisiones de diseño/arquitectura y por qué.
- `/docs/iteraciones.md` — ciclo de autoevaluación y corrección contra la matriz.

## 6. Autonomía y aprobación — **Nivel 3: Validador de Calidad**
Decisiones de diseño y contenido de forma autónoma dentro del marco de este
documento. **El cliente interviene solo en dos casos:** (1) corregir errores
puntuales o dar el visto bueno final sobre el resultado ya autoevaluado y
documentado; (2) cuando el agente activa una excepción explícita (6.4).
No bajar a Nivel 1/2 (borradores para edición manual) ni subir a Nivel 4/5: **siempre
queda un punto de aprobación final explícito antes de cerrar.**

### 6.2 Matriz de criterios de satisfacción
Un entregable está terminado solo si pasa los tres pilares:

| Pilar | Qué se evalúa | Método de control |
|---|---|---|
| **Precisión técnica** | Sin errores, accesible, responsive, buen performance (lazy loading, sin librerías innecesarias); animaciones y WebGPU sin romperse en mobile ni sin fallback. | Correr y probar real: build sin errores, lighthouse/performance básico, prueba en viewport mobile. **No solo revisión visual del código.** |
| **Alineación de estilo** | Nivel de landing Apple: jerarquía, tipografía, espaciado, tono de copy según 1.1/1.5, sin "slop" genérico. | Evaluar contra las skills de la sección 0 (UI/UX Pro Max, Impeccable, Taste) y contra `design-system.md`. Si un bloque no coincide con lo documentado, se corrige **o** se actualiza el documento con justificación. |
| **Utilidad directa** | Comunica qué es JOBS TECH, genera confianza, da ganas de contactar, sin información sobrecargada ni irrelevante. | Chequeo contra sección 2 y restricciones (7): ¿cada sección aporta algo que el usuario final necesita ver? |

### 6.3 Ciclo de iteración
No entregar el primer intento que "funcione". Documentar en `/docs/iteraciones.md`
(versión, qué se evaluó, qué se corrigió, por qué): **construir → autoevaluar contra
los tres pilares → corregir → repetir** hasta calidad alta real.
**Prioridad: calidad por sobre velocidad.**

### 6.4 Cuándo activar una excepción (frenar y avisar, citando el pilar afectado)
- Instalación/configuración vía CLI no ejecutable por el agente.
- Falta información real de la empresa que no está en el texto provisto, Instagram o
  Google Maps, y no se puede inventar (afecta *Utilidad directa*).
- Tras varias iteraciones no se alcanza nivel alto en un pilar por limitación técnica
  real (ej. WebGPU no viable en cierto contexto). **No entregarlo callado como si
  estuviera resuelto.**

## 7. Restricciones
- **No inventar** información de la empresa sin respaldo en el texto provisto,
  Instagram o Google Maps.
- **No sobrecargar** secciones con "trash information": curar, no acumular.
- **No copiar literal** componentes de 21st.dev ni diseños de getdesign.md — usarlos
  como base adaptada a la marca.
- Si falta algo que solo el cliente puede resolver (plugin CLI, credenciales, assets),
  **frenar y avisar** antes de improvisar.

## 8. Enlaces
| Recurso | URL |
|---|---|
| Apple (base del sistema de diseño) | https://www.apple.com/la/iphone-18-pro/ |
| Instagram JOBS TECH | https://www.instagram.com/jobstech.mza/ |
| Google Maps | buscar "JOBS TECH - Servicio Tecnico iPhone, iPad y MacBook" (Mendoza, AR) |
| 21st.dev | https://21st.dev/ |
| getdesign.md | https://getdesign.md/ |
| awesome-design-md | https://github.com/voltagent/awesome-design-md |
| UI/UX Pro Max | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill |
| Impeccable (anti-slop) | https://impeccable.style/#slop |
| Taste Skill | https://github.com/leonxlnx/taste-skill |
