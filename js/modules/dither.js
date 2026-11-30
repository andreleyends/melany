// ==========================================================
// Dither: convierte una foto en puntitos de tres tonos
// (tinta, rosado y papel) con la matriz de Bayer, como las
// fotos de periódico o las pantallas antiguas.
// ==========================================================
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; // 4×4

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/**
 * Dibuja `img` en `canvas` con dither ordenado.
 * width: ancho en píxeles del dither (más chico = puntos más grandes).
 */
export function ditherInto(img, canvas, { width = 200, colors = ["#2b1318", "#c73659", "#fbe9e2"] } = {}) {
  const tones = colors.map(hex);
  const w = width;
  const h = Math.round((img.naturalHeight / img.naturalWidth) * w);
  canvas.width = w;
  canvas.height = h;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h);
  const px = data.data;
  const steps = tones.length - 1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const lum = (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255;
      const v = Math.min(0.999, lum * 1.08) * steps; // un poco más claro
      const base = Math.floor(v);
      const threshold = (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
      const [r, g, b] = tones[v - base > threshold ? base + 1 : base];
      px[i] = r; px[i + 1] = g; px[i + 2] = b;
    }
  }
  ctx.putImageData(data, 0, 0);
}
