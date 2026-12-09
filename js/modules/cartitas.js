// ==========================================================
// Cartitas "Ábrela cuando…": el sobre se abre, sale el papel
// y la carta aparece en grande, línea por línea. Las que ya
// leyó quedan abiertas (se recuerda en este celular).
// ==========================================================
import { animated, gsap, SplitText, lockScroll, unlockScroll } from "./motion.js";

const KEY = "cartitas-leidas";
const SEAL = `<svg class="note__seal" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#fff4f2"/><path d="M12 18s-5.5-3.4-5.5-7.2A3 3 0 0 1 12 9a3 3 0 0 1 5.5 1.8C17.5 14.6 12 18 12 18z" fill="#c73659"/></svg>`;

const loadRead = () => {
  try { return new Set(JSON.parse(localStorage.getItem(KEY)) || []); } catch { return new Set(); }
};

const label = (c, isRead) => `Ábrela cuando ${c.cuando}${isRead ? " (ya la leíste)" : ""}`;

export function initCartitas(cartitas) {
  const grid   = document.getElementById("notes");
  const dialog = document.getElementById("note-dialog");
  const sheet  = dialog.querySelector(".note-sheet");
  const veil   = dialog.querySelector(".note-dialog__veil");
  const body   = dialog.querySelector(".note-sheet__body");
  const read   = loadRead();
  let current = null;
  let closing = false;
  let split = null;

  grid.innerHTML = cartitas.map((c, i) => `
    <button class="note${read.has(c.cuando) ? " is-read" : ""}" type="button" data-i="${i}" aria-label="${label(c, read.has(c.cuando))}">
      <span class="note__back"></span>
      <span class="note__paper"></span>
      <span class="note__front"><span class="note__when">Ábrela cuando…</span><span class="note__what">${c.cuando}</span></span>
      <span class="note__flap"></span>
      ${SEAL}
    </button>`).join("");

  const showLetter = () => {
    dialog.showModal();
    lockScroll();
    sheet.scrollTop = 0;
    if (!animated) return;
    split?.revert();
    split = SplitText.create(body.querySelectorAll("p"), { type: "lines", mask: "lines" });
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .fromTo(veil, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.out" }, 0)
      .fromTo(sheet, { y: 140, rotation: -5, scale: 0.9, opacity: 0 }, { y: 0, rotation: -0.8, scale: 1, opacity: 1, duration: 1 }, 0.05)
      .from(split.lines, { yPercent: 100, duration: 0.8, stagger: 0.06 }, 0.4)
      .from(sheet.querySelector(".note-sheet__sign"), { opacity: 0, y: 12, duration: 0.6 }, "-=0.45");
  };

  const open = (btn) => {
    const c = cartitas[btn.dataset.i];
    current = btn;
    dialog.querySelector(".note-sheet__what").textContent = c.cuando;
    body.innerHTML = c.texto.map((p) => `<p>${p}</p>`).join("");
    btn.classList.add("is-open");
    // primero se abre el sobre (transición CSS), luego sale la carta
    if (animated) gsap.delayedCall(0.6, showLetter);
    else showLetter();
  };

  const close = () => {
    if (closing || !dialog.open) return;
    closing = true;
    const done = () => {
      dialog.close();
      unlockScroll();
      const c = cartitas[current.dataset.i];
      read.add(c.cuando);
      try { localStorage.setItem(KEY, JSON.stringify([...read])); } catch {}
      current.classList.remove("is-open");
      current.classList.add("is-read");
      current.setAttribute("aria-label", label(c, true));
      current.focus({ preventScroll: true });
      closing = false;
    };
    if (!animated) return done();
    gsap.timeline({ onComplete: done })
      .to(sheet, { y: 90, rotation: 3, opacity: 0, duration: 0.4, ease: "power2.in" })
      .to(veil, { opacity: 0, duration: 0.3, ease: "power2.out" }, "-=0.2");
  };

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest(".note");
    if (btn && !dialog.open) open(btn);
  });
  dialog.querySelector(".note-sheet__close").addEventListener("click", close);
  veil.addEventListener("click", close);
  dialog.addEventListener("cancel", (e) => { e.preventDefault(); close(); }); // Esc con animación

  if (animated) {
    gsap.from(grid.children, {
      y: 70, opacity: 0, rotation: (i) => (i % 2 ? 8 : -8), duration: 1, ease: "expo.out", stagger: 0.08,
      scrollTrigger: { trigger: grid, start: "top 82%", once: true },
    });
  }
}
