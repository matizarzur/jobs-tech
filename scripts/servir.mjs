/**
 * Servidor estático para compartir el build por un túnel (ngrok, cloudflared).
 *
 * Por qué no `astro preview`: Vite valida el encabezado Host y responde 403 a
 * cualquier dominio que no conozca, así que a través de un túnel el sitio no se
 * servía. El build es estático: no necesita Vite para mostrarse.
 *
 * Uso: node scripts/servir.mjs [puerto] [directorio]
 */
import http from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import path from 'node:path';

const PUERTO = Number(process.argv[2] ?? 4323);
const RAIZ = path.resolve(process.argv[3] ?? 'dist');

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
};

const servidor = http.createServer((req, res) => {
  let ruta = decodeURIComponent((req.url ?? '/').split('?')[0]);
  if (ruta.endsWith('/')) ruta += 'index.html';

  // Nunca salir de la raíz, por más que la petición lo intente.
  const destino = path.join(RAIZ, path.normalize(ruta).replace(/^(\.\.[/\\])+/, ''));
  if (!destino.startsWith(RAIZ)) {
    res.writeHead(403).end('403');
    return;
  }

  let archivo = destino;
  if (!existsSync(archivo) || statSync(archivo).isDirectory()) {
    const conIndice = path.join(destino, 'index.html');
    if (existsSync(conIndice)) archivo = conIndice;
    else {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
         .end('<h1>404</h1>');
      return;
    }
  }

  const ext = path.extname(archivo).toLowerCase();
  res.writeHead(200, {
    'Content-Type': TIPOS[ext] ?? 'application/octet-stream',
    'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600',
    'X-Content-Type-Options': 'nosniff',
  });
  createReadStream(archivo).pipe(res);
});

servidor.listen(PUERTO, '127.0.0.1', () => {
  console.log(`sirviendo ${RAIZ} en http://127.0.0.1:${PUERTO}`);
});
