// Procedural landscape: sky, sun, clouds, three hill ridges and their reflection in water.
// Pure functions with no DOM access, shared by the hero, the demo widget and the
// build-time cover generator.

export type RGB = [number, number, number];

export const hex = (s: string): RGB => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as RGB;

const scene = {
  skyTop: hex('#8fb9d6'),
  skyLow: hex('#f7e9d3'),
  cloud: hex('#ffffff'),
  sun: hex('#fff6d6'),
  hills: [hex('#9db4c6'), hex('#6f9494'), hex('#4b6f60')], // far to near
  water: hex('#7ea3b5'),
};

const HORIZON = 0.64; // fraction of the height where land meets water

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const smoothstep = (lo: number, hi: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
};

/** Deterministic hash of an integer lattice point, in [0, 1). */
export function hash(x: number, y: number, seed: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smooth value noise in [0, 1). */
function noise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const sx = smoothstep(0, 1, x - xi);
  const sy = smoothstep(0, 1, y - yi);
  return lerp(
    lerp(hash(xi, yi, seed), hash(xi + 1, yi, seed), sx),
    lerp(hash(xi, yi + 1, seed), hash(xi + 1, yi + 1, seed), sx),
    sy,
  );
}

/** Fractal noise: four octaves of value noise, normalized to [0, 1). */
export function fbm(x: number, y: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  for (let o = 0; o < 4; o++) {
    sum += amp * noise(x, y, seed + o);
    x *= 2;
    y *= 2;
    amp /= 2;
  }
  return sum / 0.9375;
}

/** Turn any string (a post slug, say) into a seed. */
export function seedFrom(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Render the landscape as RGBA pixels, `w * h * 4` bytes. */
export function landscape(w: number, h: number, { seed = 1 } = {}): Uint8ClampedArray {
  const s = scene;
  const aspect = w / h;
  const sunX = 0.2 + 0.6 * hash(1, 2, seed);
  const sunY = 0.2 + 0.12 * hash(3, 4, seed);

  // Color of the scene above the horizon at (u, v), both in [0, 1].
  const above = (u: number, v: number): RGB => {
    const x = u * aspect;
    let c = mix(s.skyTop, s.skyLow, smoothstep(0, HORIZON, v));

    const sunDist = Math.hypot(x - sunX * aspect, v - sunY);
    c = mix(c, s.sun, 0.45 * Math.exp(-sunDist * 7)); // glow
    c = mix(c, s.sun, smoothstep(0.065, 0.055, sunDist)); // disc

    const cloud = smoothstep(0.5, 0.78, fbm(x * 1.6, v * 6, seed + 10));
    c = mix(c, s.cloud, 0.75 * cloud * (1 - v / HORIZON));

    s.hills.forEach((color, i) => {
      const ridge = HORIZON - (0.16 - 0.06 * i) - (0.55 - 0.13 * i) * (fbm(x * (1.1 + 0.9 * i), i, seed + 20 + i) - 0.42);
      if (v > ridge) c = mix(color, s.skyLow, 0.4 - 0.2 * i); // farther ridges fade into haze
    });
    return c;
  };

  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = (x + 0.5) / w;
      const v = (y + 0.5) / h;
      let c: RGB;
      if (v < HORIZON) {
        c = above(u, v);
      } else {
        // Water: a rippled, vertically squashed reflection, tinted more with depth.
        const depth = (v - HORIZON) / (1 - HORIZON);
        const ripple = (noise(u * aspect * 5, y * 0.8, seed + 30) - 0.5) * 0.05 * (0.3 + depth);
        c = mix(above(u + ripple, HORIZON - depth * 0.5), s.water, 0.4 + 0.3 * depth);
      }
      out.set([c[0], c[1], c[2], 255], (y * w + x) * 4);
    }
  }
  return out;
}
