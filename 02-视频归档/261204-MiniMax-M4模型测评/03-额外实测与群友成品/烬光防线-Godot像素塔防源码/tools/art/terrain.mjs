// Terrain for each battlefield: ground, path, obstacles, light. Everything is seeded, so a map always comes out the same.
import { Canvas, Rng, hex, pal, shade, hash2, vnoise, fbm, bayer } from "./pixel.mjs";

export const W = 640, H = 360, TOP = 20, BOTTOM = 316, PATH_HALF = 15;

const THEMES = {
  meadow: {
    ground: pal(["#172a32", "#1c343b", "#223e43"]),
    tuft: pal(["#2a5246", "#39705a", "#4f8f6a"]),
    flowers: pal(["#f4e8a8", "#cfa8f0", "#e8f4ff", "#ff9ab0"]),
    stones: pal(["#4a4458", "#585166", "#675e75"]), stoneHi: hex("#847a91"), stoneLo: hex("#3a3544"), mortar: hex("#292633"),
    cell: 7, kind: "cobble",
    glow: { portal: hex("#8a5cf0"), core: hex("#ff8a9a") },
    big: ["pond", "pond", "pond"], mid: ["tree", "tree", "tree", "tree", "tree", "rock"], small: ["rock", "shroom", "bush", "bush", "pillar", "pillar"],
  },
  frost: {
    ground: pal(["#323f5e", "#3b4a6c", "#45567b"]),
    tuft: pal(["#566a92", "#7589b2", "#aec2e6"]),
    flowers: pal(["#d0e0ff", "#ffffff", "#9fd0ff"]),
    stones: pal(["#222b42", "#2a3450", "#333f5e"]), stoneHi: hex("#4c5e84"), stoneLo: hex("#1a2236"), mortar: hex("#161d2e"),
    cell: 8, kind: "cobble",
    glow: { portal: hex("#8a5cf0"), core: hex("#ff8a9a"), crystal: hex("#6fc8ff") },
    big: ["lake", "lake"], mid: ["pine", "pine", "pine", "pine", "crystal", "rock"], small: ["crystal", "rock", "pine", "pillar"],
  },
  forge: {
    ground: pal(["#1d1820", "#241e29", "#2c2533"]),
    tuft: pal(["#3a2020", "#5a1a14", "#b0301a"]),
    flowers: pal(["#ff8a2a", "#ffc46a", "#5a1a14"]),
    stones: pal(["#3a3340", "#463e4d", "#544a5b"]), stoneHi: hex("#74697c"), stoneLo: hex("#2a2530"), mortar: hex("#1c1820"),
    cell: 10, kind: "plate",
    glow: { portal: hex("#8a5cf0"), core: hex("#ff8a9a"), lava: hex("#ff6a1a") },
    big: ["lava", "lava", "lava"], mid: ["basalt", "basalt", "rock", "vent"], small: ["rock", "basalt", "vent", "vent"],
  },
  void: {
    ground: pal(["#171224", "#1e1830", "#27203c"]),
    tuft: pal(["#34294c", "#4a3a70", "#6a4aa0"]),
    flowers: pal(["#b48aff", "#6fe3ff", "#ffffff"]),
    stones: pal(["#463c62", "#554a78", "#655a8e"]), stoneHi: hex("#8579b0"), stoneLo: hex("#342b4c"), mortar: hex("#221a34"),
    cell: 9, kind: "flag",
    glow: { portal: hex("#8a5cf0"), core: hex("#ff8a9a"), crystal: hex("#9a5cf0") },
    big: ["rift", "rift"], mid: ["obelisk", "crystal", "crystal", "rock"], small: ["crystal", "rock", "obelisk", "pillar"],
  },
};

