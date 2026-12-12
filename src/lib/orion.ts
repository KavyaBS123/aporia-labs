// Procedural night sky: the constellation Orion over a dark ridge.
// Pure functions with no DOM access, like landscape.ts.
import { fbm, hash, hex, mix, smoothstep, type RGB } from './landscape';

const sky = {
  top: hex('#040714'),
  low: hex('#1b2a52'),
  cloudA: hex('#3a2f6b'), // violet dust
  cloudB: hex('#1d4a5c'), // teal dust
  star: hex('#eef3ff'),
  line: hex('#8fa6d8'),
  nebula: hex('#d77fa8'),
  ground: hex('#03050c'),
};

// Orion's stars as degrees from the middle of the belt: x to the right, y down.
// `size` is the radius of the star's core in grid cells on a 160 x 90 grid.
const stars = {
  betelgeuse: { x: -5.1, y: -7.4, size: 1.5, color: hex('#ffb07c') },
  bellatrix: { x: 2.4, y: -6.4, size: 1.15, color: hex('#dfe8ff') },
  meissa: { x: -0.1, y: -9.9, size: 0.8, color: hex('#dfe8ff') },
  alnitak: { x: -1.5, y: 1.9, size: 1.1, color: hex('#e6eeff') },
  alnilam: { x: -0.4, y: 1.2, size: 1.15, color: hex('#e6eeff') },
  mintaka: { x: 0.7, y: 0.3, size: 1.05, color: hex('#e6eeff') },
  saiph: { x: -3.2, y: 9.7, size: 1.05, color: hex('#dfe8ff') },
  rigel: { x: 5.1, y: 8.2, size: 1.6, color: hex('#c9dcff') },
  hatysa: { x: -0.15, y: 5.9, size: 0.7, color: hex('#e6eeff') }, // tip of the sword
};
type Star = keyof typeof stars;

// The stick figure: head, shoulders, belt, feet.
const lines: [Star, Star][] = [
  ['meissa', 'betelgeuse'],
  ['meissa', 'bellatrix'],
  ['betelgeuse', 'alnitak'],
  ['bellatrix', 'mintaka'],
  ['alnitak', 'alnilam'],
  ['alnilam', 'mintaka'],
  ['alnitak', 'saiph'],
  ['mintaka', 'rigel'],
];

const NEBULA = { x: -0.1, y: 5.2 }; // the Orion Nebula, in the sword

/** Distance from point (px, py) to the segment (ax, ay)-(bx, by). */
function segmentDistance(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

/** Render the night sky as RGBA pixels, `w * h * 4` bytes. */
export function orion(w: number, h: number, { seed = 1 } = {}): Uint8ClampedArray {
  // Keep the constellation clear of the wordmark in the middle of the hero:
  // on wide grids it stands to the right, on tall grids near the top. It also stays away
  // from the edges, which are cropped when the screen's shape differs from the grid's.
  const wide = w >= h;
  const cx = wide ? 0.76 * w : 0.5 * w;
  const cy = wide ? 0.5 * h : 0.28 * h;
  const cellsPerDegree = wide ? 0.033 * h : 0.014 * h;
  const cellScale = Math.min(w, h) / 90; // star sizes are given for a 90-cell short side

  const place = (p: { x: number; y: number }) => ({ x: cx + p.x * cellsPerDegree, y: cy + p.y * cellsPerDegree });
  const placed = Object.values(stars).map((star) => ({ ...star, ...place(star), size: star.size * cellScale }));
  const segments = lines.map(([a, b]) => ({ a: place(stars[a]), b: place(stars[b]) }));
  const nebula = place(NEBULA);

  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const u = px / Math.min(w, h); // same noise scale on wide and tall grids
      const v = py / Math.min(w, h);

      // Sky, with two drifts of dust.
      let c: RGB = mix(sky.top, sky.low, smoothstep(0, 1, py / h) ** 1.5);
      c = mix(c, sky.cloudA, 0.55 * smoothstep(0.45, 0.8, fbm(u * 1.4 + 3, v * 2.2, seed)));
      c = mix(c, sky.cloudB, 0.45 * smoothstep(0.5, 0.85, fbm(u * 1.8, v * 1.6 + 7, seed + 5)));

      // Field stars: a few cells, at varying brightness.
      const chance = hash(x, y, seed + 40);
      if (chance > 0.984) c = mix(c, sky.star, 0.25 + 0.75 * hash(x, y, seed + 41) ** 3);

      // The Orion Nebula, the figure's lines, then its stars with a soft halo.
      c = mix(c, sky.nebula, 0.5 * Math.exp(-((Math.hypot(px - nebula.x, py - nebula.y) / (1.6 * cellScale)) ** 2)));
      for (const { a, b } of segments) {
        if (segmentDistance(px, py, a.x, a.y, b.x, b.y) < 0.5) c = mix(c, sky.line, 0.22);
      }
      for (const star of placed) {
        const d = Math.hypot(px - star.x, py - star.y) / star.size;
        c = mix(c, star.color, Math.min(1, Math.exp(-d * d) + 0.3 * Math.exp(-d / 2.5)));
      }

      // A dark ridge along the bottom.
      const ridge = h * (0.93 - 0.1 * (fbm((px / w) * (wide ? 3 : 1.5), 0, seed + 60) - 0.4));
      if (py > ridge) c = sky.ground;

      out.set([c[0], c[1], c[2], 255], (y * w + x) * 4);
    }
  }
  return out;
}
