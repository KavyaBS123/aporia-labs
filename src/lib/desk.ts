// Procedural pixel-art scene: someone coding at a desk, headphones on, coffee at hand.
// `frame` (0 .. DESK_FRAMES - 1) animates it: typing, code appearing on the screen, steam,
// a nod to the music, a blink, and a clear lift–sip–set-down of the coffee. Pure functions with no DOM access, like landscape.ts.
import { hex, landscape, mix, type RGB } from './landscape';

/** Length of the animation loop, in frames. */
export const DESK_FRAMES = 48;

// The loop: type → reach → lift → sip → lower → set down → type.
const REACH = 16; // first frame with a hand on the mug
const GRAB = 3; // frames settling the grip before the lift
const LIFT = 5; // frames spent lifting, and again lowering
const SIP = 8; // frames spent drinking
const SET = 3; // frames settling the mug back on the desk
const BACK = REACH + GRAB + LIFT + SIP + LIFT + SET; // first frame typing again
const DRIFT = 24; // period of the steam and the music notes

const c = {
  wallTop: hex('#f5eee0'),
  wallLow: hex('#e4d6bf'),
  light: hex('#fffdf6'),
  frame: hex('#fffaf0'),
  frameShade: hex('#c9bba3'),
  deskTop: hex('#d2a678'),
  deskEdge: hex('#b98b5e'),
  deskFront: hex('#9a6f49'),
  chair: hex('#6a6f80'),
  hair: hex('#17131c'),
  skin: hex('#c88f68'),
  skinShade: hex('#b07a56'),
  eye: hex('#1a1410'),
  lip: hex('#a55a58'),
  glasses: hex('#6b4a3a'),
  blazer: hex('#2f4c5c'),
  sleeve: hex('#3b5d6e'),
  stripe: hex('#1e303d'),
  stripeWarm: hex('#4b3746'),
  top: hex('#111318'),
  phones: hex('#ffffff'),
  phonesShade: hex('#d8d4cc'),
  laptop: hex('#c6cbd5'),
  laptopDark: hex('#8a91a0'),
  screen: hex('#161b2b'),
  code: [hex('#7fd1b9'), hex('#f2c97d'), hex('#c792ea'), hex('#8fb4ff')],
  mug: hex('#fbf8f1'),
  mugShade: hex('#d3ccbd'),
  coffee: hex('#5a3a26'),
  steam: hex('#a2957f'),
  note: hex('#476b7b'),
  pot: hex('#b5654a'),
  leaf: hex('#4f7d5a'),
  leafDark: hex('#3b6248'),
};

// The code being typed: [indent, length] of each line, in screen cells.
const codeLines = [
  [0, 8],
  [2, 6],
  [2, 9],
  [4, 5],
  [2, 7],
  [0, 4],
];

