// Minimal PNG encoder (8-bit RGB) for build-time cover images. Node only.
import { crc32, deflateSync } from 'node:zlib';

function chunk(type: string, data: Buffer): Buffer {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

/** Encode RGBA pixels as a PNG, enlarging every pixel to a `scale` x `scale` block. */
export function encodePng(rgba: Uint8ClampedArray, w: number, h: number, scale = 1): Buffer {
  const W = w * scale;
  const H = h * scale;
  const raw = Buffer.alloc((W * 3 + 1) * H); // each row: one filter byte (0 = none), then RGB
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const src = (Math.floor(y / scale) * w + Math.floor(x / scale)) * 4;
      raw.set(rgba.subarray(src, src + 3), y * (W * 3 + 1) + 1 + x * 3);
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(W, 0);
  header.writeUInt32BE(H, 4);
  header.set([8, 2, 0, 0, 0], 8); // bit depth 8, color type 2 (RGB)
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
