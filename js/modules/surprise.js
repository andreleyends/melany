// ==========================================================
// Sorpresa final: botón magnético, explosión de corazones,
// mensaje secreto y lluvia de corazones
// ==========================================================
import { animated, gsap, SplitText, ScrollTrigger } from "./motion.js";

const HEART_COUNT = 40;
const BURST_COUNT = 26;
const HEART_PATH = "M12 21s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 8.3a4.2 4.2 0 0 1 7.5 2.5C19.5 16.4 12 21 12 21z";

const random = (min, max) => min + Math.random() * (max - min);
const heartSvg = (size) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="hsl(${random(340, 365)}, 80%, ${random(55, 70)}%)"><path d="${HEART_PATH}"/></svg>`;

function createHeart() {
  const heart = document.createElement("div");
  heart.className = "falling-heart";
  heart.style.left = `${random(0, 100)}vw`;
  heart.style.animationDuration = `${random(3, 6)}s`;
  heart.style.animationDelay = `${random(0.4, 2)}s`;
  heart.style.setProperty("--rotation", `${random(-180, 180)}deg`);
  heart.innerHTML = heartSvg(random(14, 36));
  document.body.appendChild(heart);
  setTimeout(() => heart.remove(), 9000);
}

/** Corazones que salen disparados desde el botón y luego caen. */
function burstFrom(button) {
  const r = button.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;

  for (let i = 0; i < BURST_COUNT; i++) {
    const heart = document.createElement("div");
    heart.className = "burst-heart";
    heart.style.left = `${cx}px`;
    heart.style.top = `${cy}px`;
    heart.innerHTML = heartSvg(24);
    document.body.appendChild(heart);

    const angle = random(-Math.PI * 0.95, -Math.PI * 0.05); // hacia arriba
    const dist = random(110, 300);
    gsap.timeline({ onComplete: () => heart.remove() })
      .fromTo(heart, { scale: 0, x: 0, y: 0 }, {
        scale: random(0.6, 1.4),
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        rotation: random(-70, 70),
        duration: random(0.6, 0.9),
        ease: "power3.out",
      })
      .to(heart, { y: `+=${innerHeight * 0.7}`, opacity: 0, duration: random(1.3, 2.2), ease: "power2.in" });
  }
}

/** El botón se acerca al cursor cuando pasa cerca. */
function makeMagnetic(zone, button) {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const xTo = gsap.quickTo(button, "x", { duration: 0.6, ease: "power3.out" });
  const yTo = gsap.quickTo(button, "y", { duration: 0.6, ease: "power3.out" });

  zone.addEventListener("pointermove", (e) => {
    const r = zone.getBoundingClientRect();
    xTo((e.clientX - (r.left + r.width / 2)) * 0.35);
    yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
  });
  zone.addEventListener("pointerleave", () => {
    gsap.to(button, { x: 0, y: 0, duration: 1, ease: "elastic.out(1, 0.35)" });
  });
}

export function initSurprise() {
  const button = document.getElementById("reveal-btn");
  const secret = document.getElementById("secret");
  const label  = button.querySelector("span");

  if (animated) makeMagnetic(button.parentElement, button);

  button.addEventListener("click", () => {
    const first = !secret.classList.contains("is-open");
    secret.classList.add("is-open");
    label.textContent = "Te quiero mucho";

    if (!animated) return;
    burstFrom(button);
    gsap.fromTo(button, { scale: 0.9 }, { scale: 1, duration: 0.8, ease: "elastic.out(1, 0.4)" });
    for (let i = 0; i < HEART_COUNT; i++) createHeart();

    if (first) {
      const title = SplitText.create(secret.querySelector(".secret__title"), { type: "words", mask: "words" });
      gsap.timeline({ defaults: { ease: "expo.out" } })
        .from(secret, { y: 50, opacity: 0, scale: 0.96, duration: 1.1 })
        .from(title.words, { yPercent: 110, duration: 1, stagger: 0.07 }, "-=0.8")
        .from(secret.querySelectorAll("p"), { y: 20, opacity: 0, duration: 0.9, stagger: 0.12 }, "-=0.7");
      ScrollTrigger.refresh();
    }
  });
}
