/**
 * Giro del anillo de la "o" atado al scroll.
 *
 * El anillo gira a medida que se desciende y el logotipo se desvanece cuando el hero
 * sale de pantalla. Conserva la paleta original: no se altera el tono, solo la
 * rotación, así que los colores del logo siguen siendo exactamente los de la marca.
 *
 * Por qué rotar funciona sin romper el recorte: la capa del anillo es una copia del
 * logo recortada con `clip-path: circle()` centrado en la "o", y el giro se aplica con
 * `transform-origin` en ese mismo centro. Como un anillo es rotacionalmente simétrico,
 * se mapea sobre sí mismo: el recorte queda alineado y solo se ve girar el color.
 *
 * Por qué JavaScript y no `animation-timeline` de CSS: el público de este negocio son
 * usuarios de Apple, muchos con equipos viejos (ver investigacion/1.3). Las animaciones
 * por scroll de CSS no tienen soporte parejo ahí. Esto son unas pocas líneas, corre en
 * rAF y solo mientras el hero está a la vista.
 */
const VUELTAS = 1;          // vueltas completas mientras el hero sale de pantalla
const INICIO_SALIDA = 0.55; // cuándo empieza a desvanecerse, en fracción del recorrido

export function initAnillo(): void {
  const logo = document.querySelector<HTMLElement>('[data-logo-animado]');
  if (!logo) return;

  /*
   * Las variables se escriben en el CONTENEDOR, no en el logo.
   * La animación de entrada del logo usa `fill: both`, así que al terminar deja fijada
   * `opacity: 1`, y una animación gana sobre una declaración normal: puesto el
   * desvanecido sobre el mismo elemento, nunca se aplicaba. En el contenedor no hay
   * animación que compita, y `--giro` igual baja por herencia hasta el anillo.
   */
  const destino = logo.closest<HTMLElement>('.marca-hero') ?? logo;
  const hero = logo.closest<HTMLElement>('.intro') ?? destino.parentElement;
  if (!hero) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let pendiente = false;
  let activo = true;

  const actualizar = () => {
    pendiente = false;
    const alto = hero.offsetHeight || window.innerHeight;
    const avance = Math.min(1, Math.max(0, window.scrollY / alto));

    const giro = avance * 360 * VUELTAS;

    // Desvanecido suave sobre el último tramo, con curva en S para que no corte.
    const t = Math.min(1, Math.max(0, (avance - INICIO_SALIDA) / (1 - INICIO_SALIDA)));
    const salida = 1 - t * t * (3 - 2 * t);

    destino.style.setProperty('--giro', `${giro.toFixed(2)}deg`);
    destino.style.setProperty('--salida', salida.toFixed(3));
  };

  const alScroll = () => {
    if (pendiente || !activo) return;
    pendiente = true;
    requestAnimationFrame(actualizar);
  };

  // Solo se escucha mientras el hero está a la vista: fuera de ahí no hay nada que mover.
  const io = new IntersectionObserver(([entrada]) => {
    activo = entrada.isIntersecting;
    if (activo) alScroll();
  }, { threshold: 0 });
  io.observe(hero);

  window.addEventListener('scroll', alScroll, { passive: true });
  window.addEventListener('resize', alScroll, { passive: true });
  actualizar();
}
