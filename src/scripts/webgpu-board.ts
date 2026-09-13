/**
 * Campo procedimental de placa lógica a gran aumento (WebGPU).
 *
 * Fundamento en docs/investigacion/1.3-animaciones-webgpu.md: el hero muestra el
 * diferenciador real del negocio (reparación compleja de placas) a una escala que
 * ningún cliente ve nunca, en vez de decorar con un gradiente.
 *
 * Contrato de degradación (nivel 1 de 3):
 *  - El HTML ya trae la capa estática visible. Este módulo la reemplaza SOLO cuando
 *    confirmó que puede dibujar. Nunca se muestra un hueco esperando la GPU.
 *  - Se pausa fuera de viewport y con la pestaña oculta: el público llega muchas
 *    veces con el equipo justo de batería.
 */

const WGSL = /* wgsl */ `
struct U {
  res:  vec2f,
  time: f32,
  fade: f32,
};
@group(0) @binding(0) var<uniform> u: U;

@vertex
fn vs(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4f {
  // Triángulo único que cubre el viewport: más barato que un quad.
  var p = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  return vec4f(p[vi], 0.0, 1.0);
}

fn hash21(p: vec2f) -> f32 {
  var q = fract(p * vec2f(123.34, 456.21));
  q += dot(q, q + 45.32);
  return fract(q.x * q.y);
}

// Distancia a un segmento, para dibujar trazas de ancho constante.
fn segDist(p: vec2f, a: vec2f, b: vec2f) -> f32 {
  let pa = p - a;
  let ba = b - a;
  let h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

/*
 * Una capa de trazas: grilla de celdas donde cada celda elige un tramo recto o a 45°,
 * que es como se rutea una placa real. Devuelve intensidad de traza y de pad.
 */
fn layer(uv: vec2f, cells: f32, t: f32) -> vec2f {
  let g  = uv * cells;
  let id = floor(g);
  let f  = fract(g) - 0.5;

  let h = hash21(id);
  var a: vec2f;
  var b: vec2f;

  // Cuatro ruteos posibles, elegidos de forma estable por celda.
  if (h < 0.25) {
    a = vec2f(-0.5, 0.0);  b = vec2f(0.5, 0.0);          // horizontal
  } else if (h < 0.5) {
    a = vec2f(0.0, -0.5);  b = vec2f(0.0, 0.5);          // vertical
  } else if (h < 0.75) {
    a = vec2f(-0.5, -0.5); b = vec2f(0.5, 0.5);          // diagonal
  } else {
    a = vec2f(-0.5, 0.0);  b = vec2f(0.0, 0.5);          // codo a 45°
  }

  let d = segDist(f, a, b);

  // Ancho de traza fino y constante; el antialias sale del smoothstep.
  let w = 0.5 / cells;
  var trace = 1.0 - smoothstep(w * 0.6, w * 1.8, d);

  // Pads: solo en algunas celdas, con un anillo alrededor del centro.
  let hp = hash21(id + 17.0);
  var pad = 0.0;
  if (hp > 0.82) {
    let r = length(f);
    let ring = abs(r - 0.16);
    pad = 1.0 - smoothstep(w * 0.8, w * 2.4, ring);
  }

  // Pulso lentísimo por celda: simula corriente recorriendo la traza.
  let pulse = 0.55 + 0.45 * sin(t * 0.35 + h * 28.0);
  trace *= pulse;

  return vec2f(trace, pad);
}

@fragment
fn fs(@builtin(position) pos: vec4f) -> @location(0) vec4f {
  // Normalizado y corregido por aspecto: las trazas no se estiran.
  var uv = pos.xy / u.res;
  uv.x *= u.res.x / u.res.y;

  let t = u.time;

  // Deriva muy lenta en diagonal: la placa "flota", no se desliza.
  let drift = vec2f(t * 0.012, t * -0.008);

  // Dos escalas: trazas gruesas de fondo y ruteo fino encima.
  let coarse = layer(uv + drift, 7.0, t);
  let fine   = layer(uv * 1.0 + drift * 1.7 + 3.3, 19.0, t * 1.2);

  let traces = coarse.x * 0.55 + fine.x * 0.32;
  let pads   = coarse.y * 0.7  + fine.y * 0.4;

  // Base: el mismo #1d1d1f del sistema, apenas modulado para dar profundidad.
  let base = vec3f(0.113, 0.113, 0.121);
  let vign = 1.0 - 0.55 * length(uv - vec2f(u.res.x / u.res.y * 0.5, 0.5));

  // Las trazas son metal frío; los pads llevan el cobre de la marca (#e89a4d).
  let metal  = vec3f(0.62, 0.64, 0.68);
  let copper = vec3f(0.910, 0.604, 0.302);

  var col = base;
  col += metal  * traces * 0.22 * vign;
  col += copper * pads   * 0.60 * vign;

  // Destello de cobre que barre la placa cada tanto, muy sutil.
  let sweep = exp(-pow((uv.x + uv.y - fract(t * 0.045) * 3.0), 2.0) * 5.0);
  col += copper * traces * sweep * 0.35;

  return vec4f(col * u.fade, 1.0);
}
`;

