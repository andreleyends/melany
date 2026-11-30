// ==========================================================
// Visor de fotos: abrir, cerrar, anterior/siguiente,
// teclado (← → Esc) y deslizar con el dedo
// ==========================================================
import { photo } from "../config.js";
import { animated, gsap, lockScroll, unlockScroll } from "./motion.js";

const SWIPE_THRESHOLD = 45; // píxeles mínimos para contar un deslizamiento

export function initLightbox(photos) {
  const box     = document.getElementById("lightbox");
  const img     = document.getElementById("lightbox-img");
  const counter = document.getElementById("lightbox-counter");
  const closeBtn = document.getElementById("lightbox-close");
  const page = [document.querySelector("header"), document.querySelector("main"), document.querySelector("footer")];
  let index = 0;
  let opener = null; // botón que abrió el visor, para devolverle el foco

  const show = (i, dir = 0) => {
    index = (i + photos.length) % photos.length;
    img.src = photo(photos[index]);
    img.alt = `Foto ${index + 1} de ${photos.length}`;
    counter.textContent = `${index + 1} / ${photos.length}`;
    if (animated && dir) {
      gsap.fromTo(img, { x: dir * 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: "expo.out" });
    }
  };

  const open = (id, trigger) => {
    opener = trigger;
    show(Math.max(0, photos.indexOf(id)));
    box.classList.add("is-open");
    page.forEach((el) => { el.inert = true; });
    lockScroll();
    closeBtn.focus();
    if (animated) {
      gsap.fromTo(box, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" });
      gsap.fromTo(img, { scale: 0.98, y: 16, opacity: 0 }, { scale: 1, y: 0, opacity: 1, duration: 0.45, ease: "expo.out" });
    }
  };

  const close = () => {
    const done = () => {
      box.classList.remove("is-open");
      page.forEach((el) => { el.inert = false; });
      unlockScroll();
      opener?.focus({ preventScroll: true });
    };
    if (animated) {
      gsap.to(img, { scale: 0.99, duration: 0.15, ease: "power2.out" });
      gsap.to(box, { opacity: 0, duration: 0.15, ease: "power2.out", onComplete: done });
    }
    else done();
  };

  const prev = () => show(index - 1, -1);
  const next = () => show(index + 1, 1);

  // Cualquier botón con data-photo abre el visor
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-photo]");
    if (trigger) open(trigger.dataset.photo, trigger);
  });

  closeBtn.addEventListener("click", close);
  document.getElementById("lightbox-prev").addEventListener("click", prev);
  document.getElementById("lightbox-next").addEventListener("click", next);
  box.addEventListener("click", (e) => { if (e.target === box) close(); });

  document.addEventListener("keydown", (e) => {
    if (!box.classList.contains("is-open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
  });

  let startX = null;
  box.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > SWIPE_THRESHOLD) (dx < 0 ? next : prev)();
    startX = null;
  });
}
