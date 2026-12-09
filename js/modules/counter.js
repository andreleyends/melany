// ==========================================================
// Contador en vivo: días, horas, minutos y segundos juntos.
// Con animación: los días suben desde 0 al llegar a la
// sección y los segundos "caen" en cada cambio.
// ==========================================================
import { animated, gsap } from "./motion.js";
import { monthsBetween, nextMonthiversary } from "./aniversario.js";

const pad = (n) => String(n).padStart(2, "0");
const meses = (m) => `${m} ${m === 1 ? "mes" : "meses"}`;

/** Texto del próximo aniversario, y aviso en la portada si es hoy. */
function showNextAnniversary(startDate) {
  const { months, days, isToday } = nextMonthiversary(startDate);
  document.getElementById("count-next").textContent = isToday
    ? `¡Hoy cumplimos ${meses(months)}!`
    : `Faltan ${days} ${days === 1 ? "día" : "días"} para nuestros ${meses(months)}`;
  const badge = document.getElementById("hero-badge");
  badge.hidden = !isToday;
  badge.textContent = `Hoy cumplimos ${meses(months)}`;
}

export function initCounter(startDate) {
  const el = {
    days:    document.getElementById("count-days"),
    hours:   document.getElementById("count-hours"),
    minutes: document.getElementById("count-minutes"),
    seconds: document.getElementById("count-seconds"),
    since:   document.getElementById("count-since"),
  };
  const sinceText = el.since.textContent;
  let countingUp = animated; // mientras sube, el tick no toca los días
  let totalDays = 0;

  const tick = () => {
    let s = Math.max(0, Math.floor((Date.now() - startDate) / 1000));
    totalDays = Math.floor(s / 86400); s %= 86400;
    if (!countingUp) el.days.textContent = totalDays;
    el.hours.textContent   = pad(Math.floor(s / 3600));
    el.minutes.textContent = pad(Math.floor((s % 3600) / 60));
    el.seconds.textContent = pad(s % 60);
    if (animated) gsap.fromTo(el.seconds, { yPercent: -45, opacity: 0.2 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: "power3.out" });

    const m = monthsBetween(startDate, new Date());
    if (m > 0) el.since.textContent = `${sinceText} · ${meses(m)} contigo`;
  };

  showNextAnniversary(startDate);
  setInterval(() => showNextAnniversary(startDate), 60_000); // por si pasa la medianoche con la página abierta

  tick();
  setInterval(tick, 1000);

  if (animated) {
    const value = { n: 0 };
    el.days.textContent = "0";
    gsap.to(value, {
      n: totalDays,
      duration: 2.2,
      ease: "power3.out",
      scrollTrigger: { trigger: el.days, start: "top 85%", once: true },
      onUpdate: () => { el.days.textContent = Math.round(value.n); },
      onComplete: () => { countingUp = false; },
    });
  }
}