export interface BoardHandle {
  destroy(): void;
}

export async function initBoard(canvas: HTMLCanvasElement): Promise<BoardHandle | null> {
  if (!('gpu' in navigator)) return null;

  try {
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) return null;
    const device = await adapter.requestDevice();

    const ctx = canvas.getContext('webgpu');
    if (!ctx) return null;

    const format = navigator.gpu.getPreferredCanvasFormat();
    ctx.configure({ device, format, alphaMode: 'opaque' });

    const module = device.createShaderModule({ code: WGSL });
    const pipeline = device.createRenderPipeline({
      layout: 'auto',
      vertex: { module, entryPoint: 'vs' },
      fragment: { module, entryPoint: 'fs', targets: [{ format }] },
      primitive: { topology: 'triangle-list' },
    });

    const uniform = device.createBuffer({
      size: 16, // vec2f + f32 + f32
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    const bindGroup = device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: [{ binding: 0, resource: { buffer: uniform } }],
    });

    // Tope de 2 para no castigar pantallas Retina grandes.
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(r.width * dpr));
      canvas.height = Math.max(1, Math.floor(r.height * dpr));
    };
    resize();

    let raf = 0;
    let visible = true;
    let running = false;
    const t0 = performance.now();
    const data = new Float32Array(4);

    const frame = () => {
      if (!running) return;
      const t = (performance.now() - t0) / 1000;
      // Entrada suave: evita el golpe al reemplazar la capa estática.
      const fade = Math.min(1, t / 1.2);

      data[0] = canvas.width;
      data[1] = canvas.height;
      data[2] = t;
      data[3] = fade;
      device.queue.writeBuffer(uniform, 0, data);

      const encoder = device.createCommandEncoder();
      const pass = encoder.beginRenderPass({
        colorAttachments: [
          {
            view: ctx.getCurrentTexture().createView(),
            clearValue: { r: 0, g: 0, b: 0, a: 1 },
            loadOp: 'clear',
            storeOp: 'store',
          },
        ],
      });
      pass.setPipeline(pipeline);
      pass.setBindGroup(0, bindGroup);
      pass.draw(3);
      pass.end();
      device.queue.submit([encoder.finish()]);

      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    // Pausa fuera de viewport: no gasta GPU ni batería si no se ve.
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !document.hidden) start();
        else stop();
      },
      { threshold: 0.01 },
    );
    io.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (visible) start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // Un solo frame para tener pixeles antes de revelar el canvas.
    running = true;
    frame();

    return {
      destroy() {
        stop();
        io.disconnect();
        ro.disconnect();
        document.removeEventListener('visibilitychange', onVisibility);
        device.destroy();
      },
    };
  } catch {
    // Cualquier fallo deja la capa estática en su lugar.
    return null;
  }
}
