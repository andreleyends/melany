// ==========================================================
// Motor de animación: GSAP + ScrollTrigger + SplitText y
// scroll suave con Lenis. Si GSAP no cargó o la persona
// prefiere menos movimiento, todo queda quieto y visible.
// ==========================================================
const { gsap, ScrollTrigger, SplitText, Lenis } = window;

const prefersReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/** true cuando hay que animar. */
export const animated = Boolean(gsap && ScrollTrigger && SplitText) && !prefersReduced;

export { gsap, ScrollTrigger, SplitText };

document.documentElement.classList.toggle("no-motion", !animated);
if (animated) gsap.registerPlugin(ScrollTrigger, SplitText);

let lenis = null;

/** Activa el scroll suave y los enlaces internos (#seccion). */
export function initSmoothScroll() {
  if (animated && Lenis) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    scrollToEl(target);
  });
}

export function scrollToEl(el, offset = 0) {
  if (lenis) lenis.scrollTo(el, { offset, duration: 1.4 });
  else el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
}

/** Bloquea el scroll (bienvenida, visor de fotos). */
export function lockScroll() {
  document.body.classList.add("is-locked");
  lenis?.stop();
}

export function unlockScroll() {
  document.body.classList.remove("is-locked");
  lenis?.start();
}
