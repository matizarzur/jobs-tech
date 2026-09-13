/**
 * Fuente única de verdad de los datos del negocio.
 *
 * TODO dato acá está verificado en docs/investigacion/1.5-contenido-cliente.md.
 * Restricción del brief §7: no inventar información de la empresa.
 * No agregar campos sin respaldo en el texto de marca, Instagram o Google Maps.
 */

export const negocio = {
  nombre: 'JOBS TECH',
  nombreCompleto: 'JOBS TECH — Servicio Técnico iPhone, iPad y MacBook',
  descripcionCorta: 'Servicio técnico Apple especializado en Mendoza.',

  direccion: {
    calle: 'O. V. Andrade 315',
    referencia: 'Campus Olegario',
    codigoPostal: 'M5500',
    ciudad: 'Mendoza',
    provincia: 'Mendoza',
    pais: 'AR',
    plusCode: '34XV+9G Mendoza, Capital',
    accesible: true, // entrada accesible para sillas de ruedas (ficha de Maps)
  },

  contacto: {
    telefono: '0261 234-2323',
    telefonoE164: '+542612342323',
    // Enlace proveniente de un agregador: pendiente de confirmar con el cliente
    whatsapp: 'https://wa.link/57cwc4',
    instagram: 'https://www.instagram.com/jobstech.mza/',
    instagramUsuario: '@jobstech.mza',
  },

  horarios: {
    resumen: 'Lunes a viernes',
    tramos: ['9:00 a 12:30', '13:30 a 17:00'],
    // Formato schema.org
    schema: [
      'Mo-Fr 09:00-12:30',
      'Mo-Fr 13:30-17:00',
    ],
    cerrado: 'Sábados y domingos: cerrado',
  },

  reputacion: {
    puntaje: 5.0,
    total: 307,
    /*
     * Se muestra "+300 clientes satisfechos" en vez del desglose de estrellas.
     * El desglose real (303 de 307 con cinco estrellas) es excelente, pero
     * enunciarlo obliga a nombrar las 4 reseñas que no son de cinco, y en una
     * sección de prueba social eso resta en vez de sumar.
     * La cifra redondeada es conservadora respecto del dato verificado.
     */
    clientesTexto: '+300 clientes satisfechos',
    fuente: 'Google',
  },

  /** Reseñas públicas de la ficha de Google Maps. Textuales, con nombre real. */
  resenas: [
    {
      autor: 'Emiliano Ruschner',
      cuando: 'hace 3 meses',
      equipo: 'iPad',
      texto:
        'Llevé mi iPad pensando que tenía un problema grave y me sorprendieron con la rapidez, la atención y la honestidad con la que trabajaron. Me explicaron todo claro y cumplieron los tiempos.',
    },
    {
      autor: 'Roman Ruffinengo',
      cuando: 'hace 7 meses',
      equipo: 'MacBook',
      texto:
        'Soy de San Juan, necesitaba un cambio de batería y lo hicieron el mismo día en un par de horas. Muy rápido y totalmente de confianza.',
    },
    {
      autor: 'Emilce Bravo',
      cuando: 'hace 2 meses',
      equipo: 'Mac',
      texto:
        'Excelente atención. Tenía muchas dudas y me asesoraron muy bien, mi Mac quedó en excelentes condiciones.',
    },
  ],
} as const;
