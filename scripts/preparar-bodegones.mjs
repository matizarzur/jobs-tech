/**
 * Publica los dos bodegones del catálogo a partir de las versiones sobre fondo oscuro.
 *
 * El 2026-12-07 el cliente reemplazó los bodegones de fondo blanco por versiones
 * propias sobre fondo casi negro (#0d0d0f). Ya no hace falta recortar: el recorte
 * automático (recortar-fondo.mjs) no podía separar objetos blancos apoyados sobre un
 * piso blanco con reflejos, y dejaba huecos, halos y bordes serruchados.
 *
 * Lo que sí hace falta es FUNDIR EL BORDE. El fondo de la foto es casi igual al de la
 * tarjeta (#0e0e10), pero en hover la tarjeta pasa a #141417 y sobre ella la foto se
 * leería como un rectángulo más oscuro. Con un desvanecido a transparente en los
 * cuatro lados, la foto se apoya sobre cualquier superficie sin dejar marco.
 *
 * Uso: node scripts/preparar-bodegones.mjs
 */
import sharp from 'sharp';
import path from 'node:path';

const ORIGEN = 'assets/originales';
const DESTINO = 'public/img/recortadas';
const ANCHO_SALIDA = 1400;   // la tarjeta mide hasta ~560 px: cubre pantallas 2x
const FONDO = { r: 13, g: 13, b: 15 };
const UMBRAL_RECORTE = 14;   // distancia al fondo que todavía cuenta como margen vacío
/*
 * Ancho del desvanecido, en fracción del lado. Lo bastante ancho para que no se lea
 * como un borde, lo bastante angosto para no comer producto: los objetos más cercanos
 * al marco quedan a más de esta distancia una vez recortado el margen.
 */
const FUNDIDO = 0.07;

const OBJETIVOS = [
  { archivo: 'img-prod-corrjida.jpeg', nombre: 'equipos' },
  { archivo: 'img-acc-correjida.jpeg', nombre: 'accesorios' },
];

// Interpolación suave: el alfa arranca y termina sin quiebre.
const suave = (t) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };

for (const { archivo, nombre } of OBJETIVOS) {
  // Recorta el margen vacío con un poco de aire para que el fundido caiga sobre fondo.
  const { info: t } = await sharp(path.join(ORIGEN, archivo))
    .trim({ background: FONDO, threshold: UMBRAL_RECORTE })
    .toBuffer({ resolveWithObject: true });
  const meta = await sharp(path.join(ORIGEN, archivo)).metadata();
  const left0 = -(t.trimOffsetLeft ?? 0), top0 = -(t.trimOffsetTop ?? 0);
  const aireX = Math.round(t.width * FUNDIDO * 0.6), aireY = Math.round(t.height * FUNDIDO * 0.6);
  const caja = {
    left: Math.max(0, left0 - aireX),
    top: Math.max(0, top0 - aireY),
  };
  caja.width = Math.min(meta.width, left0 + t.width + aireX) - caja.left;
  caja.height = Math.min(meta.height, top0 + t.height + aireY) - caja.top;

  /*
   * Si el producto llega al marco (la MacBook y el reloj en equipos), no hay aire
   * donde caiga el fundido. Se agrega margen del mismo color del fondo para que el
   * desvanecido nunca toque producto.
   */
  const margen = (lado, aire) => Math.max(0, Math.round(lado * FUNDIDO) - aire);
  const extra = {
    left: margen(caja.width, left0 - caja.left),
    right: margen(caja.width, caja.left + caja.width - (left0 + t.width)),
    top: margen(caja.height, top0 - caja.top),
    bottom: margen(caja.height, caja.top + caja.height - (top0 + t.height)),
  };

  const ampliada = await sharp(path.join(ORIGEN, archivo))
    .extract(caja)
    .extend({ ...extra, background: FONDO })
    .toBuffer();
  const { data, info } = await sharp(ampliada)
    .resize({ width: ANCHO_SALIDA, withoutEnlargement: true })
    .removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;

  const rgba = Buffer.alloc(W * H * 4);
  const fx = W * FUNDIDO, fy = H * FUNDIDO;
  for (let y = 0; y < H; y++) {
    const ay = suave(y / fy) * suave((H - 1 - y) / fy);
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      rgba[i * 4] = data[i * 3];
      rgba[i * 4 + 1] = data[i * 3 + 1];
      rgba[i * 4 + 2] = data[i * 3 + 2];
      rgba[i * 4 + 3] = Math.round(255 * ay * suave(x / fx) * suave((W - 1 - x) / fx));
    }
  }

  const destino = path.join(DESTINO, `${nombre}.webp`);
  const r = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
    .webp({ quality: 84, effort: 6 })
    .toFile(destino);
  console.log(`${archivo.padEnd(24)} -> ${destino}  ${W}x${H}  ${(r.size / 1024).toFixed(0)} kB  (recorte ${caja.width}x${caja.height} en ${caja.left},${caja.top})`);
}
