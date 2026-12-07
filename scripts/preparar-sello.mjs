/**
 * Prepara el sello de reputación de Google que entregó el cliente.
 *
 * El original es un PNG con transparencia que en algún paso se aplanó contra un
 * damero gris: el damero quedó horneado como píxeles reales. Sobre el negro de la
 * página eso se vería como un recuadro a cuadros.
 *
 * Salen SEIS archivos, no uno: la placa sin sus estrellas, y cada estrella recortada
 * por separado. El sello se muestra quieto y solo las estrellas se animan, así que
 * cada una necesita ser un elemento propio al que aplicarle su retardo. Las cajas de
 * las cinco estrellas se escriben en `src/data/sello-estrellas.json`, en porcentaje
 * del sello, para que el componente las superponga sin números mágicos en el CSS.
 *
 * Dos recortes, cada uno por la propiedad que lo hace inequívoco:
 *
 *  - La PLACA, por geometría: se midió que el damero usa 190 y 231 de gris y que la
 *    tarjeta es blanco 255 exacto, así que una corrida larga de blanco puro solo
 *    puede ser la tarjeta. Se toma su caja, se deduce el radio de esquina y se aplica
 *    como máscara para que las cuatro puntas no se lleven un resto de damero.
 *  - Las ESTRELLAS, por el canal azul: son #f7b811 sobre blanco, es decir azul 17
 *    contra azul 255. Ese canal da el alfa directo, con el antialias del borde
 *    incluido y sin depender de umbrales de saturación.
 *
 * La sombra que el original dibuja bajo la tarjeta se descarta con el recorte: el
 * sistema no usa sombras fuera de la fotografía de producto.
 *
 * Uso: node scripts/preparar-sello.mjs
 */
import sharp from 'sharp';
import { statSync, writeFileSync } from 'node:fs';

const ORIGEN = 'assets/originales/IMG_9601.png';
const DESTINO = 'public/img/sello-google.webp';
const DESTINO_ESTRELLA = (n) => `public/img/sello-estrella-${n}.webp`;
const DESTINO_CAJAS = 'src/data/sello-estrellas.json';
const ANCHO_SALIDA = 900;
const MIN_CORRIDA = 250;   // píxeles blancos seguidos para considerar la fila parte de la tarjeta
const AZUL_ESTRELLA = 17;  // canal azul del amarillo de Google (#f7b811)
const MIN_AREA_ESTRELLA = 200;

const { data, info } = await sharp(ORIGEN).raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H, channels: C } = info;

const esBlanco = (x, y) => {
  const p = (y * W + x) * C;
  return data[p] > 248 && data[p + 1] > 248 && data[p + 2] > 248;
};

/*
 * Se mide la CORRIDA blanca más larga de cada fila, no el primer y último blanco:
 * la compresión deja píxeles sueltos por encima de 248 dentro del damero, y tomando
 * extremos la caja se estiraba hasta el borde de la imagen. Una corrida larga de
 * blanco puro solo puede ser la tarjeta; el damero alterna cada ~32px.
 */
const anchoDeFila = [];
let top = -1, bot = -1, left = W, right = -1;
for (let y = 0; y < H; y++) {
  let mejor = 0, mejorIni = 0, actual = 0, ini = 0;
  for (let x = 0; x < W; x++) {
    if (esBlanco(x, y)) {
      if (actual === 0) ini = x;
      actual++;
      if (actual > mejor) { mejor = actual; mejorIni = ini; }
    } else actual = 0;
  }
  anchoDeFila[y] = mejor >= MIN_CORRIDA ? mejor : 0;
  if (!anchoDeFila[y]) continue;
  if (top < 0) top = y;
  bot = y;
  left = Math.min(left, mejorIni);
  right = Math.max(right, mejorIni + mejor - 1);
}

const ancho = right - left + 1;
const alto = bot - top + 1;