/** The path polyline, rounded exactly as PathData does in the game. */
export function pathPoints(ctrl) {
  const out = [];
  for (let i = 0; i < ctrl.length; i++) {
    const p = ctrl[i];
    if (i === 0 || i === ctrl.length - 1) { out.push(p); continue; }
    const a = ctrl[i - 1], b = ctrl[i + 1];
    const la = Math.hypot(p[0] - a[0], p[1] - a[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const r = Math.min(24, Math.min(la, lb) * 0.45);
    const p1 = [p[0] - ((p[0] - a[0]) / la) * r, p[1] - ((p[1] - a[1]) / la) * r];
    const p2 = [p[0] + ((b[0] - p[0]) / lb) * r, p[1] + ((b[1] - p[1]) / lb) * r];
    for (let k = 0; k <= 6; k++) {
      const t = k / 6, u = 1 - t;
      out.push([p1[0] * u * u + p[0] * 2 * t * u + p2[0] * t * t, p1[1] * u * u + p[1] * 2 * t * u + p2[1] * t * t]);
    }
  }
  return out;
}

function distField(paths) {
  const D = new Float32Array(W * H).fill(1e9);
  for (const pts of paths) {
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i], b = pts[i + 1];
      const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0]) - 60)), x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0]) + 60));
      const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1]) - 60)), y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1]) + 60));
      const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2));
        const d = Math.hypot(x - (a[0] + dx * t), y - (a[1] + dy * t));
        if (d < D[y * W + x]) D[y * W + x] = d;
      }
    }
  }
  return D;
}

/** One paving stone: the tone of its cell, lighter towards the top left, darker towards the bottom right. */
function cobble(x, y, cell, seed, T) {
  const gx = x / cell, gy = y / cell, ix = Math.floor(gx), iy = Math.floor(gy);
  let d1 = 9, d2 = 9, sx = 0, sy = 0, id = 0;
  for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
    const cx = ix + ox, cy = iy + oy;
    const px = cx + 0.2 + 0.6 * hash2(cx, cy, seed), py = cy + 0.2 + 0.6 * hash2(cx, cy, seed + 7);
    const d = Math.hypot(gx - px, gy - py);
    if (d < d1) { d2 = d1; d1 = d; id = cx * 131 + cy; sx = px; sy = py; } else if (d < d2) d2 = d;
  }
  if (d2 - d1 < 0.17) return T.mortar;
  const t = hash2(id, 3, seed), lit = -((gx - sx) + (gy - sy));
  const base = T.stones[Math.floor(t * T.stones.length)];
  if (lit > 0.34) return t > 0.5 ? T.stoneHi : T.stones[2];
  if (lit < -0.36) return T.stoneLo;
  return base;
}

function plate(x, y, cell, seed, T) {
  const cx = Math.floor(x / cell), cy = Math.floor(y / cell), lx = ((x % cell) + cell) % cell, ly = ((y % cell) + cell) % cell;
  if (lx === 0 || ly === 0) return T.mortar;
  const t = hash2(cx, cy, seed);
  if ((lx === 2 || lx === cell - 2) && (ly === 2 || ly === cell - 2)) return hex("#8a8090");
  if (lx === 1 || ly === 1) return t > 0.4 ? T.stoneHi : T.stones[2];
  if (lx === cell - 1 || ly === cell - 1) return T.stoneLo;
  return T.stones[Math.floor(t * T.stones.length)];
}

function flag(x, y, cell, seed, T) {
  const c = cobble(x, y, cell, seed, T);
  if (c === T.mortar) return c;
  // a few stones carry a glowing mark
  const gx = Math.floor(x / cell), gy = Math.floor(y / cell);
  if (hash2(gx, gy, seed + 3) < 0.12) {
    const lx = x - gx * cell, ly = y - gy * cell, g = hash2(gx, gy, seed + 9);
    if ((g < 0.33 && lx === 4 && ly > 2 && ly < 7) || (g >= 0.33 && g < 0.66 && ly === 4 && lx > 2 && lx < 7) || (g >= 0.66 && lx === ly && lx > 2 && lx < 7)) return hex("#b48aff");
  }
  return c;
}

function blobR(seed, base, rough) {
  return (a) => base * (1 - rough + rough * 2 * vnoise(Math.cos(a) * 1.6 + 7, Math.sin(a) * 1.6 + 7, seed));
}

