// ==========================================================
// Carta: se abre la solapa, asoma el papel y aparece la
// carta línea por línea
// ==========================================================
import { animated, gsap, ScrollTrigger, SplitText, scrollToEl } from "./motion.js";

const FLAP_ANIMATION_MS = 650;

function showLetter(letter) {
  letter.classList.add("is-open");
  letter.focus({ preventScroll: true });
  if (!animated) return;

  const split = SplitText.create(letter.querySelectorAll("p"), { type: "lines", mask: "lines" });
  gsap.timeline({ defaults: { ease: "expo.out" } })
    .from(letter, { y: 80, opacity: 0, rotation: -3, duration: 1.2 })
    .from(split.lines, { yPercent: 100, duration: 1, stagger: 0.05 }, "-=0.8");
  ScrollTrigger.refresh();
}

export function initLetter() {
  const envelope = document.getElementById("envelope");
  const letter   = document.getElementById("letter");
  const $ = (sel) => envelope.querySelector(sel);

  envelope.addEventListener("click", () => {
    if (envelope.dataset.opened) return;
    envelope.dataset.opened = "1";

    const finish = () => {
      envelope.hidden = true;
      showLetter(letter);
      scrollToEl(letter, -60);
    };

    if (!animated) {
      envelope.classList.add("is-open");
      setTimeout(finish, FLAP_ANIMATION_MS);
      return;
    }

    gsap.timeline({ onComplete: finish })
      .to([$(".envelope__seal"), $(".envelope__hint")], { opacity: 0, scale: 0.6, duration: 0.3 })
      .to($(".envelope__flap"), { scaleY: -1, duration: 0.7, ease: "power2.inOut" }, 0.1)
      .set($(".envelope__flap"), { zIndex: 0 }, 0.45)
      .to($(".envelope__paper"), { yPercent: -55, duration: 0.8, ease: "power3.out" }, 0.6)
      .to(envelope, { y: 40, scale: 0.9, opacity: 0, duration: 0.5, ease: "power2.in" }, "+=0.25");
  });
}
