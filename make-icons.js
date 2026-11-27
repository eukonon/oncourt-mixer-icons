// Draws the two app icons (tennis.png and pickleball.png, 512x512) with no libraries:
// a rounded square with the court's lines and the ball on top.
// Run:  node make-icons.js
// Edit the colours or the shapes below and run it again to change the icons.

const fs = require('fs'), path = require('path'), zlib = require('zlib');

const SIZE = 512, SUPER = 4;                  // 4x4 samples per pixel for smooth edges
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const dist = (x, y, cx, cy) => Math.hypot(x - cx, y - cy);

const C = SIZE / 2;                           // centre
const CORNER = 104;                           // corner radius of the rounded square
const BALL = 118;                             // ball radius
const LINE = 7;                               // court line width
const WHITE = hex('#f4f8f2');

// distance from a point to a line segment
function segment(x, y, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)));
  return dist(x, y, x1 + t * dx, y1 + t * dy);
}
const onAny = (x, y, lines) => lines.some(([x1, y1, x2, y2]) => segment(x, y, x1, y1, x2, y2) < LINE / 2);

// inside the rounded square?
function inside(x, y) {
  const qx = Math.abs(x - C) - (C - CORNER), qy = Math.abs(y - C) - (C - CORNER);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) <= CORNER;
}

// Court lines (seen from above, the net across the middle).
const L = 84, Rt = 428, T = 64, B = 448;      // outer rectangle
const rectangle = [[L, T, Rt, T], [Rt, T, Rt, B], [Rt, B, L, B], [L, B, L, T]];
const net = [[L, C, Rt, C]];

const tennisLines = [
  ...rectangle, ...net,
  [L + 42, T, L + 42, B], [Rt - 42, T, Rt - 42, B],                 // singles sidelines
  [L + 42, C - 120, Rt - 42, C - 120], [L + 42, C + 120, Rt - 42, C + 120],   // service lines
  [C, C - 120, C, C + 120]                                          // centre service line
];

const pickleballLines = [
  ...rectangle, ...net,
  [L, C - 82, Rt, C - 82], [L, C + 82, Rt, C + 82],                 // kitchen (non-volley) lines
  [C, T, C, C - 82], [C, C + 82, C, B]                              // centre lines
];

// A drawing: (x, y) -> [r, g, b, alpha 0..1]
function tennis(x, y) {
  if (!inside(x, y)) return [0, 0, 0, 0];
  const bg = hex('#1f5a3d'), ball = hex('#d6f04f');
  if (dist(x, y, C, C) <= BALL) {
    // two curved white seams: arcs of big circles whose centres lie far to the left and right of the ball
    const seam = Math.abs(dist(x, y, C - 1.45 * BALL, C) - 1.05 * BALL) < 0.075 * BALL ||
                 Math.abs(dist(x, y, C + 1.45 * BALL, C) - 1.05 * BALL) < 0.075 * BALL;
    return [...(seam ? WHITE : ball), 1];
  }
  return [...(onAny(x, y, tennisLines) ? WHITE : bg), 1];
}

const HOLES = [[-0.42, -0.38], [0.12, -0.62], [0.56, -0.2], [-0.68, 0.08], [-0.12, -0.04], [0.36, 0.2],
               [-0.4, 0.5], [0.1, 0.62], [0.62, 0.5]];

function pickleball(x, y) {
  if (!inside(x, y)) return [0, 0, 0, 0];
  const bg = hex('#265c96'), ball = hex('#d6f04f'), hole = hex('#2a5b9b');
  if (dist(x, y, C, C) <= BALL) {
    const inHole = HOLES.some(([hx, hy]) => dist(x, y, C + hx * BALL, C + hy * BALL) < 0.115 * BALL);
    return [...(inHole ? hole : ball), 1];
  }
  return [...(onAny(x, y, pickleballLines) ? WHITE : bg), 1];
}

function render(draw) {
  const rows = [];
  for (let py = 0; py < SIZE; py++) {
    const row = Buffer.alloc(1 + SIZE * 4);   // filter byte 0, then RGBA
    for (let px = 0; px < SIZE; px++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < SUPER; sy++) for (let sx = 0; sx < SUPER; sx++) {
        const [cr, cg, cb, ca] = draw(px + (sx + 0.5) / SUPER, py + (sy + 0.5) / SUPER);
        r += cr * ca; g += cg * ca; b += cb * ca; a += ca;   // average with the alpha as weight
      }
      const n = SUPER * SUPER;
      row[1 + px * 4] = a ? Math.round(r / a) : 0;
      row[2 + px * 4] = a ? Math.round(g / a) : 0;
      row[3 + px * 4] = a ? Math.round(b / a) : 0;
      row[4 + px * 4] = Math.round(255 * a / n);
    }
    rows.push(row);
  }
  return png(Buffer.concat(rows));
}

function chunk(type, data) {
  const length = Buffer.alloc(4); length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(body) >>> 0);
  return Buffer.concat([length, body, crc]);
}

function png(scanlines) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(SIZE, 0); header.writeUInt32BE(SIZE, 4);
  header[8] = 8; header[9] = 6;   // 8 bits per channel, RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header), chunk('IDAT', zlib.deflateSync(scanlines, { level: 9 })), chunk('IEND', Buffer.alloc(0))
  ]);
}

for (const [name, draw] of [['tennis', tennis], ['pickleball', pickleball]]) {
  fs.writeFileSync(path.join(__dirname, name + '.png'), render(draw));
  console.log('wrote', name + '.png');
}