function drawPond(cv, mask, o, rng, colors, glow) {
  const { x, y, r, seed } = o, R = blobR(seed, r, 0.22);
  const inside = (px, py) => { const a = Math.atan2(py - y, px - x); return Math.hypot(px - x, (py - y) * 1.25) <= R(a); };
  for (let py = Math.floor(y - r * 1.4); py <= y + r * 1.4; py++) for (let px = Math.floor(x - r * 1.4); px <= x + r * 1.4; px++) {
    if (!inside(px, py)) continue;
    const e = Math.min(inside(px - 2, py) ? 1 : 0, inside(px + 2, py) ? 1 : 0, inside(px, py - 2) ? 1 : 0, inside(px, py + 2) ? 1 : 0);
    const d = Math.hypot(px - x, (py - y) * 1.25) / R(Math.atan2(py - y, px - x));
    cv.set(px, py, e ? colors[Math.min(2, Math.floor(d * 2.4))] : colors[3]);
    if (e) mask.set(px, py, [255, 255, 255]);
  }
  for (let i = 0; i < 5; i++) {   // glints on the water
    const a = rng.range(0, 6.28), d = rng.range(0.1, 0.6) * r, gx = Math.round(x + Math.cos(a) * d), gy = Math.round(y + Math.sin(a) * d * 0.8);
    if (inside(gx, gy) && inside(gx + 2, gy)) for (let k = 0; k < 3; k++) cv.set(gx + k, gy, colors[4]);
  }
}

function drawLava(cv, mask, o, rng, glow) {
  const { x, y, r, seed } = o, R = blobR(seed, r, 0.28);
  const inside = (px, py) => { const a = Math.atan2(py - y, px - x); return Math.hypot(px - x, (py - y) * 1.25) <= R(a); };
  const L = pal(["#4a0c0c", "#8c1a10", "#d8481a", "#ff9a2a", "#ffe07a"]);
  for (let py = Math.floor(y - r * 1.5); py <= y + r * 1.5; py++) for (let px = Math.floor(x - r * 1.5); px <= x + r * 1.5; px++) {
    if (!inside(px, py)) continue;
    const edge = !inside(px - 1, py) || !inside(px + 1, py) || !inside(px, py - 1) || !inside(px, py + 1);
    const v = fbm(px / 9, py / 7, seed + 40, 2), w = Math.abs(v - 0.5);
    cv.set(px, py, edge ? hex("#1c1216") : w < 0.03 ? L[4] : w < 0.07 ? L[3] : w < 0.12 ? L[2] : w < 0.2 ? L[1] : L[0]);
    mask.set(px, py, [255, 255, 255]);
    if (!edge) cv.add(px, py, glow, 0.1);
  }
  for (let py = Math.floor(y - r * 2); py <= y + r * 2; py++) for (let px = Math.floor(x - r * 2); px <= x + r * 2; px++) {
    if (inside(px, py)) continue;
    const d = Math.hypot(px - x, (py - y) * 1.25) - R(Math.atan2(py - y, px - x));
    if (d < 14) cv.add(px, py, glow, 0.22 * (1 - d / 14) ** 2);
  }
}

function drawRift(cv, o, rng) {
  const { x, y, r, seed } = o, R = blobR(seed, r, 0.3);
  for (let py = Math.floor(y - r * 1.5); py <= y + r * 1.5; py++) for (let px = Math.floor(x - r * 1.5); px <= x + r * 1.5; px++) {
    const a = Math.atan2(py - y, px - x), d = Math.hypot(px - x, (py - y) * 1.3) / R(a);
    if (d > 1.22) continue;
    if (d > 1) { cv.set(px, py, d > 1.12 ? hex("#2a1a4a") : hex("#6a3ac0")); continue; }
    if (d > 0.9) { cv.set(px, py, hex("#a870f0")); continue; }
    cv.set(px, py, d < 0.35 ? hex("#040308") : hex("#0a0612"));
    if (hash2(px, py, seed) < 0.012) cv.set(px, py, rng.chance(0.3) ? hex("#b48aff") : hex("#ffffff"));
  }
}

function drawRock(cv, x, y, w, h, seed, C) {
  const pts = [], n = 7;
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + hash2(i, seed, 1) * 0.5; pts.push([x + Math.cos(a) * w * (0.75 + 0.25 * hash2(i, seed, 2)), y + Math.sin(a) * h * (0.7 + 0.3 * hash2(i, seed, 3))]); }
  cv.poly(pts, (px, py) => { const u = (px - x) / w, v = (py - y) / h; return u + v < -0.7 ? C[3] : u + v < -0.1 ? C[2] : u + v < 0.6 ? C[1] : C[0]; });
  cv.set(x - w * 0.3, y - h * 0.35, C[3]);
  cv.set(x + w * 0.2, y + h * 0.1, C[0]);
}

