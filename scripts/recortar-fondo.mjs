/**
 * Recorta el fondo blanco de las fotos de producto para que respiren sobre negro.
 *
 * Por qué flood-fill y no umbral de luminancia: los productos Apple son plateados y
 * blancos. Un umbral global volvería transparente el cuerpo de un MacBook o de unos
 * AirPods. El relleno por inundación parte de los bordes y solo alcanza el fondo
 * conectado, así que los blancos interiores del producto quedan intactos.
 *
 * Por qué además una BARRERA DE GRADIENTE: los dos bodegones que entregó el cliente
 * tienen cajas blancas apoyadas sobre fondo blanco. Ahí el color no distingue nada —
 * fondo y producto son el mismo blanco — y el relleno se filtraba adentro de la caja
 * del cable y de los AirPods, que salían agujereados. Lo que sí distingue es el
 * contorno: el fondo es plano (gradiente ~0) y el borde del producto es un salto de
 * luminancia. El relleno avanza solo por zonas planas y se detiene en cualquier
 * borde, así que puede llevarse sombras suaves sin entrar a los productos.
 *
 * Con la barrera puesta, la tolerancia de color pasa a ser generosa a propósito:
 * su trabajo ya no es separar producto de fondo, sino alcanzar las sombras y los
 * reflejos claros que sobre negro se verían como manchas.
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
const SUAVIZADO = 0.9;   // desenfoque del alfa, en px, para que el borde no quede duro
const ANCHO_SALIDA = 1200;

/*
 * Catálogo vigente: los dos bodegones que el cliente entregó el 2026-09-19 y que
 * reemplazan a las ocho fotos sueltas de producto.
 *
 * Cada objetivo trae sus parámetros porque las dos fotos fallan distinto:
 *
 *  - `tolerancia`: distancia al blanco que todavía cuenta como fondo.
 *  - `gradiente`:  salto de luminancia que corta el relleno. Es el parámetro fino.
 *                  En accesorios hay cajas blancas sobre blanco, y por encima de 7
 *                  el relleno les atraviesa el frente; en equipos no hay blancos
 *                  sobre blanco, así que 12 puede llevarse más reflejo sin riesgo.
 *  - `recorte`:    fracción del alto que se conserva. Equipos viene con un reflejo
 *                  de piso que ocupa el quinto inferior y que sobre negro queda como
 *                  una mancha gris: se corta antes de procesar.
 *  - `islaMinima`: fracción del área por debajo de la cual una mancha opaca suelta
 *                  se descarta. Son sombras de contacto que quedaron desconectadas
 *                  del producto. El techo importa: por encima de ~0,004 se empieza a
 *                  comer tipografía chica del packaging.
 */
const OBJETIVOS = [
  {
    archivo: 'IMG_9600.png', nombre: 'equipos',
    tolerancia: 70, gradiente: 12, recorte: 0.80, islaMinima: 0.0015,
  },
  {
    archivo: 'IMG_9599.png', nombre: 'accesorios',
    tolerancia: 70, gradiente: 7, recorte: 0.84, islaMinima: 0.0015,
    /*
     * La caja del cable es un blíster: su frente es transparente y su contorno contra
     * el fondo es casi inexistente, así que con la barrera general (7) el relleno se
     * le mete adentro y la vacía — sobre negro quedaba un marco hueco con el texto
     * flotando. Ahí la barrera se vuelve más sensible y el relleno se detiene en el
     * borde. No se puede bajar la barrera para toda la foto: a 4 el relleno no llega a
     * despegar las sombras del resto del bodegón.
     *
     * Coordenadas en fracción de la imagen de origen ya recortada de alto.
     */
    zonasGradiente: [
      { x0: 0.70, y0: 0.40, x1: 1, y1: 0.87, gradiente: 2 },
      // Franja del piso: ahí no hay blancos sobre blanco, solo sombras de contacto
      // y el arranque del reflejo, así que la barrera puede ser mucho más agresiva.
      { x0: 0, y0: 0.82, x1: 0.68, y1: 1, gradiente: 9 },
    ],
    /*
     * Borrado directo. El reflejo del iPhone sobre el piso es gris oscuro, no blanco:
     * queda fuera de la tolerancia de color y ninguna barrera lo alcanza, porque para
     * el relleno ni siquiera es fondo. Abajo del iPhone no hay producto, así que se
     * borra por zona. Coordenadas en fracción de la imagen de origen ya recortada.
     */
    zonasBorrado: [
      { x0: 0.238, y0: 0.90, x1: 0.34, y1: 1 },
    ],
  },
];

