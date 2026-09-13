/**
 * Genera el campo de placa como SVG determinístico, en tiempo de build.
 *
 * Es el nivel 2 de la degradación descrita en docs/investigacion/1.3: lo que ve quien
 * no tiene WebGPU, y lo que está en el HTML inicial en todos los casos.
 *
 * Se genera en vez de usar una imagen por tres razones: no depende de un asset que el
 * cliente todavía no proveyó, es nítido en cualquier densidad de pantalla, y pesa
 * menos que un WebP equivalente. La composición replica la del shader (misma grilla,
 * mismos ruteos, mismos pads) para que el salto entre niveles no se note.
 */

/** PRNG con semilla: mismo resultado en cada build, sin sorpresas en el diff. */
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface BoardSvg {
  traces: string[];
  pads: { cx: number; cy: number; r: number }[];
  width: number;
  height: number;
}

export function buildBoard(cols = 24, rows = 14, seed = 20260913): BoardSvg {
  const rand = mulberry32(seed);
  const cell = 100;
  const width = cols * cell;
  const height = rows * cell;

  const traces: string[] = [];
  const pads: { cx: number; cy: number; r: number }[] = [];

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const cx = x * cell + cell / 2;
      const cy = y * cell + cell / 2;
      const h = rand();
      const half = cell / 2;

      // Los mismos cuatro ruteos que elige el shader.
      if (h < 0.25) {
        traces.push(`M${cx - half} ${cy}H${cx + half}`);
      } else if (h < 0.5) {
        traces.push(`M${cx} ${cy - half}V${cy + half}`);
      } else if (h < 0.75) {
        traces.push(`M${cx - half} ${cy - half}L${cx + half} ${cy + half}`);
      } else {
        traces.push(`M${cx - half} ${cy}L${cx} ${cy + half}`);
      }

      if (rand() > 0.82) {
        pads.push({ cx, cy, r: cell * 0.16 });
      }
    }
  }

  return { traces, pads, width, height };
}