function drawTree(cv, x, y, s, seed, C, T) {
  cv.rect(x - 1, y - 6 * s, 3, 7 * s, T.trunk[0]);
  cv.rect(x - 1, y - 6 * s, 1, 7 * s, T.trunk[1]);
  const blobs = [[0, -11 * s, 6.5 * s], [-4 * s, -8 * s, 4.5 * s], [4 * s, -8 * s, 4.5 * s], [1 * s, -15 * s, 4 * s]];
  for (const [bx, by, br] of blobs) cv.disc(x + bx, y + by, br, (px, py) => { const u = (px - x - bx) / br, v = (py - y - by) / br, l = u + v; return l < -0.75 ? C[4] : l < -0.2 ? C[3] : l < 0.45 ? C[2] : C[1]; });
  cv.outline(hex("#0c1618"));
}

function drawBush(cv, x, y, s, seed, C) {
  cv.disc(x - 2 * s, y - 2 * s, 3 * s, (px, py) => ((px - x) / 3 + (py - y + 2 * s) / 3 < -0.6 ? C[3] : C[2]));
  cv.disc(x + 2 * s, y - 2 * s, 2.6 * s, (px, py) => ((px - x) / 3 + (py - y + 2 * s) / 3 < -0.3 ? C[3] : C[1]));
  cv.disc(x, y - 4 * s, 2.8 * s, C[3]);
  cv.outline(hex("#0c1618"));
}

function drawPine(cv, x, y, h, seed, C, snow) {
  for (let t = 0; t < 3; t++) {
    const ty = y - h + t * h * 0.28, hw = 3 + t * 2.2, th = h * 0.45;
    cv.poly([[x, ty], [x - hw, ty + th], [x + hw, ty + th]], (px, py) => (px < x - hw * 0.3 ? C[3] : px < x + hw * 0.35 ? C[2] : C[1]));
    for (let k = 0; k < hw; k++) if (hash2(x + k, ty + t, seed) < 0.75) cv.set(x - hw * 0.5 + k * 0.9, ty + th * (0.25 + 0.5 * hash2(k, t, seed)), snow[0]);
  }
  cv.rect(x - 1, y - 2, 2, 3, hex("#1a1418"));
  cv.outline(hex("#0a1016"));
}

function drawCrystal(cv, x, y, h, w, lean, C) {
  const tip = [x + lean, y - h], l = [x - w, y - h * 0.3], r = [x + w, y - h * 0.35], b = [x, y];
  cv.poly([tip, l, b], C[3]);
  cv.poly([tip, r, b], C[1]);
  cv.poly([[tip[0], tip[1]], [x - w * 0.2, y - h * 0.3], [x + w * 0.15, y - h * 0.32]], C[4]);
  cv.line(x, y - h * 0.32, x, y - 1, C[2]);
  cv.outline(hex("#0a1020"));
}

function drawShroom(cv, x, y, s, C) {
  cv.rect(x, y - 3 * s, 1, 3 * s, C.stem[0]);
  cv.rect(x - 2 * s, y - 5 * s, 5 * s, 2 * s, C.cap[0]);
  cv.rect(x - 1 * s, y - 6 * s, 3 * s, 1 * s, C.cap[1]);
  cv.set(x - 1 * s, y - 5 * s, C.cap[2]);
}

function drawBasalt(cv, x, y, s, seed, C) {
  const cols = [[-5, 9], [-1, 13], [3, 10], [6, 6]];
  for (const [dx, h] of cols) {
    const top = y - h * s * 0.8;
    cv.rect(x + dx * s * 0.7, top, 4, y - top, (px) => (px < x + dx * s * 0.7 + 1.2 ? C[2] : C[1]));
    cv.rect(x + dx * s * 0.7, top, 4, 1, C[3]);
  }
  cv.outline(hex("#0c0a10"));
}

