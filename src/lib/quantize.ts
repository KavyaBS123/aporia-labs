// Color quantization: a median-cut palette, then Floyd–Steinberg error diffusion.

interface Box {
  pixels: number[]; // byte offsets into the RGBA source
  channel: number; // channel with the widest spread of values
  range: number; // that spread
}

function makeBox(src: Uint8ClampedArray, pixels: number[]): Box {
  let channel = 0;
  let range = -1;
  for (let c = 0; c < 3; c++) {
    let lo = 255;
    let hi = 0;
    for (const p of pixels) {
      const v = src[p + c];
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    if (hi - lo > range) {
      range = hi - lo;
      channel = c;
    }
  }
  return { pixels, channel, range };
}

/** Median cut: keep halving the most spread-out box of pixels until there are `colors` boxes. */
export function medianCut(src: Uint8ClampedArray, colors: number): number[][] {
  const all = Array.from({ length: src.length / 4 }, (_, i) => i * 4);
  const boxes = [makeBox(src, all)];
  while (boxes.length < colors) {
    let widest = 0;
    boxes.forEach((box, i) => {
      if (box.range > boxes[widest].range) widest = i;
    });
    const { pixels, channel, range } = boxes[widest];
    if (range === 0) break; // every box is a single color already
    pixels.sort((a, b) => src[a + channel] - src[b + channel]);
    const mid = pixels.length >> 1;
    boxes.splice(widest, 1, makeBox(src, pixels.slice(0, mid)), makeBox(src, pixels.slice(mid)));
  }
  // Each box becomes one palette entry: the mean color of its pixels.
  return boxes.map(({ pixels }) =>
    [0, 1, 2].map((c) => pixels.reduce((sum, p) => sum + src[p + c], 0) / pixels.length),
  );
}

/** Reduce an RGBA image to `colors` colors, with a palette chosen from the image itself. */
export function quantize(
  src: Uint8ClampedArray,
  w: number,
  h: number,
  colors: number,
  dither = true,
): Uint8ClampedArray {
  return applyPalette(src, w, h, medianCut(src, colors), dither);
}

/**
 * Redraw an RGBA image using only the colors in `palette`. With `dither` on, each pixel's
 * rounding error is pushed onto its unvisited neighbors (Floyd–Steinberg: 7, 3, 5, 1 sixteenths).
 */
export function applyPalette(
  src: Uint8ClampedArray,
  w: number,
  h: number,
  palette: number[][],
  dither = true,
): Uint8ClampedArray {
  const work = Float32Array.from(src);
  const out = new Uint8ClampedArray(src.length);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const r = work[i];
      const g = work[i + 1];
      const b = work[i + 2];

      let nearest = palette[0];
      let best = Infinity;
      for (const color of palette) {
        const d = (r - color[0]) ** 2 + (g - color[1]) ** 2 + (b - color[2]) ** 2;
        if (d < best) {
          best = d;
          nearest = color;
        }
      }
      out.set([nearest[0], nearest[1], nearest[2], 255], i);
      if (!dither) continue;

      for (let c = 0; c < 3; c++) {
        const err = work[i + c] - nearest[c];
        if (x + 1 < w) work[i + 4 + c] += (err * 7) / 16;
        if (y + 1 < h) {
          const below = i + w * 4 + c;
          if (x > 0) work[below - 4] += (err * 3) / 16;
          work[below] += (err * 5) / 16;
          if (x + 1 < w) work[below + 4] += err / 16;
        }
      }
    }
  }
  return out;
}
