// ==========================================================
// Mapa ilustrado de nuestros lugares: un camino que se dibuja
// al bajar, con un corazón por cada lugar. Al tocar uno se ve
// su foto. No es un mapa real: los lugares van en orden de fecha.
// ==========================================================
import { photoButton } from "./timeline.js";
import { animated, gsap, ScrollTrigger } from "./motion.js";

// Dos dibujos: ancho (computadora) y alto (celular)
// WOBBLE: pequeñas variaciones para que el camino no parezca una onda perfecta
const WOBBLE = [0, 30, -20, 15, 35, -10, 20, -25];
const LAYOUTS = {
  wide: { w: 1000, h: 560, at: (t, i) => [80 + 840 * t, (i % 2 ? 385 : 185) + WOBBLE[i % 8]] },
  tall: { w: 400, h: 1000, at: (t, i) => [(i % 2 ? 275 : 125) + WOBBLE[i % 8], 70 + 830 * t] },
};

const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 8.3a4.2 4.2 0 0 1 7.5 2.5C19.5 16.4 12 21 12 21z"/></svg>';
const COMPASS = '<svg class="map__compass" viewBox="0 0 40 48" aria-hidden="true"><text x="20" y="9">N</text><circle cx="20" cy="29" r="15"/><path d="M20 15l4 14-4 14-4-14z"/></svg>';

/** Curva suave que pasa por todos los puntos (Catmull-Rom → Bézier). */
function curve(p) {
  let d = `M${p[0]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, e] = [p[i - 1] || p[i], p[i], p[i + 1], p[i + 2] || p[i + 1]];
    d += ` C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c}`;
  }
  return d;
}

export function initMap(moments) {
  const places = moments.filter((m) => m.place);
  const map  = document.getElementById("map");
  const card = document.getElementById("map-card");
  const wide = matchMedia("(min-width: 760px)");
  let selected = 0;
  let tl = null;

  const select = (i, animate = true) => {
    selected = i;
    const p = places[i];
    map.querySelectorAll(".pin").forEach((b, j) => b.setAttribute("aria-pressed", String(j === i)));
    card.innerHTML = `
      ${photoButton(p.photos[0], 0, p.photos, p.title)}
      <div class="map-card__text">
        <p class="map-card__date">${p.date}</p>
        <h3 class="map-card__place">${p.place}</h3>
        <p class="map-card__title">${p.title}</p>
      </div>`;
    if (animated && animate) {
      gsap.from(card.querySelector(".polaroid"), { rotation: -10, y: 30, opacity: 0, duration: 0.8, ease: "expo.out" });
      gsap.from(card.querySelectorAll(".map-card__text > *"), { y: 14, opacity: 0, duration: 0.6, ease: "expo.out", stagger: 0.06, delay: 0.08 });
    }
  };

  const render = () => {
    const L = wide.matches ? LAYOUTS.wide : LAYOUTS.tall;
    const last = places.length - 1;
    const pts = places.map((_, i) => L.at(i / last, i));
    const d = curve(pts);
    map.style.aspectRatio = `${L.w} / ${L.h}`;
    map.innerHTML = `
      <svg class="map__art" viewBox="0 0 ${L.w} ${L.h}" aria-hidden="true">
        <path class="map__route" d="${d}"/>
        <path class="map__trail" d="${d}" pathLength="1"/>
      </svg>
      ${COMPASS}
      ${places.map((p, i) => {
        const [x, y] = pts[i];
        const cls = [wide.matches && y < L.h / 2 && "pin--above", wide.matches && i === 0 && "pin--start", wide.matches && i === last && "pin--end"].filter(Boolean).join(" ");
        return `<button class="pin ${cls}" type="button" data-i="${i}" aria-pressed="false" style="left:${(x / L.w) * 100}%;top:${(y / L.h) * 100}%">
          <span class="pin__heart">${HEART}</span>
          <span class="pin__label"><small>${p.date}</small>${p.place}</span>
        </button>`;
      }).join("")}`;

    tl?.scrollTrigger?.kill();
    tl?.kill();
    if (animated) {
      // el camino se dibuja al bajar y cada corazón aparece cuando el camino llega a él
      tl = gsap.timeline({ scrollTrigger: { trigger: map, start: "top 75%", end: "bottom 85%", scrub: 0.6 } })
        .fromTo(map.querySelector(".map__trail"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, ease: "none" }, 0);
      map.querySelectorAll(".pin").forEach((pin, i) => {
        tl.from(pin, { scale: 0, opacity: 0, duration: 0.06, ease: "back.out(3)" }, (i / last) * 0.94);
      });
    }
    select(selected, false);
  };

  map.addEventListener("click", (e) => {
    const pin = e.target.closest(".pin");
    if (pin && +pin.dataset.i !== selected) select(+pin.dataset.i);
  });
  wide.addEventListener("change", () => { render(); if (animated) ScrollTrigger.refresh(); });
  render();
}