// WebP: mantiene el alfa del recorte y pesa una fracción del PNG equivalente.
const salida = (o) => `${o.nombre}.webp`;

async function recortar(objetivo) {
  const { archivo, tolerancia, gradiente, recorte, islaMinima } = objetivo;
  const base = 255;
  const entrada = path.join(ORIGEN, archivo);

  const meta = await sharp(entrada).metadata();
  const altoUtil = Math.round(meta.height * (recorte ?? 1));
  const { data, info } = await sharp(entrada)
    .extract({ left: 0, top: 0, width: meta.width, height: altoUtil })
    .ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: C } = info;

  // Luminancia y magnitud de gradiente: el mapa de bordes que frena el relleno.
  const lum = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const p = i * C;
    lum[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
  }
  const grad = new Float32Array(W * H);
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      grad[i] = Math.max(
        Math.abs(lum[i + 1] - lum[i - 1]),
        Math.abs(lum[i + W] - lum[i - W]),
      );
    }
  }

  const distancia = (i) => {
    const p = i * C;
    return Math.max(base - data[p], base - data[p + 1], base - data[p + 2]);
  };
  /*
   * Barrera por zona: cada píxel usa el gradiente de la zona que lo contiene, o el
   * general si no cae en ninguna.
   */
  const zonas = (objetivo.zonasGradiente ?? []).map((z) => ({
    x0: Math.round(z.x0 * W), x1: Math.round(z.x1 * W),
    y0: Math.round(z.y0 * H), y1: Math.round(z.y1 * H),
    gradiente: z.gradiente,
  }));
  const barrera = (x, y) => {
    for (const z of zonas) {
      if (x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1) return z.gradiente;
    }
    return gradiente;
  };
  const esFondoPlano = (i) => {
    const x = i % W, y = (i / W) | 0;
    return distancia(i) <= tolerancia && grad[i] <= barrera(x, y);
  };

  const esFondo = new Uint8Array(W * H);
  const cola = [];
  const idx = (x, y) => y * W + x;

  // Semillas: todo el perímetro.
  for (let x = 0; x < W; x++) { cola.push(idx(x, 0)); cola.push(idx(x, H - 1)); }
  for (let y = 0; y < H; y++) { cola.push(idx(0, y)); cola.push(idx(W - 1, y)); }

  while (cola.length) {
    const i = cola.pop();
    if (esFondo[i] || !esFondoPlano(i)) continue;
    esFondo[i] = 1;
    const x = i % W, y = (i / W) | 0;
    if (x > 0)     cola.push(i - 1);
    if (x < W - 1) cola.push(i + 1);
    if (y > 0)     cola.push(i - W);
    if (y < H - 1) cola.push(i + W);
  }

  /*
   * Segunda pasada: islas. Lo que el relleno no alcanzó y quedó suelto en medio del
   * fondo son sombras de contacto, no producto. Se etiquetan las componentes opacas
   * conectadas y las más chicas que el umbral pasan a fondo.
   */
  const visto = new Uint8Array(W * H);
  const limite = Math.round(W * H * islaMinima);
  let islas = 0;
  for (let semilla = 0; semilla < W * H; semilla++) {
    if (visto[semilla] || esFondo[semilla]) continue;
    const pila = [semilla]; const componente = [];
    visto[semilla] = 1;
    while (pila.length) {
      const i = pila.pop();
      componente.push(i);
      const x = i % W, y = (i / W) | 0;
      const vecinos = [];
      if (x > 0)     vecinos.push(i - 1);
      if (x < W - 1) vecinos.push(i + 1);
      if (y > 0)     vecinos.push(i - W);
      if (y < H - 1) vecinos.push(i + W);
      for (const v of vecinos) if (!visto[v] && !esFondo[v]) { visto[v] = 1; pila.push(v); }
    }
    if (componente.length < limite) {
      islas++;
      for (const i of componente) esFondo[i] = 1;
    }
  }

  // Zonas borradas a mano: pasan a fondo antes de suavizar el alfa.
  for (const z of objetivo.zonasBorrado ?? []) {
    const x0 = Math.round(z.x0 * W), x1 = Math.round(z.x1 * W);
    const y0 = Math.round(z.y0 * H), y1 = Math.round(z.y1 * H);
    for (let y = y0; y <= y1 && y < H; y++) {
      for (let x = x0; x <= x1 && x < W; x++) esFondo[y * W + x] = 1;
    }
  }

  // Alfa binario a partir del fondo detectado.
  const alfa = Buffer.alloc(W * H);
  for (let i = 0; i < W * H; i++) alfa[i] = esFondo[i] ? 0 : 255;

  // Ojo: sharp devuelve 3 canales al desenfocar un buffer de 1 canal, asi que hay
  // que leer con el paso real en vez de asumir 1 byte por pixel.
  const { data: alfaBuf, info: alfaInfo } = await sharp(alfa, { raw: { width: W, height: H, channels: 1 } })
    .median(3)                                  // quita el ruido JPEG del borde
    .blur(SUAVIZADO).raw().toBuffer({ resolveWithObject: true });
  const paso = alfaInfo.channels;
  const alfaEn = (i) => alfaBuf[i * paso];

  /*
   * Caja del contenido, calculada acá y no delegada a `trim()`: los retoques se
   * declaran en fracciones de esta caja, así que hay que conocerla antes de exportar
   * y recortar exactamente por ella. Con `trim()` el recorte lo decidía sharp y las
   * fracciones no tenían contra qué medirse.
   */
  let cx0 = W, cy0 = H, cx1 = -1, cy1 = -1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (alfaEn(y * W + x) < 8) continue;
      if (x < cx0) cx0 = x; if (x > cx1) cx1 = x;
      if (y < cy0) cy0 = y; if (y > cy1) cy1 = y;
    }
  }
  const caja = { left: cx0, top: cy0, width: cx1 - cx0 + 1, height: cy1 - cy0 + 1 };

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
  const destino = path.join(DESTINO, salida(objetivo));
  await sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
    .extract(caja)                                // recorta el aire sobrante
    .resize({ width: ANCHO_SALIDA, withoutEnlargement: true })
    .webp({ quality: 86, effort: 6 })
    .toFile(destino);

  let opacos = 0;
  for (let i = 0; i < W * H; i++) if (alfaEn(i) > 200) opacos++;
  return { destino, islas, caja, cobertura: ((opacos / (W * H)) * 100).toFixed(1) };
}

const existentes = readdirSync(ORIGEN);
for (const objetivo of OBJETIVOS) {
  if (!existentes.includes(objetivo.archivo)) { console.log(`falta: ${objetivo.archivo}`); continue; }
  try {
    const r = await recortar(objetivo);
    console.log(
      `${objetivo.archivo.padEnd(16)} -> ${r.destino.padEnd(38)} producto ${r.cobertura}% · ${r.islas} islas · caja ${r.caja.width}x${r.caja.height} en (${r.caja.left},${r.caja.top})`,
    );
  } catch (e) {
    console.log(`${objetivo.archivo.padEnd(16)} ERROR: ${e.message}`);
  }
}
