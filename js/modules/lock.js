// ==========================================================
// Bloqueo hasta el aniversario: la página se ve borrosa detrás
// de una cuenta regresiva y se abre sola cuando llega la fecha.
// Para verla antes (solo tú): agrega ?andre al final del link.
// shortcut: se puede saltar mirando el código o el repo; si hace falta de verdad, repo privado.
// ==========================================================
const pad = (n) => String(n).padStart(2, "0");

/** Devuelve true si el álbum sigue bloqueado. onLocked se llama al mostrar el bloqueo. */
export function initLock(unlockDate, { onLocked } = {}) {
  const lock = document.getElementById("lock");
  if (Date.now() >= unlockDate || new URLSearchParams(location.search).has("andre")) {
    lock.remove();
    return false;
  }

  const $ = (id) => document.getElementById(id);
  document.documentElement.classList.add("album-locked");
  lock.hidden = false;
  onLocked?.();

  const tick = () => {
    let s = Math.max(0, Math.floor((unlockDate - Date.now()) / 1000));
    if (s === 0) {
      clearInterval(timer);
      document.documentElement.classList.remove("album-locked");
      lock.classList.add("is-leaving");
      setTimeout(() => lock.remove(), 900);
      return;
    }
    $("lock-days").textContent = Math.floor(s / 86400); s %= 86400;
    $("lock-hours").textContent = pad(Math.floor(s / 3600));
    $("lock-minutes").textContent = pad(Math.floor((s % 3600) / 60));
    $("lock-seconds").textContent = pad(s % 60);
  };
  const timer = setInterval(tick, 1000);
  tick();
  return true;
}
