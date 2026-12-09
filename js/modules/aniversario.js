// ==========================================================
// Cálculo del próximo "mesiversario" (cada día 20).
// Sin dependencias para poder probarlo aparte.
// ==========================================================

/** Meses completos entre dos fechas. */
export function monthsBetween(start, now) {
  let months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
  if (now.getDate() < start.getDate()) months--;
  return Math.max(0, months);
}

/**
 * { months, days, isToday }: si hoy es el día, months = los que cumplimos hoy;
 * si no, months = los que vamos a cumplir y days = cuántos días faltan.
 */
export function nextMonthiversary(start, now = new Date()) {
  const done = monthsBetween(start, now);
  if (done > 0 && now.getDate() === start.getDate()) return { months: done, days: 0, isToday: true };
  const next = new Date(start);
  next.setMonth(start.getMonth() + done + 1);
  const day = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return { months: done + 1, days: Math.round((day(next) - day(now)) / 864e5), isToday: false };
}
