// ==========================================================
// Línea del tiempo: dibuja cada momento con sus polaroids
// ==========================================================
import { photo } from "../config.js";

export const photoButton = (id, i, list, title) => `
  <button class="polaroid" type="button" data-photo="${id}" aria-label="Ver foto ${i + 1} de «${title}» en grande">
    <img loading="lazy" src="${photo(id)}" alt="">
  </button>`;

const momentTemplate = (m) => `
  ${m.dividerBefore ? `<div class="timeline__divider reveal">${m.dividerBefore}</div>` : ""}
  <article class="moment${m.featured ? " moment--featured" : ""}">
    <span class="moment__dot" aria-hidden="true"></span>
    <div class="moment__card">
      <div class="moment__date">${m.date}</div>
      <h3 class="moment__title">${m.title}</h3>
      <p class="moment__text">${m.text}</p>
      <div class="moment__photos">${m.photos.map((id, i, list) => photoButton(id, i, list, m.title)).join("")}</div>
    </div>
  </article>`;

/** Pinta la línea del tiempo dentro del contenedor indicado. */
export function renderTimeline(container, moments) {
  container.innerHTML =
    '<span class="timeline__progress" aria-hidden="true"></span>' +
    moments.map(momentTemplate).join("");
}
