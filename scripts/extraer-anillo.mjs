/**
 * Extrae el anillo espectral de la "o" a su propio asset transparente.
 *
 * Por qué hace falta: la capa que gira era una copia del logotipo entero recortada con
 * un círculo. Al medir se vio que **el trazo de la "J" está a 74 px del centro del
 * anillo, y el anillo llega a ~80 px**: se solapan radialmente, así que no existe
 * ningún círculo que contenga el anillo y excluya la letra. Al girar, la "J" y la "b"
 * entraban al recorte y ensuciaban la marca.
 *
 * Con un asset que contiene únicamente los píxeles del anillo, girar es seguro por
 * construcción: las letras no están en la imagen.
 *
 * El anillo se aísla por SATURACIÓN: es lo único cromático del logotipo, el resto es
 * blanco o negro. Se conserva un borde suave para que no quede aserrado.
 *
 * Se emiten DOS archivos con alfas complementarios:
 *   - anillo.webp     solo el anillo
 *   - logo-base.webp  el logotipo con el hueco del anillo
 * Superpuestos reconstruyen el original exacto, así que no hay dos anillos dibujados
 * uno sobre otro ni costura en el borde.
 *
 * Uso: node scripts/extraer-anillo.mjs
 */
import sharp from 'sharp';
import { statSync } from 'node:fs';

const ORIGEN = 'public/img/logo.webp';
const DESTINO = 'public/img/anillo.webp';
const DESTINO_BASE = 'public/img/logo-base.webp';

const SAT_MIN = 0.16;  // por debajo: se considera blanco/negro, no anillo
const SAT_MAX = 0.34;  // por encima: anillo pleno. En medio, borde suave.
const MARGEN = 4;      // px de aire alrededor del anillo en el recorte

const { data, info } = await sharp(ORIGEN).ensureAlpha().raw()
  .toBuffer({ resolveWithObject: true });
const { width: W, height: H, channels: C } = info;

const alfa = new Float32Array(W * H);
for (let i = 0; i < W * H; i++) {
  const p = i * C;
  const r = data[p], g = data[p + 1], b = data[p + 2], a = data[p + 3];
  if (a < 60) continue;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  if (mx < 60) continue;
  const sat = (mx - mn) / mx;
  const t = Math.min(1, Math.max(0, (sat - SAT_MIN) / (SAT_MAX - SAT_MIN)));
  alfa[i] = t * (a / 255);
}

// Caja del anillo
let minX = W, maxX = -1, minY = H, maxY = -1;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    if (alfa[y * W + x] > 0.5) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
}

const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
const radio = Math.max(maxX - minX, maxY - minY) / 2 + MARGEN;
const lado = Math.ceil(radio * 2);

// Lienzo cuadrado centrado en el anillo, aunque se salga del logo.
const rgba = Buffer.alloc(lado * lado * 4);
const x0 = Math.round(cx - lado / 2), y0 = Math.round(cy - lado / 2);
for (let y = 0; y < lado; y++) {
  for (let x = 0; x < lado; x++) {
    const sx = x0 + x, sy = y0 + y;
    if (sx < 0 || sy < 0 || sx >= W || sy >= H) continue;
    const i = sy * W + sx, o = (y * lado + x) * 4;
    const a = alfa[i];
    if (a <= 0) continue;
    rgba[o] = data[i * C];
    rgba[o + 1] = data[i * C + 1];
    rgba[o + 2] = data[i * C + 2];
    rgba[o + 3] = Math.round(a * 255);
  }
}

await sharp(rgba, { raw: { width: lado, height: lado, channels: 4 } })
  .webp({ quality: 95, effort: 6 })
  .toFile(DESTINO);

// Base: el logotipo con alfa complementario, es decir con el hueco del anillo.
const base = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) {
  const p = i * C, o = i * 4;
  base[o] = data[p];
  base[o + 1] = data[p + 1];
  base[o + 2] = data[p + 2];
  base[o + 3] = Math.round(data[p + 3] * (1 - alfa[i]));
}
await sharp(base, { raw: { width: W, height: H, channels: 4 } })
  .webp({ quality: 92, effort: 6 })
  .toFile(DESTINO_BASE);

// Datos de colocación para el CSS, en % del logotipo.
console.log(`logo            ${W}x${H}`);
console.log(`anillo          centro (${cx.toFixed(1)}, ${cy.toFixed(1)})  radio ${(radio - MARGEN).toFixed(1)}px`);
console.log(`anillo          ${DESTINO}  ${lado}x${lado}  ${(statSync(DESTINO).size / 1024).toFixed(0)} KB`);
console.log(`base sin anillo ${DESTINO_BASE}  ${W}x${H}  ${(statSync(DESTINO_BASE).size / 1024).toFixed(0)} KB`);
console.log('');
console.log('colocación en CSS (% del logotipo):');
console.log(`  left:  ${((x0 / W) * 100).toFixed(3)}%`);
console.log(`  top:   ${((y0 / H) * 100).toFixed(3)}%`);
console.log(`  width: ${((lado / W) * 100).toFixed(3)}%`);
