/**
 * Capturas de página completa con viewport realista, vía Chrome DevTools Protocol.
 *
 * Por qué no alcanza `chrome --screenshot`: solo captura el alto de la ventana. Como
 * la intro mide `100svh`, agrandar la ventana para "ver todo" infla la propia intro
 * y el resto de la página queda fuera. CDP permite fijar el viewport en un tamaño
 * real y pedir la captura más allá de él (`captureBeyondViewport`).
 *
 * Uso: node scripts/captura.mjs <url> <salida.png> [ancho] [alto] [--movil]
 *                                [--hover <selector>]  posa el mouse sobre el elemento
 *                                [--focus <selector>]  enfoca el elemento
 *                                [--viewport]          captura solo el viewport
 *                                [--delay <ms>]        espera extra antes de capturar
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import WebSocket from 'ws';

const CHROME = process.env.CHROME_BIN
  || '/home/mati-linux/.cache/puppeteer/chrome/linux-152.0.7977.75/chrome-linux64/chrome';

const [url, salida, ancho = '1366', alto = '900'] = process.argv.slice(2);
const movil = process.argv.includes('--movil');
const soloViewport = process.argv.includes('--viewport');
const iHover = process.argv.indexOf('--hover');
const selectorHover = iHover > -1 ? process.argv[iHover + 1] : null;
const iFoco = process.argv.indexOf('--focus');
const selectorFoco = iFoco > -1 ? process.argv[iFoco + 1] : null;
const iDelay = process.argv.indexOf('--delay');
const demora = iDelay > -1 ? Number(process.argv[iDelay + 1]) : 0;
const PUERTO = 9222 + Math.floor(Math.random() * 300);

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  `--remote-debugging-port=${PUERTO}`,
  `--window-size=${ancho},${alto}`,
  '--force-color-profile=srgb',
  'about:blank',
], { stdio: 'ignore' });

let objetivo = null;
for (let i = 0; i < 40 && !objetivo; i++) {
  await esperar(250);
  try {
    const lista = await (await fetch(`http://127.0.0.1:${PUERTO}/json/list`)).json();
    objetivo = lista.find((t) => t.type === 'page');
  } catch { /* todavía no levantó */ }
}
if (!objetivo) { chrome.kill(); throw new Error('Chrome no respondió por CDP'); }

const ws = new WebSocket(objetivo.webSocketDebuggerUrl, { perMessageDeflate: false });
await new Promise((res, rej) => { ws.once('open', res); ws.once('error', rej); });

let id = 0;
const pendientes = new Map();
ws.on('message', (raw) => {
  const msg = JSON.parse(raw.toString());
  if (msg.id && pendientes.has(msg.id)) {
    const { res, rej } = pendientes.get(msg.id);
    pendientes.delete(msg.id);
    msg.error ? rej(new Error(msg.error.message)) : res(msg.result);
  }
});
const enviar = (method, params = {}) =>
  new Promise((res, rej) => { const i = ++id; pendientes.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });

await enviar('Page.enable');
await enviar('Emulation.setDeviceMetricsOverride', {
  width: Number(ancho), height: Number(alto),
  deviceScaleFactor: 1, mobile: movil,
});

await enviar('Page.navigate', { url });
// Con --delay se apunta a un instante exacto desde la navegación; sin él se da
// tiempo a que carguen fuentes, imágenes y iframes externos.
await esperar(demora ? 0 : 5000);

// Recorre la página para disparar los IntersectionObserver del revelado.
if (!demora) await enviar('Runtime.evaluate', {
  expression: `(async () => {
    const paso = innerHeight * 0.7;
    for (let y = 0; y < document.body.scrollHeight; y += paso) {
      window.scrollTo(0, y);
      await new Promise(r => setTimeout(r, 180));
    }
    window.scrollTo(0, 0);
    await new Promise(r => setTimeout(r, 2500));
    // El mapa es un iframe externo y tarda: se le da margen antes de capturar.
    document.querySelector('#ubicacion')?.scrollIntoView({ block: 'center', behavior: 'instant' });
    await new Promise(r => setTimeout(r, 5000));
    window.scrollTo(0, 0);
    await new Promise(r => setTimeout(r, 600));
  })()`,
  awaitPromise: true,
});

// Hover real por CDP: :hover y :has(:hover) no se pueden forzar desde JS.
if (selectorHover) {
  const { result } = await enviar('Runtime.evaluate', {
    expression: `(() => {
      const el = document.querySelector(${JSON.stringify(selectorHover)});
      if (!el) return null;
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
      const r = el.getBoundingClientRect();
      return JSON.stringify({ x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) });
    })()`,
    returnByValue: true,
  });
  if (!result.value) throw new Error(`no se encontró el selector ${selectorHover}`);
  const { x, y } = JSON.parse(result.value);
  await esperar(600);
  await enviar('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, buttons: 0 });
  await esperar(900);
}

if (demora) await esperar(demora);

if (selectorFoco) {
  await enviar('Runtime.evaluate', {
    expression: `(() => {
      const el = document.querySelector(${JSON.stringify(selectorFoco)});
      if (!el) return;
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
      el.focus();
    })()`,
  });
  await esperar(900);
}

const { data } = await enviar('Page.captureScreenshot', {
  format: 'png',
  captureBeyondViewport: !soloViewport && !selectorHover && !selectorFoco,
  fromSurface: true,
});
writeFileSync(salida, Buffer.from(data, 'base64'));

const { result } = await enviar('Runtime.evaluate', {
  expression: `JSON.stringify({
    alto: document.body.scrollHeight,
    revelados: document.querySelectorAll('.reveal.is-in, [data-estrellas].is-in').length,
    totales: document.querySelectorAll('.reveal, [data-estrellas]').length,
  })`,
  returnByValue: true,
});
console.log(`${salida}  viewport ${ancho}x${alto}  ->`, result.value);

ws.close();
chrome.kill();
