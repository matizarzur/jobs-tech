/**
 * Revelado por scroll con IntersectionObserver. Sin librerías.
 *
 * Contrato de robustez (ver docs/iteraciones.md, iteración 2):
 *  - El estado inicial oculto solo se aplica bajo `.js-reveal`, clase que agrega un
 *    script inline en el <head>. Sin JS, el contenido se ve al 100 %.
 *  - Red de seguridad por temporizador: se verificó que IntersectionObserver puede no
 *    disparar nunca en Chrome headless. Si a los 1200 ms no se reveló nada, se
 *    abandona el modo animado y se muestra todo.
 *  - Cada elemento se deja de observar al revelarse: sin trabajo residual en scroll.
 */
const FAILSAFE_MS = 1200;
const SELECTOR = '.reveal, [data-estrellas]';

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

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        algunoRevelado = true;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.12 },
  );

  items.forEach((el) => io.observe(el));

  window.setTimeout(() => {
    if (algunoRevelado) return;
    io.disconnect();
    document.documentElement.classList.remove('js-reveal');
    mostrarTodo(items);
  }, FAILSAFE_MS);
}
