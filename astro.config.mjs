import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://jobstech.com.ar',
  // Sin integraciones: la landing no necesita framework de UI en el cliente.
  // El unico JS que se envia son dos modulos propios (revelado por scroll y WebGPU).
  build: { inlineStylesheets: 'auto' },
  compressHTML: true,
});