/** Render frame `frame` of the scene as RGBA pixels, `w * h * 4` bytes. */
export function desk(w: number, h: number, { seed = 1, frame = 0 } = {}): Uint8ClampedArray {
  const out = new Uint8ClampedArray(w * h * 4);
  const wide = w >= h;

  // Drawing helpers. Coordinates are grid cells; anything off the grid is ignored.
  const dot = (x: number, y: number, color: RGB, alpha = 1) => {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = (y * w + x) * 4;
    const under: RGB = [out[i], out[i + 1], out[i + 2]];
    out.set([...mix(under, color, alpha), 255], i);
  };
  const rect = (x0: number, y0: number, x1: number, y1: number, color: RGB) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) dot(x, y, color);
  };
  const ellipse = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    color: RGB,
    only: (x: number, y: number) => boolean = () => true,
  ) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && only(x, y)) dot(x, y, color);
      }
    }
  };
  const line = (x0: number, y0: number, x1: number, y1: number, thickness: number, color: RGB) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(x0 + ((x1 - x0) * s) / steps);
      const y = Math.round(y0 + ((y1 - y0) * s) / steps);
      rect(x, y, x + thickness - 1, y + thickness - 1, color);
    }
  };

  // Layout. The desk runs along the bottom. On wide grids the person sits at its right end with
  // the window beside them, leaving the left for the wordmark; on tall grids the window is at the
  // top and the person at the bottom, with the wordmark between. Everything on the desk is
  // placed relative to (ox, oy): ox is the left edge of the group, oy the desk's top row.
  const ox = wide ? w - 62 : Math.round((w - 60) / 2);
  const oy = wide ? h - 14 : h - 22;
  const win = wide
    ? { x: Math.round(0.47 * w), y: Math.round(0.1 * h), w: Math.round(0.24 * w), h: Math.round(0.4 * h) }
    : { x: Math.round(0.14 * w), y: Math.round(0.07 * h), w: Math.round(0.72 * w), h: Math.round(0.26 * h) };

  // Wall, lit by the window.
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const glow = Math.exp(-(((x - win.x - win.w / 2) / (0.9 * win.w)) ** 2 + ((y - win.y - win.h / 2) / (0.9 * win.h)) ** 2));
      dot(x, y, mix(mix(c.wallTop, c.wallLow, y / h), c.light, 0.6 * glow));
    }
  }

  // Window: the landscape outside, in a frame with a cross.
  const view = landscape(win.w, win.h, { seed });
  for (let y = 0; y < win.h; y++) {
    for (let x = 0; x < win.w; x++) {
      const i = (y * win.w + x) * 4;
      dot(win.x + x, win.y + y, [view[i], view[i + 1], view[i + 2]]);
    }
  }
  const [wx1, wy1] = [win.x + win.w - 1, win.y + win.h - 1];
  rect(win.x - 2, win.y - 2, wx1 + 2, win.y - 1, c.frame);
  rect(win.x - 2, wy1 + 1, wx1 + 2, wy1 + 2, c.frame);
  rect(win.x - 2, win.y, win.x - 1, wy1, c.frame);
  rect(wx1 + 1, win.y, wx1 + 2, wy1, c.frame);
  rect(win.x + (win.w >> 1), win.y, win.x + (win.w >> 1), wy1, c.frame);
  rect(win.x, win.y + (win.h >> 1), wx1, win.y + (win.h >> 1), c.frame);
  rect(win.x - 3, wy1 + 3, wx1 + 3, wy1 + 3, c.frameShade); // sill

  // Desk.
  rect(0, oy, w - 1, oy + 1, c.deskTop);
  rect(0, oy + 2, w - 1, oy + 2, c.deskEdge);
  rect(0, oy + 3, w - 1, h - 1, c.deskFront);

  // Plant, on wide grids only.
  if (wide) {
    const px = Math.round(0.37 * w);
    ellipse(px - 3, oy - 12, 3, 5, c.leafDark);
    ellipse(px + 3, oy - 11, 3, 4, c.leafDark);
    ellipse(px, oy - 14, 2.5, 6, c.leaf);
    rect(px - 3, oy - 6, px + 3, oy - 1, c.pot);
  }

  // From here on, (x, y) are relative to the group's origin.
  const at = (x: number, y: number, color: RGB, alpha = 1) => dot(ox + x, oy + y, color, alpha);
  const box = (x0: number, y0: number, x1: number, y1: number, color: RGB) => rect(ox + x0, oy + y0, ox + x1, oy + y1, color);

  // Chair back, then the blazer: striped, with rounded shoulders and a dark top at the collar.
  box(51, -24, 55, -1, c.chair);
  for (let y = -20; y <= -1; y++) {
    const inset = Math.max(0, -17 - y);
    for (let x = 37 + inset; x <= 53 - inset; x++) {
      at(x, y, x % 9 === 4 ? c.stripeWarm : x % 3 === 0 ? c.stripe : c.blazer);
    }
  }
  box(38, -18, 39, -13, c.top);
  at(40, -19, c.top);

  // Long hair down the back, slightly wavy.
  for (let y = -32; y <= -8; y++) box(45, y, 52 + Math.round(Math.sin(y * 0.7)), y, c.hair);

  // How far the mug is lifted: 0 on the desk, 1 at the mouth. Ease in and out of the sip.
  const holding = frame >= REACH && frame < BACK;
  const sinceGrab = frame - REACH;
  const sinceLift = sinceGrab - GRAB;
  const liftUp = sinceLift < 0 ? 0 : Math.min(1, (sinceLift + 1) / LIFT);
  const liftDown = sinceLift < LIFT + SIP ? 1 : Math.max(0, 1 - (sinceLift - LIFT - SIP + 1) / LIFT);
  const lift = !holding ? 0 : Math.min(liftUp, liftDown);
  const sipping = holding && sinceLift >= LIFT && sinceLift < LIFT + SIP;
  const tip = sipping ? Math.min(1, Math.min(sinceLift - LIFT + 1, LIFT + SIP - sinceLift) / 2) : 0;

  // Head: nod to the music while typing; stay still while drinking (mug comes to her).
  const nod = holding ? 0 : Math.floor(frame / 3) % 2;
  const blink = frame === 10 || (sipping && tip > 0.4);
  box(41, -23, 45, -20, c.skinShade); // neck
  ellipse(ox + 41.5, oy - 30 + nod, 6, 7, c.skin);
  at(35, -29 + nod, c.skin); // nose
  ellipse(ox + 43, oy - 32 + nod, 7.5, 8, c.hair, (x, y) => {
    const [dx, dy] = [x - ox, y - oy - nod];
    return dy < -35 || dx >= 43 || (dx >= 40 && dy < -33);
  });
  box(37, -34 + nod, 39, -34 + nod, c.hair); // eyebrow
  at(38, -31 + nod, blink ? c.skinShade : c.eye);
  box(37, -26 + nod, 38, -26 + nod, c.lip);

  // Round glasses: a ring around the eye and an arm back to the ear.
  for (const d of [-1, 0, 1]) {
    at(38 + d, -33 + nod, c.glasses);
    at(38 + d, -29 + nod, c.glasses);
    at(36, -31 + d + nod, c.glasses);
    at(40, -31 + d + nod, c.glasses);
  }
  box(41, -31 + nod, 42, -31 + nod, c.glasses);

  // Headphones: a band over the hair and a cup on the ear.
  for (let x = 38; x <= 47; x++) at(x, -40 + nod + Math.round(((x - 43) / 4.5) ** 2 * 1.6), c.phones);
  ellipse(ox + 45, oy - 30 + nod, 3, 3.5, c.phones);
  ellipse(ox + 45, oy - 30 + nod, 1.4, 1.8, c.phonesShade);

  // Music notes drifting up from the headphones.
  for (const n of [0, 1]) {
    const t = ((frame + n * 12) % DRIFT) / DRIFT;
    const [x, y] = [54 + n * 3 + Math.round(Math.sin(t * 9 + n)), -38 - Math.round(t * 9)];
    const fade = 0.9 * (1 - t);
    at(x, y, c.note, fade);
    at(x + 1, y, c.note, fade);
    at(x + 1, y - 1, c.note, fade);
    at(x + 1, y - 2, c.note, fade);
    at(x + 2, y - 2, c.note, fade);
  }

  // Laptop: a base on the desk and a screen leaning back, with code on it.
  box(14, -2, 33, -1, c.laptop);
  for (let x = 19; x <= 31; x += 2) at(x, -2, c.laptopDark);
  const screenLeft = (y: number) => 14 - Math.round((-3 - y) * 0.2);
  for (let y = -17; y <= -3; y++) {
    const x0 = screenLeft(y);
    box(x0, y, x0 + 15, y, y === -17 || y === -3 ? c.laptopDark : c.screen);
    at(x0, y, c.laptopDark);
    at(x0 + 15, y, c.laptopDark);
  }
  const typingFrames = frame < REACH ? frame : REACH + Math.max(0, frame - BACK);
  let typed = Math.floor((typingFrames / (DESK_FRAMES - BACK + REACH)) * 48); // characters typed so far this loop
  codeLines.forEach(([indent, length], k) => {
    const y = -15 + k * 2;
    const shown = Math.min(length, typed);
    for (let j = 0; j < shown; j++) {
      if (j % 4 !== 3) at(screenLeft(y) + 2 + indent + j, y, c.code[(k + (j >> 2)) % c.code.length]); // gaps between words
    }
    if (typed >= 0 && typed <= length && frame % 2 === 0) at(screenLeft(y) + 2 + indent + shown, y, c.light); // cursor
    typed -= length + 1;
  });

  // The mug sits in front of the keyboard gap so it stays readable. (mx, my) is its top left.
  // While sipping it rises to the mouth and tips toward her a little.
  const mx = Math.round(34 - 4 * lift - tip);
  const my = Math.round(-7 - 20 * lift - tip);

  // Arms and hands. Typing: both hands alternate on the keys. Drinking: the far hand rests,
  // the near arm bends at the elbow and carries the mug by its handle.
  const press = holding ? 0 : frame % 2;
  const [ex, ey] = [Math.round(43 - 3 * lift), Math.round(-8 - 6 * lift)]; // elbow
  box(24, -5 - press, 27, -4 - press + 1, c.skinShade); // far hand, always near the keys
  line(ox + 45, oy - 16, ox + ex, oy + ey, 4, c.sleeve);
  if (holding) line(ox + ex, oy + ey, ox + mx - 1, oy + my + 3, 3, c.sleeve);
  else line(ox + ex, oy + ey, ox + 32, oy - 6, 3, c.sleeve);

  // Mug with a handle. Steam only while it sits on the desk; coffee rim hides against her lip on a sip.
  box(mx, my, mx + 5, my + 6 - Math.round(tip), c.mug);
  box(mx + 5, my + 1, mx + 5, my + 6 - Math.round(tip), c.mugShade);
  if (!sipping) box(mx + 1, my, mx + 4, my, c.coffee);
  else {
    box(mx + 1, my + 1, mx + 3, my + 1, c.coffee);
    at(mx + 4, my, c.mug); // tipped rim
  }
  for (const [x, y] of [[-1, 1], [-2, 1], [-3, 2], [-3, 3], [-2, 4], [-1, 4]]) at(mx + x, my + y, c.mugShade);
  if (holding) box(mx - 3, my + 2, mx - 1, my + 4 - Math.round(tip), c.skin);
  else box(28, -6 + press, 32, -4 + press, c.skin);
  if (lift === 0) {
    for (const s of [0, 1, 2]) {
      const t = ((frame + s * 8) % DRIFT) / DRIFT;
      const x = mx + 2 + (s % 2) + Math.round(Math.sin(t * 9 + s * 2) * 1.3);
      const y = my - 2 - Math.round(t * 11);
      at(x, y, c.steam, 0.75 * (1 - t));
      at(x, y - 1, c.steam, 0.5 * (1 - t));
    }
  }

  return out;
}
