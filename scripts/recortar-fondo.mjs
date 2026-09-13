/**
 * Recorta el fondo blanco de las fotos de producto para que respiren sobre negro.
 *
 * Por qué flood-fill y no umbral de luminancia: los productos Apple son plateados y
 * blancos. Un umbral global volvería transparente el cuerpo de un MacBook o de unos
 * AirPods. El relleno por inundación parte de los bordes y solo alcanza el fondo
 * conectado, así que los blancos interiores del producto quedan intactos.
 *
 * Además des-premultiplica el borde: un píxel de antialias contra blanco conserva
 * blanco, y sobre negro eso se ve como un halo. Se recupera el color real del frente.
 *
 * Uso: node scripts/recortar-fondo.mjs
 */
import sharp from 'sharp';
import { readdirSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';

const ORIGEN = 'assets/originales';
const DESTINO = 'public/img/recortadas';
const TOLERANCIA = 26;   // distancia al blanco que todavía se considera fondo

/*
 * Tolerancia propia para productos blancos. Los AirPods tienen cuerpo blanco puro
 * que toca el fondo: con la tolerancia general el relleno se filtra adentro y se
 * come el producto. Un umbral estricto solo acepta blanco casi exacto como fondo.
 */
const TOLERANCIA_POR_ARCHIVO = { 'airpods.jpeg': 4 };

/*
 * Mediana sobre el alfa, para orígenes con artefactos de compresión. Con tolerancia
 * estricta el ruido JPEG cercano al blanco sobrevive como motas opacas sueltas
 * alrededor del producto; la mediana las elimina sin comerse el contorno real.
 */
const MEDIANA_POR_ARCHIVO = { 'airpods.jpeg': 5 };
const SUAVIZADO = 0.9;   // desenfoque del alfa, en px, para que el borde no quede duro

/*
 * Cada objetivo declara contra qué fondo fue fotografiado. watch-ultra viene sobre
 * negro opaco: sobre la tarjeta (#0e0e10) se veía como un recuadro más oscuro.
 */
const OBJETIVOS = [
  { archivo: 'iphone-16.jpegpeg',        fondo: 'blanco' },
  { archivo: 'iphone-17.jpeg',           fondo: 'blanco' },
  { archivo: 'macbookair.png',           fondo: 'blanco' },
  { archivo: 'macbookpro.png',           fondo: 'blanco' },
  { archivo: 'macbookneo.jpeg',          fondo: 'blanco' },
  { archivo: 'airpods.jpeg',             fondo: 'blanco' },
  { archivo: 'iPhone_Accessories.jpeg',  fondo: 'blanco' },
  { archivo: 'watch-ultra.webp',         fondo: 'negro'  },
];

// WebP: mantiene el alfa del recorte y pesa una fracción del PNG equivalente.
const salida = (f) => path.parse(f).name.replace(/[^a-z0-9-]/gi, '-').toLowerCase() + '.webp';

async function recortar(archivo, fondo) {
  const tolerancia = TOLERANCIA_POR_ARCHIVO[archivo] ?? TOLERANCIA;
  const base = fondo === 'negro' ? 0 : 255;
  const entrada = path.join(ORIGEN, archivo);
  const { data, info } = await sharp(entrada).ensureAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: C } = info;

  // Si el origen ya trae alfa, un pixel transparente tambien cuenta como fondo.
  const esFondo = new Uint8Array(W * H);
  const cola = [];
  const idx = (x, y) => y * W + x;

  const pareceFondo = (i) => {
    const p = i * C;
    return Math.abs(base - data[p])     <= tolerancia
        && Math.abs(base - data[p + 1]) <= tolerancia
        && Math.abs(base - data[p + 2]) <= tolerancia;
  };

  // Semillas: todo el perímetro.
  for (let x = 0; x < W; x++) { cola.push(idx(x, 0)); cola.push(idx(x, H - 1)); }
  for (let y = 0; y < H; y++) { cola.push(idx(0, y)); cola.push(idx(W - 1, y)); }

  while (cola.length) {
    const i = cola.pop();
    if (esFondo[i] || !pareceFondo(i)) continue;
    esFondo[i] = 1;
    const x = i % W, y = (i / W) | 0;
    if (x > 0)     cola.push(i - 1);
    if (x < W - 1) cola.push(i + 1);
    if (y > 0)     cola.push(i - W);
    if (y < H - 1) cola.push(i + W);
  }

  // Alfa binario a partir del fondo detectado.
  const alfa = Buffer.alloc(W * H);
  for (let i = 0; i < W * H; i++) alfa[i] = esFondo[i] ? 0 : 255;

  // Ojo: sharp devuelve 3 canales al desenfocar un buffer de 1 canal, asi que hay
  // que leer con el paso real en vez de asumir 1 byte por pixel.
  let cadena = sharp(alfa, { raw: { width: W, height: H, channels: 1 } });
  const mediana = MEDIANA_POR_ARCHIVO[archivo];
  if (mediana) cadena = cadena.median(mediana);
  const { data: alfaBuf, info: alfaInfo } = await cadena
    .blur(SUAVIZADO).raw().toBuffer({ resolveWithObject: true });
  const paso = alfaInfo.channels;
  const alfaEn = (i) => alfaBuf[i * paso];

  // Des-premultiplicar contra blanco en el borde: quita el halo.
  const rgba = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const a = alfaEn(i) / 255;
    const p = i * C;
    for (let c = 0; c < 3; c++) {
      const v = data[p + c];
      rgba[i * 4 + c] = a > 0.02 && a < 0.98
        ? Math.max(0, Math.min(255, Math.round((v - base * (1 - a)) / a)))
        : v;
    }
    rgba[i * 4 + 3] = alfaEn(i);
  }

  if (!existsSync(DESTINO)) mkdirSync(DESTINO, { recursive: true });
  const destino = path.join(DESTINO, salida(archivo));
  await sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
    .trim({ threshold: 1 })                       // recorta el aire sobrante
    .resize({ width: 900, withoutEnlargement: true })
    .webp({ quality: 86, effort: 6 })
    .toFile(destino);

  let opacos = 0;
  for (let i = 0; i < W * H; i++) if (alfaEn(i) > 200) opacos++;
  return { destino, cobertura: ((opacos / (W * H)) * 100).toFixed(1) };
}

const existentes = readdirSync(ORIGEN);
for (const { archivo, fondo } of OBJETIVOS) {
  if (!existentes.includes(archivo)) { console.log(`falta: ${archivo}`); continue; }
  try {
    const r = await recortar(archivo, fondo);
    console.log(`${archivo.padEnd(26)} fondo ${fondo.padEnd(7)} -> ${r.destino.padEnd(42)} producto ${r.cobertura}%`);
  } catch (e) {
    console.log(`${archivo.padEnd(26)} ERROR: ${e.message}`);
  }
}
