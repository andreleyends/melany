// ==========================================================
// Animaciones de scroll de cada sección (estilo GSAP):
// - Portada: polaroids que caen y se separan al bajar
// - Frase: las palabras se encienden una a una
// - Títulos: aparecen palabra por palabra
// - Línea del tiempo: la línea se llena y las fotos "caen"
// - Día especial: las fotos salen de un montón y se abren
// ==========================================================
import { animated, gsap, ScrollTrigger, SplitText } from "./motion.js";
import { ditherInto } from "./dither.js";

const random = gsap ? gsap.utils.random : () => 0;

let heroIntro = null;
let heroPending = false;

/** Llamado por la bienvenida cuando se va: arranca la portada. */
export function playHeroIntro() {
  if (!animated) return;
  if (heroIntro) heroIntro.play();
  else heroPending = true;
}

function buildHeroIntro() {
  const title = SplitText.create(".hero__title", { type: "words,chars", mask: "words" });

  heroIntro = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } })
    .from(".hero__stack .polaroid", {
      y: () => -innerHeight * 0.9,
      rotation: () => random(-35, 35),
      opacity: 0,
      duration: 1.5,
      stagger: 0.16,
      ease: "back.out(1.2)",
    })
    .from(title.chars, { yPercent: 110, duration: 1.2, stagger: 0.025 }, "-=1.1")
    .from([".hero__badge", ".hero__for", ".hero .btn", ".hero__scroll"], { y: 24, opacity: 0, duration: 1, stagger: 0.12 }, "-=0.9");

  if (heroPending) heroIntro.play();

  // Al bajar, las polaroids se abren hacia los lados y suben a distintas velocidades
  gsap.to(".hero__stack .polaroid", {
    xPercent: (i) => [-28, 28, 0][i],
    yPercent: (i) => [-45, -70, -20][i],
    scale: (i) => [0.92, 0.92, 1.06][i],
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });
}

function buildIntroWords() {
  const split = SplitText.create("#intro-text", { type: "words" });
  gsap.fromTo(split.words, { opacity: 0.14 }, {
    opacity: 1,
    stagger: 0.1,
    ease: "none",
    scrollTrigger: { trigger: ".intro", start: "top 70%", end: "bottom 80%", scrub: true },
  });
  gsap.from(".intro__kicker", {
    y: 20, opacity: 0, duration: 1, ease: "expo.out",
    scrollTrigger: { trigger: ".intro", start: "top 75%", once: true },
  });
  buildDevelop();
}

/** La foto empieza en puntitos y se revela a color de abajo hacia arriba. */
async function buildDevelop() {
  const figure = document.getElementById("develop");
  if (!figure) return;
  const img = figure.querySelector("img");
  const canvas = figure.querySelector("canvas");
  await img.decode().catch(() => {});
  if (!img.naturalWidth) return;
  ditherInto(img, canvas);

  const trigger = { trigger: ".intro", start: "top 45%", end: "bottom 70%", scrub: true };
  gsap.fromTo(canvas, { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 100% 0%)", ease: "none", scrollTrigger: trigger });
  gsap.fromTo(img, { scale: 1.12 }, { scale: 1, ease: "none", scrollTrigger: trigger });
}

function buildTitles() {
  document.querySelectorAll(".section-title").forEach((title) => {
    const split = SplitText.create(title, { type: "words", mask: "words" });
    gsap.from(split.words, {
      yPercent: 110,
      duration: 1.2,
      stagger: 0.08,
      ease: "expo.out",
      scrollTrigger: { trigger: title, start: "top 85%", once: true },
    });
  });

  document.querySelectorAll(".reveal").forEach((el) => {
    gsap.from(el, {
      y: 30, opacity: 0, duration: 1.1, ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
    });
  });
}

function buildTimeline() {
  // Línea que se llena según avanzas
  gsap.to(".timeline__progress", {
    scaleY: 1,
    ease: "none",
    scrollTrigger: { trigger: "#timeline", start: "top 60%", end: "bottom 60%", scrub: 0.5 },
  });

  document.querySelectorAll(".moment").forEach((moment) => {
    const featured = moment.classList.contains("moment--featured");
    const tl = gsap.timeline({
      defaults: { ease: "expo.out" },
      scrollTrigger: { trigger: moment, start: "top 78%", once: true },
    });
    tl.from(moment.querySelector(".moment__dot"), { scale: 0, duration: 0.8, ease: "back.out(3)" })
      .from(moment.querySelectorAll(".moment__date, .moment__title, .moment__text"), {
        y: 34, opacity: 0, duration: 1, stagger: 0.08,
      }, "-=0.6");

    if (!featured) {
      tl.from(moment.querySelectorAll(".polaroid"), {
        y: -70,
        rotation: () => random(-22, 22),
        opacity: 0,
        duration: 1.1,
        stagger: 0.12,
        ease: "back.out(1.4)",
      }, "-=0.8");
    }
  });

  // Día especial: las fotos empiezan apiladas en el centro y se abren al bajar
  const featured = document.querySelector(".moment--featured .moment__photos");
  if (!featured) return;
  const centre = (el) => ({ x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2 });

  gsap.from(featured.querySelectorAll(".polaroid"), {
    x: (i, el) => centre(featured).x - centre(el).x,
    y: (i, el) => centre(featured).y - centre(el).y,
    rotation: (i) => (i % 2 ? 1 : -1) * (6 + i * 3),
    scale: 0.85,
    ease: "power2.out",
    stagger: 0.04,
    scrollTrigger: {
      trigger: featured,
      start: "top 85%",
      end: "center 45%",
      scrub: 1,
      invalidateOnRefresh: true,
    },
  });
}

/** Arma todas las animaciones (después de cargar las fuentes). */
export async function initAnimations() {
  if (!animated) return;
  await document.fonts.ready;

  buildHeroIntro();
  buildIntroWords();
  buildTitles();
  buildTimeline();

  // Las fotos que cargan tarde cambian alturas: recalcular posiciones
  let timer;
  document.addEventListener("load", (e) => {
    if (e.target.tagName !== "IMG") return;
    clearTimeout(timer);
    timer = setTimeout(() => ScrollTrigger.refresh(), 200);
  }, true);
  ScrollTrigger.refresh();
}