/*
 * Radio de esquina: se mide cuánto tarda el BORDE izquierdo de la tarjeta en llegar
 * a su posición definitiva. La curva de la esquina lo empuja hacia adentro en las
 * primeras filas; la primera fila que arranca en `left` está a un radio del tope.
 *
 * Las otras tres lecturas posibles fallan: la primera fila de ancho completo da 301px
 * porque el texto corta la corrida en toda la mitad superior; deducirlo del ancho de
 * la fila del tope da 244px porque esa fila es el borde antialiaseado y su corrida
 * viene partida; y tomar el inicio de la corrida MÁS LARGA da 141px, porque en las
 * filas del logo la corrida más larga es la de su derecha, no la franja del margen.
 */
const bordeIzquierdo = (y) => {
  for (let x = left; x <= right - 3; x++) {
    if (esBlanco(x, y) && esBlanco(x + 1, y) && esBlanco(x + 2, y)) return x;
  }
  return right;
};
let radio = 0;
while (top + radio <= bot && bordeIzquierdo(top + radio) > left) radio++;
radio = Math.min(radio, Math.round(alto / 2));

/* --- Estrellas: máscara por canal azul y componentes conectadas --- */
const alfaEstrella = (x, y) => {
  const p = (y * W + x) * C;
  const b = data[p + 2];
  if (data[p] < 150) return 0;                 // tinta oscura del texto, no es estrella
  /*
   * Rampa continua y no un corte: el amarillo tiene azul 17 y el blanco 255, así que
   * el canal azul da directamente la cobertura del borde antialiaseado. Un corte duro
   * (por ejemplo "azul > 200 es fondo") dejaba sin tocar el anillo más claro del
   * contorno, y en la placa quedaba el fantasma amarillo de cada estrella.
   */
  return Math.max(0, Math.min(1, (255 - b) / (255 - AZUL_ESTRELLA)));
};

const marcada = new Uint8Array(W * H);
const amarillos = [];
for (let y = top; y <= bot; y++) {
  for (let x = left; x <= right; x++) {
    const i = y * W + x;
    if (marcada[i] || alfaEstrella(x, y) < 0.5) continue;
    const pila = [i]; marcada[i] = 1;
    let minX = x, maxX = x, minY = y, maxY = y, area = 0;
    while (pila.length) {
      const j = pila.pop();
      area++;
      const jx = j % W, jy = (j / W) | 0;
      if (jx < minX) minX = jx; if (jx > maxX) maxX = jx;
      if (jy < minY) minY = jy; if (jy > maxY) maxY = jy;
      const vecinos = [];
      if (jx > left)  vecinos.push(j - 1);
      if (jx < right) vecinos.push(j + 1);
      if (jy > top)   vecinos.push(j - W);
      if (jy < bot)   vecinos.push(j + W);
      for (const v of vecinos) {
        if (marcada[v]) continue;
        const vx = v % W, vy = (v / W) | 0;
        if (alfaEstrella(vx, vy) < 0.5) continue;
        marcada[v] = 1; pila.push(v);
      }
    }
    if (area >= MIN_AREA_ESTRELLA) amarillos.push({ minX, maxX, minY, maxY, area });
  }
}

/*
 * El amarillo no alcanza para aislar las estrellas: la "G" del logo y tres letras del
 * wordmark también lo son, y salen nueve formas. Lo que sí es único de las estrellas
 * es que son las únicas CINCO que comparten fila y alto — están en renglón, todas del
 * mismo cuerpo. Se agrupa por (borde superior, alto) con tolerancia y se exige que
 * quede un solo grupo de cinco: si el asset cambia, esto falla ruidosamente en vez de
 * recortar cualquier cosa.
 */
const TOLERANCIA_FILA = 3;
const grupos = [];
for (const forma of amarillos) {
  const alto = forma.maxY - forma.minY;
  const grupo = grupos.find((g) =>
    Math.abs(g.minY - forma.minY) <= TOLERANCIA_FILA && Math.abs(g.alto - alto) <= TOLERANCIA_FILA);
  if (grupo) grupo.formas.push(forma);
  else grupos.push({ minY: forma.minY, alto, formas: [forma] });
}
const candidatos = grupos.filter((g) => g.formas.length === 5);
if (candidatos.length !== 1) {
  throw new Error(
    `se esperaba un único renglón de 5 estrellas y se encontraron ${candidatos.length} ` +
    `(formas amarillas: ${amarillos.length})`,
  );
}
const estrellas = candidatos[0].formas.sort((a, b) => a.minX - b.minX);

