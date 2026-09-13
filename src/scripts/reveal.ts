/**
 * Revelado por scroll con IntersectionObserver. Sin librerías.
 *
 * Contrato de robustez (ver docs/iteraciones.md, iteración 2):
 *  - El estado atenuado solo se aplica bajo `.js-reveal`, que agrega un script inline
 *    en el <head>. Sin JS, el contenido se ve al 100 %.
 *  - Hay una red de seguridad por temporizador: se verificó en Chrome headless que
 *    IntersectionObserver puede no disparar nunca. Si a los 1200 ms no se reveló nada,
 *    se abandona el modo animado y se muestra todo.
 *  - Cada elemento se deja de observar al revelarse: sin trabajo residual en scroll.
 */
const FAILSAFE_MS = 1200;

function mostrarTodo(items: NodeListOf<HTMLElement>): void {
  items.forEach((el) => el.classList.add('is-in'));
}

export function initReveal(): void {
  const items = document.querySelectorAll<HTMLElement>('.reveal');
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
    { rootMargin: '0px 0px -12% 0px', threshold: 0.1 },
  );

  items.forEach((el) => io.observe(el));

  // Si el observer no dio señales de vida, no dejar el contenido atenuado.
  window.setTimeout(() => {
    if (algunoRevelado) return;
    io.disconnect();
    document.documentElement.classList.remove('js-reveal');
    mostrarTodo(items);
  }, FAILSAFE_MS);
}
