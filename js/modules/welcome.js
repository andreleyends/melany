// ==========================================================
// Pantalla de bienvenida: ella elige una canción para empezar.
// Ese toque es el que permite al navegador reproducir el audio.
// Al irse, la pantalla sube como un telón y arranca la portada.
// ==========================================================
import { photo } from "../config.js";
import { animated, gsap, SplitText, lockScroll, unlockScroll } from "./motion.js";

const FADE_MS = 700;

async function playEntrance(screen) {
  await document.fonts.ready;
  const title = SplitText.create(screen.querySelector(".welcome__title"), { type: "chars", mask: "chars" });
  gsap.timeline({ defaults: { ease: "expo.out" } })
    .from(screen.querySelector(".welcome__heart"), { scale: 0, duration: 1, ease: "back.out(3)" })
    .from(title.chars, { yPercent: 110, duration: 1, stagger: 0.035 }, "-=0.7")
    .from(screen.querySelectorAll(".welcome__sub, .welcome__song, .welcome__note"), {
      y: 30, opacity: 0, duration: 0.9, stagger: 0.08,
    }, "-=0.7");
}

export function initWelcome(songs, player, { onLeave } = {}) {
  const screen = document.getElementById("welcome");
  const list   = document.getElementById("welcome-songs");

  lockScroll();

  list.innerHTML = songs.map((s, i) => `
    <button class="welcome__song" type="button" data-index="${i}" style="--i:${i}">
      <img src="${photo(s.cover)}" alt="">
      <span class="welcome__song-text"><b>${s.title}</b><small>${s.artist}</small></span>
      <span class="welcome__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg></span>
    </button>`).join("");

  if (animated) playEntrance(screen);
  screen.tabIndex = -1;
  screen.focus({ preventScroll: true });
  document.querySelectorAll("header, main, footer").forEach((el) => { el.inert = true; });

  list.addEventListener("click", (e) => {
    const btn = e.target.closest(".welcome__song");
    if (!btn || screen.dataset.leaving) return;
    screen.dataset.leaving = "1";

    player.start(Number(btn.dataset.index));

    const done = () => {
      screen.hidden = true;
      unlockScroll();
    };
    document.querySelectorAll("header, main, footer").forEach((el) => { el.inert = false; });

    if (!animated) {
      screen.classList.add("is-leaving");
      setTimeout(done, FADE_MS);
      onLeave?.();
      return;
    }

    gsap.timeline({ onComplete: done })
      .to(btn, { scale: 0.96, duration: 0.15 })
      .to(screen.querySelector(".welcome__inner"), { y: -40, opacity: 0, duration: 0.6, ease: "power3.in" })
      .to(screen, { yPercent: -100, duration: 1.1, ease: "expo.inOut" }, "-=0.2")
      .call(() => onLeave?.(), null, "-=0.6");
  });
}
