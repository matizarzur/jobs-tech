/**
 * Trazos del sistema de iconografía: SVG autorado en grilla de 24, trazo 1.5.
 * El craft-floor prohíbe emoji o glifos Unicode como iconos, y mezclar grosores.
 * Los sub-trazos se separan con " M" y el componente los divide en <path>.
 */
export type NombreIcono =
  | 'whatsapp'
  | 'telefono'
  | 'pin'
  | 'reloj'
  | 'instagram'
  | 'flecha'
  | 'estrella'
  | 'placa'
  | 'bateria'
  | 'accesible';

export const trazos: Record<NombreIcono, string> = {
  whatsapp:
    'M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.6-4.8A8.5 8.5 0 1 1 21 11.5Z M8.8 8.4c.3-.7 1.3-.6 1.6 0l.6 1.3c.1.3 0 .6-.2.8l-.4.4c.5 1 1.3 1.8 2.3 2.3l.4-.4c.2-.2.5-.3.8-.2l1.3.6c.6.3.7 1.3 0 1.6-2.5 1-6.9-3.4-6.4-6.4Z',
  telefono:
    'M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5Z',
  pin: 'M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11Z M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  reloj: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M12 7.5V12l3.5 2',
  instagram:
    'M7.5 3.5h9a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4Z M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M17.2 6.9h.01',
  flecha: 'M4 12h15 M13 6l6 6-6 6',
  estrella: 'M12 3.5l2.7 5.6 6.1.8-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.9l6.1-.8L12 3.5Z',
  placa:
    'M5 5h14v14H5z M9 9h6v6H9z M5 9.5H2.5 M5 14.5H2.5 M21.5 9.5H19 M21.5 14.5H19 M9.5 5V2.5 M14.5 5V2.5 M9.5 21.5V19 M14.5 21.5V19',
  bateria:
    'M3.5 8.5h13a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 2 14v-4a1.5 1.5 0 0 1 1.5-1.5Z M20.5 10.5v3 M5 11h4',
  accesible:
    'M12 5.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z M12 8v4h3.5l2 5.5 M12 12a4.5 4.5 0 1 0 4 6.6',
};
