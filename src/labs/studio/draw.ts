import { contributions, predict, train, type Features, type History, type Net, type Sample } from "./model.ts";

// A drawing is stored as a 16x16 black-and-white grid: 32 bytes, small enough
// to travel inside a link, large enough to tell a cat from a kite.

export const GRID = 16;
export const BYTES = (GRID * GRID) / 8;

export type Point = { x: number; y: number };
export type Stroke = Point[];

/** Crop to the ink, scale to fit, centre, and rasterise. */
export function toGrid(strokes: Stroke[]): Uint8Array | null {
  const pts = strokes.flat();
  if (pts.length === 0) return null;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of pts) {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
  }
  const w = maxX - minX;
  const h = maxY - minY;
  const size = Math.max(w, h, 1e-6);
  const inner = GRID - 2;
  const k = inner / size;
  const ox = 1 + (inner - w * k) / 2;
  const oy = 1 + (inner - h * k) / 2;
  const bits = new Uint8Array(BYTES);
  const mark = (x: number, y: number) => {
    const cx = Math.min(GRID - 1, Math.max(0, Math.floor(x)));
    const cy = Math.min(GRID - 1, Math.max(0, Math.floor(y)));
    const i = cy * GRID + cx;
    bits[i >> 3] |= 1 << (i & 7);
  };
  for (const s of strokes) {
    for (let i = 0; i < s.length; i++) {
      const a = s[Math.max(0, i - 1)];
      const b = s[i];
      const ax = (a.x - minX) * k + ox;
      const ay = (a.y - minY) * k + oy;
      const bx = (b.x - minX) * k + ox;
      const by = (b.y - minY) * k + oy;
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 3));
      for (let t = 0; t <= steps; t++) mark(ax + ((bx - ax) * t) / steps, ay + ((by - ay) * t) / steps);
    }
  }
  return bits;
}

export function bit(bits: Uint8Array, x: number, y: number): number {
  if (x < 0 || y < 0 || x >= GRID || y >= GRID) return 0;
  const i = y * GRID + x;
  return (bits[i >> 3] >> (i & 7)) & 1;
}

// Features: softened ink (so near misses still match) and, in each 4x4 tile,
// which directions the lines run. Both are read straight off the grid.
const KERNEL = [
  [0.25, 0.5, 0.25],
  [0.5, 1, 0.5],
  [0.25, 0.5, 0.25],
];
const TILES = 4;
const DIRS: [number, number][] = [
  [1, 0],
  [0, 1],
  [1, 1],
  [1, -1],
];
const DIR_BASE = GRID * GRID;
const DIMS = DIR_BASE + TILES * TILES * DIRS.length;

function features(bits: Uint8Array, dx = 0, dy = 0): Features {
  const x = new Map<number, number>();
  const at = (cx: number, cy: number) => bit(bits, cx - dx, cy - dy);
  let inkNorm = 0;
  for (let cy = 0; cy < GRID; cy++) {
    for (let cx = 0; cx < GRID; cx++) {
      let v = 0;
      for (let ky = -1; ky <= 1; ky++) for (let kx = -1; kx <= 1; kx++) v += KERNEL[ky + 1][kx + 1] * at(cx + kx, cy + ky);
      if (v > 0) {
        x.set(cy * GRID + cx, v);
        inkNorm += v * v;
      }
    }
  }
  const s = 1.7 / Math.sqrt(inkNorm || 1);
  for (const [f, v] of x) x.set(f, v * s);

  const tile = GRID / TILES;
  const dir = new Map<number, number>();
  let dirNorm = 0;
  for (let cy = 0; cy < GRID; cy++) {
    for (let cx = 0; cx < GRID; cx++) {
      if (!at(cx, cy)) continue;
      DIRS.forEach(([ax, ay], d) => {
        const run = at(cx + ax, cy + ay) + at(cx - ax, cy - ay);
        if (!run) return;
        // Share each cell between its tile and the neighbours it sits near.
        const fx = (cx + 0.5) / tile - 0.5;
        const fy = (cy + 0.5) / tile - 0.5;
        for (let ty = Math.floor(fy); ty <= Math.floor(fy) + 1; ty++) {
          for (let tx = Math.floor(fx); tx <= Math.floor(fx) + 1; tx++) {
            if (tx < 0 || ty < 0 || tx >= TILES || ty >= TILES) continue;
            const w = (1 - Math.abs(fx - tx)) * (1 - Math.abs(fy - ty)) * run;
            if (w <= 0) continue;
            const id = DIR_BASE + (ty * TILES + tx) * DIRS.length + d;
            dir.set(id, (dir.get(id) ?? 0) + w);
          }
        }
      });
    }
  }
  for (const v of dir.values()) dirNorm += v * v;
  const k = 1.7 / Math.sqrt(dirNorm || 1);
  for (const [f, v] of dir) x.set(f, v * k);
  return { ids: [...x.keys()], values: [...x.values()] };
}

export type DrawModel = { net: Net; history: History };
export type DrawRow = { bits: Uint8Array; y: number };

const NUDGES: [number, number][] = [
  [0, 0],
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

export function trainDraw(rows: DrawRow[], classes: number): DrawModel {
  const samples: Sample[] = rows.flatMap((r) => NUDGES.map(([dx, dy]) => ({ x: features(r.bits, dx, dy), y: r.y })));
  return train(samples, classes, DIMS, { epochs: 90, rate: 1.4, decay: 0.0015 });
}

export function askDraw(m: DrawModel, bits: Uint8Array): number[] {
  return predict(m.net, features(bits));
}

/** Push per grid cell toward `label`, for painting over the drawing. */
export function explainDraw(m: DrawModel, bits: Uint8Array, label: number): Float64Array {
  const push = contributions(m.net, features(bits), label);
  const out = new Float64Array(GRID * GRID);
  const tile = GRID / TILES;
  const inkInTile = new Float64Array(TILES * TILES);
  for (let cy = 0; cy < GRID; cy++)
    for (let cx = 0; cx < GRID; cx++) if (bit(bits, cx, cy)) inkInTile[Math.floor(cy / tile) * TILES + Math.floor(cx / tile)]++;
  for (const [f, v] of push) {
    if (f < DIR_BASE) out[f] += v;
  }
  for (let cy = 0; cy < GRID; cy++) {
    for (let cx = 0; cx < GRID; cx++) {
      if (!bit(bits, cx, cy)) continue;
      const t = Math.floor(cy / tile) * TILES + Math.floor(cx / tile);
      let sum = 0;
      for (let d = 0; d < DIRS.length; d++) sum += push.get(DIR_BASE + t * DIRS.length + d) ?? 0;
      out[cy * GRID + cx] += sum / (inkInTile[t] || 1);
    }
  }
  return out;
}
