import { defineConfig } from 'astro/config';

export default defineConfig({
  /*
   * URL del sitio: define el canonical y las URLs absolutas de Open Graph.
   * Se toma de SITE_URL para poder desplegar a un dominio temporal (Pages, Netlify)
   * sin tocar el código, y apuntar al dominio propio cuando exista.
   */
  site: process.env.SITE_URL || 'https://jobstech.com.ar',
  // Sin integraciones: la landing no necesita framework de UI en el cliente.
  // El unico JS que se envia son dos modulos propios (revelado por scroll y giro del anillo).
  build: { inlineStylesheets: 'auto' },
  compressHTML: true,

  vite: {
    preview: {
      /*
       * Vite rechaza con 403 cualquier petición cuyo Host no conozca, así que a
       * través de un túnel (ngrok, cloudflared) el sitio no se servía.
       * Solo afecta a `astro preview`, que es un servidor de demostración local;
       * el build es estático y no usa este ajuste en producción.
       */
      allowedHosts: true,
    },
  },
});