function drawVent(cv, x, y, s, seed, C, glow) {
  cv.ellipse(x, y, 5 * s, 3 * s, (px, py, u, v) => (v < -0.3 ? C[2] : C[1]));
  cv.ellipse(x, y - 1, 3 * s, 1.6 * s, hex("#120a0c"));
  cv.ellipse(x, y - 1, 2 * s, 0.9 * s, hex("#ff8a2a"));
  cv.outline(hex("#0c0a10"));
  for (let py = y - 8; py < y; py++) for (let px = x - 7; px <= x + 7; px++) cv.add(px, py, glow, 0.2 * (1 - Math.hypot(px - x, (py - y + 1) * 1.6) / 8));
}

function drawObelisk(cv, x, y, h, seed, C) {
  cv.poly([[x - 3, y], [x - 2, y - h + 3], [x, y - h], [x + 2, y - h + 3], [x + 3, y]], (px) => (px < x - 1 ? C[3] : px < x + 1 ? C[2] : C[1]));
  cv.rect(x - 5, y - 2, 11, 3, C[1]);
  cv.rect(x - 5, y - 2, 11, 1, C[3]);
  for (let k = 0; k < 3; k++) cv.set(x, y - 6 - k * 4, hex("#6fe3ff"));
  cv.outline(hex("#0a0812"));
}

function drawPillar(cv, x, y, h, seed, C) {
  cv.rect(x - 3, y - h, 7, h, (px) => (px < x - 1 ? C[3] : px < x + 1 ? C[2] : C[1]));
  cv.rect(x - 4, y - 2, 9, 3, C[2]);
  cv.rect(x - 4, y - 2, 9, 1, C[3]);
  for (let k = -3; k <= 3; k++) cv.rect(x + k, y - h - (hash2(k, seed, 1) < 0.5 ? 1 : 0), 1, 1 + (hash2(k, seed, 2) < 0.4 ? 1 : 0), C[2]);
  for (let yy = y - h + 3; yy < y - 3; yy += 3) cv.set(x + 1, yy, C[1]);
  if (map_theme_moss) { cv.set(x - 2, y - h * 0.4, hex("#34644f")); cv.set(x - 1, y - h * 0.4 + 1, hex("#2a5246")); }
  cv.outline(hex("#0c0c14"));
}
const map_theme_moss = true;

