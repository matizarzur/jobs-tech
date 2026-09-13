/**
 * Prepara los logotipos que aporta el cliente para usarlos en la web.
 *
 * Vienen como PNG de 1080x1080, lettering blanco sobre fondo negro sólido, sin alfa.
 * Hace falta transparencia: en el nav el logo se apoya sobre vidrio esmerilado, y un
 * rectángulo negro opaco se vería como un parche.
 *
 * Técnica: alfa derivado de la LUMINANCIA, no relleno por inundación desde los bordes.
 * El relleno solo alcanza el fondo conectado, así que dejaba negras las contraformas
 * cerradas de la "o" y la "b" — visibles en cuanto el logo no está sobre negro puro.
 * La rampa de luminancia las resuelve sola, y es válida acá porque el arte es blanco
 * sobre negro: se midió que la luminancia mínima del anillo espectral es 29,7,
 * bastante por encima del techo de la rampa.
 *
 * El color se des-premultiplica contra negro, así el borde antialias recupera su
 * color real en vez de quedar oscurecido.
 *
 * Uso: node scripts/preparar-logos.mjs
 */
import sharp from 'sharp';
import { statSync } from 'node:fs';

// Rampa de alfa: por debajo de MIN es fondo, por encima de MAX es arte.
const LUM_MIN = 6;
const LUM_MAX = 26;

const LOGOS = [
  { origen: 'LOGO_ORIGINAL.png',               destino: 'public/img/logo.webp',      ancho: 1000 },
  { origen: 'JOBS, publicacion. original.png', destino: 'public/img/logo-shop.webp', ancho: 1000 },
];

async function transparentar(ruta) {
  const { data, info } = await sharp(ruta).ensureAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: C } = info;

  const rgba = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const p = i * C;
    const r = data[p], g = data[p + 1], b = data[p + 2];
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const a = Math.max(0, Math.min(1, (lum - LUM_MIN) / (LUM_MAX - LUM_MIN)));

    for (let c = 0; c < 3; c++) {
      // Des-premultiplicar contra negro: el borde recupera su color real.
      rgba[i * 4 + c] = a > 0.02
        ? Math.max(0, Math.min(255, Math.round(data[p + c] / a)))
        : 0;
    }
    rgba[i * 4 + 3] = Math.round(a * 255);
  }

  return sharp(rgba, { raw: { width: W, height: H, channels: 4 } });
}

for (const { origen, destino, ancho } of LOGOS) {
  const img = await transparentar(`assets/originales/${origen}`);
  await img
    .trim({ threshold: 1 })
    .resize({ width: ancho, withoutEnlargement: true })
    .webp({ quality: 92, effort: 6 })
    .toFile(destino);
  const m = await sharp(destino).metadata();
  const kb = (statSync(destino).size / 1024).toFixed(0);
  console.log(`${origen.padEnd(32)} -> ${destino.padEnd(28)} ${m.width}x${m.height}  ${kb} KB`);
}
