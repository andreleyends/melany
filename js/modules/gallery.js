// ==========================================================
// Galería: columnas de fotos que se mueven a distinta
// velocidad al hacer scroll (parallax)
// ==========================================================
import { photo } from "../config.js";
import { animated, gsap } from "./motion.js";

const WIDE = matchMedia("(min-width: 760px)");
/** Cuánto sube cada columna (px) mientras cruzas la galería. */
const SPEEDS = { 3: [40, -80, 0], 2: [30, -50] };

/** Formatos que se repiten en cada columna (desfasados) para que todas midan igual. */
const RATIOS = ["4 / 5", "1 / 1", "3 / 4", "4 / 3"];

const item = (id, ratio, n, total) => `
  <button class="gallery__item" type="button" data-photo="${id}" aria-label="Ver foto ${n} de ${total} en grande" style="aspect-ratio:${ratio}">
    <img loading="lazy" src="${photo(id)}" alt="">
  </button>`;

/** Pinta la galería dentro del contenedor indicado. */
export function renderGallery(container, photos) {
  let tweens = [];

  const draw = () => {
    const count = WIDE.matches ? 3 : 2;
    const cols = Array.from({ length: count }, () => []);
    photos.forEach((id, i) => cols[i % count].push(id));

    container.style.setProperty("--cols", count);
    container.innerHTML = cols
      .map((ids, c) => `<div class="gallery__col">${
        ids.map((id, r) => item(id, RATIOS[(r + c) % RATIOS.length], r * count + c + 1, photos.length)).join("")}</div>`)
      .join("");

    if (!animated) return;
    tweens.forEach((t) => t.scrollTrigger?.kill() || t.kill());
    tweens = [...container.children].map((col, i) =>
      gsap.fromTo(col, { y: -SPEEDS[count][i] }, {
        y: SPEEDS[count][i],
        ease: "none",
        scrollTrigger: { trigger: container, start: "top bottom", end: "bottom top", scrub: true },
      }));
  };

  draw();
  WIDE.addEventListener("change", draw);
}