/** Generate one battlefield. Returns the canvas, the liquid mask and the blocking circles. */
export function terrain(map) {
  const T = THEMES[map.theme], rng = new Rng(map.seed * 7919 + 13);
  const cv = new Canvas(W, H), mask = new Canvas(W, H);
  const paths = map.paths.map(pathPoints);
  const D = distField(paths);
  const at = (x, y) => D[Math.max(0, Math.min(H - 1, y | 0)) * W + Math.max(0, Math.min(W - 1, x | 0))];

  // ground: broad patches with a little dithering on the band edges
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = fbm(x / 64, y / 64, map.seed, 2) * 0.6 + fbm(x / 15, y / 15, map.seed + 5, 2) * 0.4;
    cv.set(x, y, T.ground[v < 0.45 ? 0 : v < 0.55 ? 1 : 2]);
  }
  if (map.theme === "void") {
    for (let y = TOP; y < BOTTOM; y++) for (let x = 0; x < W; x++) {
      if ((x % 24 === 0 || y % 20 === 0) && hash2(x >> 2, y >> 2, 3) < 0.8 && at(x, y) > PATH_HALF + 3) cv.set(x, y, T.tuft[0]);
    }
  }
  // small growth, sparkle or cracks, kept off the path
  // growth, sparkle or cracks in loose drifts, kept off the path
  for (let i = 0; i < 2600; i++) {
    const x = rng.int(2, W - 3), y = rng.int(TOP + 2, BOTTOM - 3);
    if (at(x, y) < PATH_HALF + 4 || fbm(x / 34, y / 34, map.seed + 9, 2) < 0.47) continue;
    if (map.theme === "meadow") {
      const k = rng.next();
      cv.set(x, y, k < 0.55 ? T.tuft[1] : T.tuft[2]);
      if (rng.chance(0.7)) cv.set(x - 1, y - 1, T.tuft[0]);
      if (rng.chance(0.5)) cv.set(x + 1, y - 1, T.tuft[1]);
      if (k > 0.93) cv.set(x, y - 2, T.flowers[rng.int(0, T.flowers.length - 1)]);
    } else if (map.theme === "frost") {
      const k = rng.next();
      cv.set(x, y, k < 0.6 ? T.tuft[0] : T.tuft[1]);
      if (k > 0.9) { cv.set(x + 1, y, T.tuft[2]); cv.set(x, y - 1, T.tuft[2]); }
    } else if (map.theme === "forge") {
      if (rng.chance(0.22)) { cv.set(x, y, T.tuft[0]); cv.set(x + 1, y + 1, T.tuft[1]); if (rng.chance(0.3)) cv.set(x + 2, y + 1, T.tuft[2]); }
      else cv.set(x, y, T.ground[0]);
    } else {
      cv.set(x, y, rng.chance(0.12) ? T.flowers[rng.int(0, 2)] : T.tuft[rng.int(0, 1)]);
    }
  }

  // path
  const pave = T.kind === "plate" ? plate : T.kind === "flag" ? flag : cobble;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = D[y * W + x], edge = PATH_HALF + (hash2(x >> 1, y >> 1, 77) < 0.5 ? 0 : 1);
    if (d < edge) cv.set(x, y, pave(x, y, T.cell, map.seed * 31, T));
    else if (d < edge + 1.2) cv.set(x, y, T.mortar);
    else if (d < edge + 4) cv.mul(x, y, 0.72);
  }

  // obstacles: a few large features first, then medium ones, then small ones
  const placed = [], blocked = [];
  const far = (x, y, r) => {
    if (x < 34 + r || x > W - 34 - r || y < TOP + 40 + r * 0.6 || y > BOTTOM - 14 - r * 0.5) return false;
    if (at(x, y) < PATH_HALF + r + 13) return false;
    if (Math.hypot(x - map.core[0], y - map.core[1]) < r + 48) return false;
    for (const p of paths) if (Math.hypot(x - 14, y - p[0][1]) < r + 44) return false;
    for (const o of placed) if (Math.hypot(x - o.x, y - o.y) < r + o.r + 9) return false;
    return true;
  };
  const tryPlace = (kind, rMin, rMax, count) => {
    let made = 0;
    for (let tries = 0; tries < 500 && made < count; tries++) {
      const r = rng.range(rMin, rMax), x = Math.round(rng.range(40, W - 40)), y = Math.round(rng.range(TOP + 44, BOTTOM - 20));
      if (!far(x, y, r)) continue;
      placed.push({ kind, x, y, r, seed: rng.int(1, 99999) });
      blocked.push([Math.round(x), Math.round(y), Math.round(r)]);
      made++;
    }
  };
  for (const kind of T.big) tryPlace(kind, 24, 34, 1);
  for (const kind of T.mid) tryPlace(kind, 13, 16, 1);
  for (const kind of T.small) tryPlace(kind, 8, 11, 1);

  const glows = [];
  for (const o of placed.sort((p, q) => p.y - q.y)) {
    const { x, y, r, seed } = o;
    if (o.kind !== "pond" && o.kind !== "lake" && o.kind !== "lava" && o.kind !== "rift") cv.shadow(x + 3, y + 2, r * 1.25, r * 0.5, 0.5);
    switch (o.kind) {
      case "pond": drawPond(cv, mask, o, rng, [...pal(["#0e2740", "#133554", "#1a4a70"]), hex("#2b3444"), hex("#3f86b0")]); break;
      case "lake": drawPond(cv, mask, o, rng, [...pal(["#1b3858", "#245078", "#31689a"]), hex("#3c4c6c"), hex("#b8e0f8")]);
        for (let k = 0; k < 4; k++) { const a = rng.range(0, 6.28), d = rng.range(0, 0.7) * r; cv.line(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, x + Math.cos(a + 0.5) * d * 1.3, y + Math.sin(a + 0.5) * d, hex("#7fb6de")); }
        break;
      case "lava": drawLava(cv, mask, o, rng, T.glow.lava); glows.push([x, y, r * 1.8, T.glow.lava, 0.1]); break;
      case "rift": drawRift(cv, o, rng); glows.push([x, y, r * 1.6, hex("#7a44d8"), 0.16]); break;
      case "tree": drawTree(cv, x, y, r / 9.5, seed, pal(["#16302e", "#1f4440", "#2c5c50", "#3f7a60", "#5a9a72"]), { trunk: pal(["#2a1f26", "#40303a"]) }); break;
      case "bush": drawBush(cv, x, y, r / 6, seed, pal(["#16302e", "#1f4440", "#2c5c50", "#3f7a60", "#5a9a72"])); break;
      case "rock": drawRock(cv, x, y - 2, r * 1.0, r * 0.72, seed, map.theme === "frost" ? pal(["#262c40", "#363e58", "#4a5472", "#66728f"]) : map.theme === "forge" ? pal(["#221d26", "#302a36", "#443c4c", "#5c5264"]) : map.theme === "void" ? pal(["#1c1628", "#2c2340", "#40345c", "#5a4c7c"]) : pal(["#2e2e3e", "#40405a", "#585876", "#787896"])); cv.outline(hex("#0c0c14")); break;
      case "pine": drawPine(cv, x, y, r * 2.3, seed, pal(["#10222a", "#17323a", "#21484a", "#2e6058"]), pal(["#8ea2c8", "#c0d0ee"])); break;
      case "crystal": {
        const C = map.theme === "void" ? pal(["#4a2490", "#7a44d8", "#a870f8", "#d8b8ff", "#ffffff"]) : pal(["#2c5c9c", "#4a8ed0", "#7cc0f4", "#c0ecff", "#ffffff"]);
        drawCrystal(cv, x - 3, y, r * 1.3, 3, -2, C); drawCrystal(cv, x + 3, y, r * 1.0, 2.5, 2, C); drawCrystal(cv, x, y, r * 1.8, 3.5, 0, C);
        glows.push([x, y - r, r * 2.2, T.glow.crystal, 0.16]);
        break;
      }
      case "shroom": drawShroom(cv, x, y, r / 7, { cap: pal(["#3fb8d0", "#7ae8f4", "#d8fbff"]), stem: pal(["#b8c8cc", "#e8f4f4"]) }); glows.push([x, y - 4, 14, hex("#5ad8e8"), 0.2]); break;
      case "basalt": drawBasalt(cv, x, y, r / 8, seed, pal(["#221d26", "#302a36", "#443c4c", "#5c5264"])); break;
      case "vent": drawVent(cv, x, y, r / 6, seed, pal(["#221d26", "#302a36", "#443c4c", "#5c5264"]), T.glow.lava); break;
      case "obelisk": drawObelisk(cv, x, y, r * 2.2, seed, pal(["#221a34", "#30264a", "#443866", "#5c4e84"])); glows.push([x, y - r * 1.4, 16, hex("#6fe3ff"), 0.14]); break;
      case "pillar": drawPillar(cv, x, y, r * (1.6 + hash2(seed, 1, 1) * 0.9), seed, map.theme === "void" ? pal(["#1c1628", "#2c2340", "#40345c", "#5a4c7c"]) : pal(["#2e2e3e", "#40405a", "#585876", "#787896"])); break;
    }
  }

  // light: the rifts and the heart-fire glow on what is near them, then a vignette
  for (const p of paths) glows.push([16, p[0][1], 60, T.glow.portal, 0.22]);
  glows.push([map.core[0], map.core[1], 62, T.glow.core, 0.2]);
  for (const [gx, gy, gr, gc, gk] of glows) {
    for (let y = Math.floor(gy - gr); y <= gy + gr; y++) for (let x = Math.floor(gx - gr); x <= gx + gr; x++) {
      const d = Math.hypot(x - gx, (y - gy) * 1.2) / gr;
      if (d < 1) cv.add(x, y, gc, gk * (1 - d) * (1 - d));
    }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot((x - 320) / 360, (y - 168) / 215);
    if (d > 0.7) cv.mul(x, y, 1 - 0.3 * Math.min(1, (d - 0.7) / 0.5) ** 1.5);
  }
  cv.rect(0, 0, W, TOP, hex("#0b0d16"));
  cv.rect(0, BOTTOM, W, H - BOTTOM, hex("#0b0d16"));
  return { cv, mask, blocked };
}