// Margen de un píxel: el antialias del contorno cae fuera de la caja del umbral.
const MARGEN = 2;
const cajas = [];
for (const [n, e] of estrellas.entries()) {
  const x0 = Math.max(left, e.minX - MARGEN), y0 = Math.max(top, e.minY - MARGEN);
  const x1 = Math.min(right, e.maxX + MARGEN), y1 = Math.min(bot, e.maxY + MARGEN);
  const w = x1 - x0 + 1, h = y1 - y0 + 1;

  const rgba = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const a = alfaEstrella(x0 + x, y0 + y);
      const p = ((y0 + y) * W + (x0 + x)) * C;
      const d = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) {
        // Des-premultiplicar contra el blanco de la placa: el borde recupera su color.
        rgba[d + c] = a > 0.02
          ? Math.max(0, Math.min(255, Math.round((data[p + c] - 255 * (1 - a)) / a)))
          : data[p + c];
      }
      rgba[d + 3] = Math.round(a * 255);
    }
  }
  const escala = ANCHO_SALIDA / ancho;
  await sharp(rgba, { raw: { width: w, height: h, channels: 4 } })
    .resize({ width: Math.max(1, Math.round(w * escala)) })
    .webp({ quality: 92, effort: 6 })
    .toFile(DESTINO_ESTRELLA(n + 1));

  // Caja en porcentaje del sello: el componente la usa tal cual, sin recalcular.
  const pct = (v) => Number((v * 100).toFixed(3));
  cajas.push({
    izquierda: pct((x0 - left) / ancho),
    arriba: pct((y0 - top) / alto),
    ancho: pct(w / ancho),
    alto: pct(h / alto),
  });
}

/*
 * Placa sin estrellas. El blanqueo se limita a las cajas de las cinco estrellas: el
 * amarillo también está en la "G" del logo y en el wordmark, y borrarlo por color en
 * toda la placa dejaba el logo de Google agujereado.
 *
 * Dentro de cada caja sí se borra todo lo que la máscara toca, aunque sea apenas: con
 * el umbral de 0.5 quedaba un contorno amarillo fantasma detrás de cada estrella,
 * visible en cuanto la estrella se achica al animarse.
 */
const placa = Buffer.from(data);
for (const e of estrellas) {
  for (let y = Math.max(top, e.minY - MARGEN); y <= Math.min(bot, e.maxY + MARGEN); y++) {
    for (let x = Math.max(left, e.minX - MARGEN); x <= Math.min(right, e.maxX + MARGEN); x++) {
      if (alfaEstrella(x, y) <= 0.01) continue;
      const p = (y * W + x) * C;
      placa[p] = 255; placa[p + 1] = 255; placa[p + 2] = 255;
    }
  }
}

const mascara = Buffer.from(
  `<svg width="${ancho}" height="${alto}">
     <rect width="${ancho}" height="${alto}" rx="${radio}" ry="${radio}" fill="#fff"/>
   </svg>`,
);

await sharp(placa, { raw: { width: W, height: H, channels: C } })
  .extract({ left, top, width: ancho, height: alto })
  .composite([{ input: mascara, blend: 'dest-in' }])
  .resize({ width: ANCHO_SALIDA, withoutEnlargement: true })
  .webp({ quality: 90, effort: 6 })
  .toFile(DESTINO);

writeFileSync(DESTINO_CAJAS, `${JSON.stringify(cajas, null, 2)}\n`);

const kb = (f) => (statSync(f).size / 1024).toFixed(1);
console.log(`placa ${ancho}x${alto} en (${left},${top}) · radio ${radio}px -> ${DESTINO} (${kb(DESTINO)} KB)`);
for (let n = 1; n <= 5; n++) console.log(`  estrella ${n} -> ${DESTINO_ESTRELLA(n)} (${kb(DESTINO_ESTRELLA(n))} KB)`);
console.log(`cajas -> ${DESTINO_CAJAS}`);
