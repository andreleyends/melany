// ==========================================================
// Punto de entrada: arma la página y activa cada sección
// ==========================================================
import { START_DATE, UNLOCK_DATE } from "./config.js";
import { initLock } from "./modules/lock.js";
import { MOMENTS, GALLERY, MOLLY } from "./data/recuerdos.js";
import { SONGS } from "./data/canciones.js";
import { CARTITAS } from "./data/cartitas.js";
import { initSmoothScroll } from "./modules/motion.js";
import { initAnimations, playHeroIntro } from "./modules/animations.js";
import { createPlayer } from "./modules/player.js";
import { initWelcome } from "./modules/welcome.js";
import { renderTimeline, photoButton } from "./modules/timeline.js";
import { renderGallery } from "./modules/gallery.js";
import { initLightbox } from "./modules/lightbox.js";
import { initLetter } from "./modules/letter.js";
import { initCounter } from "./modules/counter.js";
import { initMap } from "./modules/mapa.js";
import { initCartitas } from "./modules/cartitas.js";

initSmoothScroll();

// Música: primero elige canción, luego aparece la isla flotante
const player = createPlayer(SONGS);
initWelcome(SONGS, player, { onLeave: playHeroIntro });

renderTimeline(document.getElementById("timeline"), MOMENTS);
renderGallery(document.getElementById("gallery"), GALLERY);
document.getElementById("molly-photos").innerHTML = MOLLY.map((id, i) => photoButton(id, i, MOLLY, "Molly")).join("");

initMap(MOMENTS);
initCartitas(CARTITAS);
initLightbox(GALLERY);
initLetter();
initCounter(START_DATE);
initAnimations(); // al final, para que incluya lo que se acaba de dibujar

// Bloqueado hasta el aniversario: la portada se anima borrosa detrás del contador
initLock(UNLOCK_DATE, { onLocked: playHeroIntro });

// Permite instalarla como app (ver sw.js: siempre busca la versión más nueva)
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
