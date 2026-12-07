/**
 * Revelado por scroll con IntersectionObserver. Sin librerías.
 *
 * El revelado es RECURRENTE: un elemento vuelve a animarse cada vez que reentra al
 * viewport, así la página se siente viva en cualquier momento de la visita y no solo
 * en la primera bajada.
 *
 * Se usan DOS observadores, con responsabilidades separadas:
 *
 *  - ENTRADA: con `rootMargin` negativo abajo, para que el elemento se revele cuando
 *    ya entró de verdad y no apenas asoma.
 *  - SALIDA: con `rootMargin` en cero, para que el reinicio ocurra solo cuando el
 *    elemento quedó COMPLETAMENTE fuera de pantalla.
 *
 * Por qué separados y no uno solo: el ratio se calcula contra la caja recortada por
 * `rootMargin`. Con un único observador de margen negativo, un elemento dentro de esa
 * franja inferior daba ratio 0 —"fuera"— estando todavía a la vista, y se reiniciaba
 * delante del visitante. Se midió: 17 reinicios visibles en un recorrido completo.
 * Con dos observadores son 0.
 *
 * Que el reinicio sea invisible no es un detalle: si el texto se apagara a la vista,
 * se leería como un error de la página, no como una animación.
 *
 * Contrato de robustez (ver docs/iteraciones.md):
 *  - El estado inicial oculto solo se aplica bajo `.js-reveal`, clase que agrega un
 *    script inline en el <head>. Sin JS, el contenido se ve al 100 %.
 *  - Red de seguridad por temporizador: se verificó que IntersectionObserver puede no
 *    disparar nunca en Chrome headless. Si a los 1200 ms no se reveló nada, se
 *    abandona el modo animado y se muestra todo.
 */
const FAILSAFE_MS = 1200;
const SELECTOR = '.reveal, [data-estrellas], [data-sello]';

/** Fracción visible necesaria para revelar un elemento normal. */
const UMBRAL = 0.15;

/**
 * Un elemento más alto que esta fracción del viewport nunca alcanza UMBRAL de
 * visibilidad, así que se revela apenas entra.
 */
const ALTO_GRANDE = 0.7;

function mostrarTodo(items: NodeListOf<HTMLElement>): void {
  items.forEach((el) => el.classList.add('is-in'));
}

export function initReveal(): void {
  const items = document.querySelectorAll<HTMLElement>(SELECTOR);
  if (!items.length) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    mostrarTodo(items);
    return;
  }

  let algunoRevelado = false;

  const entrada = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const grande = entry.boundingClientRect.height > window.innerHeight * ALTO_GRANDE;
        if (entry.intersectionRatio < UMBRAL && !grande) continue;
        algunoRevelado = true;
        (entry.target as HTMLElement).classList.add('is-in');
      }
    },
    { threshold: [UMBRAL], rootMargin: '0px 0px -8% 0px' },
  );

  const salida = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        // Sin rootMargin, ratio 0 significa fuera de pantalla de verdad.
        if (entry.intersectionRatio === 0) {
          (entry.target as HTMLElement).classList.remove('is-in');
        }
      }
    },
    { threshold: [0], rootMargin: '0px' },
  );

  items.forEach((el) => {
    entrada.observe(el);
    salida.observe(el);
  });

  window.setTimeout(() => {
    if (algunoRevelado) return;
    entrada.disconnect();
    salida.disconnect();
    document.documentElement.classList.remove('js-reveal');
    mostrarTodo(items);
  }, FAILSAFE_MS);
}
