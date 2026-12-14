// Tower sprites: 8 towers x 7 forms (three levels, then two levels of each branch), drawn in code.
// Each sprite is 32 x 40 with the middle of the footprint at (16, 36). A tower may also ask for
// animated cores (small looping effects) placed on top of it.
import { Canvas, hex, pal, hash2 } from "./pixel.mjs";

const STONE = pal(["#15131c", "#2a2735", "#403c4e", "#5a556a", "#7a758c", "#a09ab0"]);
const WOOD = pal(["#1c100c", "#3a2214", "#5c3a1e", "#7e562c", "#a67a40", "#c8a060"]);
const METAL = pal(["#10121a", "#262b3a", "#3e4658", "#5c667c", "#8690a6", "#b8c2d6"]);
const GOLD = pal(["#2a1a08", "#6a4410", "#a8701a", "#dca02c", "#ffd060", "#fff0b0"]);
const COPPER = pal(["#2a120c", "#5a2a14", "#8e4420", "#c06a30", "#e89a50", "#ffd090"]);
const DARK = pal(["#0c0a12", "#17131f", "#241d30", "#342a44", "#4a3c5e", "#665478"]);
const BONE = pal(["#1a1814", "#3a352c", "#5e5648", "#8a806c", "#b8ad96", "#e4dcc8"]);
const SLATE = pal(["#141826", "#262e48", "#3a4668", "#54648c", "#7688b0", "#a4b6d8"]);
const ROSE = pal(["#1c0c14", "#3a1824", "#5c2836", "#823e4a", "#aa5c62", "#d48888"]);
const ICE = pal(["#1c3c6c", "#2f68a8", "#58a4e0", "#9ad8ff", "#d8f4ff", "#ffffff"]);
const VIOLET = pal(["#1c0e3a", "#3a1c70", "#6434b0", "#9a5cec", "#c89aff", "#f0dcff"]);
const OUT = hex("#0b0a12");
const WHITE = hex("#ffffff");

function col(cv, cx, top, h, wTop, wBot, R, band = 0) {
  for (let r = 0; r < h; r++) {
    const t = h > 1 ? r / (h - 1) : 0, w = wTop + (wBot - wTop) * t;
    for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) {
      const u = (x - cx) / w;
      let k = u < -0.55 ? 4 : u < -0.05 ? 3 : u < 0.5 ? 2 : 1;
      if (band && r % band === band - 1 && k > 1) k -= 1;
      cv.set(x, top + r, R[k]);
    }
  }
}
function box(cv, x, y, w, h, R) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) cv.set(x + i, y + j, j === 0 ? R[4] : j === h - 1 ? R[0] : i === 0 ? R[3] : i === w - 1 ? R[1] : R[2]);
}
function roof(cv, cx, top, half, h, R) {
  for (let r = 0; r < h; r++) {
    const w = Math.max(0.5, (half * (r + 1)) / h);
    for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) cv.set(x, top + r, x < cx - w * 0.35 ? R[4] : x < cx + w * 0.4 ? R[3] : R[2]);
  }
}
/** A tapering limb through points: light on the upper left, dark on the lower right. */
function limb(cv, pts, r0, r1, R) {
  const n = 24;
  for (let i = 0; i <= n; i++) {
    const t = i / n, f = t * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(f)), u = f - k;
    const x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u, y = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u, r = r0 + (r1 - r0) * t;
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
      if (dx * dx + dy * dy > r * r + 0.3) continue;
      cv.set(x + dx, y + dy, dx + dy < -r * 0.35 ? R[4] : dx + dy < r * 0.45 ? R[3] : R[2]);
    }
  }
}
function ball(cv, cx, cy, r, R) {
  cv.disc(cx, cy, r, (x, y) => { const l = (x - cx + (y - cy)) / r; return l < -0.75 ? R[5] : l < -0.2 ? R[4] : l < 0.45 ? R[3] : R[2]; });
}
function shard(cv, x, y, h, w, lean, C) {
  cv.poly([[x + lean, y - h], [x - w, y - h * 0.3], [x, y]], C[3]);
  cv.poly([[x + lean, y - h], [x + w, y - h * 0.35], [x, y]], C[1]);
  cv.poly([[x + lean, y - h], [x - w * 0.2, y - h * 0.3], [x + w * 0.15, y - h * 0.32]], C[4]);
}
function skull(cv, x, y, C) {
  const rows = ["..kkkkk..", ".kwwwwwk.", ".kwwwwwk.", ".kwkkwkk.", ".kwwwwwk.", "..kwkwk..", "..kkkkk.."];
  cv.sprite(rows, { k: C[1], w: C[4] }, x - 4, y, false);
  cv.set(x - 2, y + 1, C[5]);
}
function base(cv, half, h, R) {
  cv.ellipse(16, 37, half + 3, 3, [0, 0, 0], 90);
  box(cv, 16 - half, 36 - h, half * 2 + 1, h, R);
}

function ballista(tier, spec) {
  const cv = new Canvas(32, 40), R = spec === "b" ? METAL : WOOD;
  const bh = 6 + tier + (spec ? 2 : 0), bw = 7 + tier + (spec ? 1 : 0), ph = 7 + tier * 2 + (spec ? 2 : 0);
  base(cv, bw, bh, STONE);
  if (tier >= 2 || spec) { cv.rect(16 - bw, 36 - bh, bw * 2 + 1, 1, GOLD[3]); }
  col(cv, 16, 36 - bh - ph, ph, 2.5, 3, WOOD, 0);
  if (tier >= 1) { cv.line(13, 36 - bh, 9, 36 - bh - ph + 2, WOOD[2]); cv.line(19, 36 - bh, 23, 36 - bh - ph + 2, WOOD[1]); }
  const py = 36 - bh - ph, pw = 9 + tier + (spec ? 2 : 0);
  box(cv, 16 - pw, py - 3, pw * 2 + 1, 3, WOOD);
  if (spec) { cv.rect(16 - pw, py - 3, pw * 2 + 1, 1, GOLD[3]); }
  const cy = py - 7;
  const bow = (y, span, front) => {
    for (let k = -span; k <= span; k++) { const u = k / span, bx = front - Math.round((1 - u * u) * 3); cv.set(bx, y + k, R[5]); cv.set(bx + 1, y + k, R[4]); cv.set(bx - 1, y + k, R[3]); }
    cv.line(front - 3, y - span, front - 3, y + span, METAL[4]);
  };
  if (spec === "a") {
    box(cv, 8, cy - 7, 14, 2, WOOD);
    for (const dy of [-6, -1, 4]) { bow(cy + dy, 2, 23); cv.line(10, cy + dy, 25, cy + dy, METAL[4]); cv.set(26, cy + dy, METAL[5]); }
    box(cv, 7, cy - 8, 4, 16, WOOD);
  } else if (spec === "b") {
    box(cv, 4, cy - 1, 24, 3, METAL);
    cv.rect(4, cy - 1, 24, 1, GOLD[3]);
    bow(cy, 8, 27);
    cv.line(6, cy, 29, cy, METAL[5]);
    box(cv, 12, cy - 5, 7, 3, GOLD);
    cv.set(13, cy - 4, VIOLET[4]);
    cv.rect(28, cy, 2, 1, WHITE);
  } else {
    box(cv, 8, cy - 1, 16 + tier, 2, WOOD);
    bow(cy, 5 + tier, 22 + tier);
    cv.line(10, cy, 24 + tier, cy, METAL[4]);
    cv.set(25 + tier, cy, METAL[5]);
  }
  return { cv, cores: [] };
}

function pyre(tier, spec) {
  const cv = new Canvas(32, 40), R = spec === "b" ? DARK : STONE;
  const bh = 9 + tier * 2 + (spec ? 2 : 0), bw = 6 + tier + (spec ? 1 : 0);
  base(cv, bw + 1, 3, STONE);
  col(cv, 16, 36 - bh, bh - 3, bw - 1, bw, R, 4);
  if (spec === "b") for (const dx of [-4, 0, 4]) for (let y = 36 - bh + 2; y < 33; y++) if (hash2(dx, y, 5) < 0.8) cv.set(16 + dx + (hash2(dx, y >> 2, 6) < 0.5 ? 1 : 0), y, y % 3 ? hex("#d8481a") : hex("#ff8a2a"));
  if (tier >= 2 && !spec) { cv.set(16, 36 - bh + 4, GOLD[4]); cv.set(15, 36 - bh + 5, GOLD[3]); cv.set(17, 36 - bh + 5, GOLD[3]); cv.set(16, 36 - bh + 6, GOLD[3]); }
  const by = 36 - bh, hw = 7 + tier + (spec ? 2 : 0);
  for (let r = 0; r < 5; r++) { const w = hw * (0.55 + 0.45 * (r / 4)); for (let x = Math.round(16 - w); x <= Math.round(16 + w); x++) cv.set(x, by - 5 + r, x < 16 - w * 0.4 ? METAL[4] : x < 16 + w * 0.45 ? METAL[3] : METAL[2]); }
  for (let x = 16 - hw; x <= 16 + hw; x++) cv.set(x, by - 5, tier >= 1 || spec ? GOLD[4] : METAL[5]);
  for (let x = 16 - hw + 2; x <= 16 + hw - 2; x += 2) cv.set(x, by - 6, hash2(x, tier, 3) < 0.5 ? hex("#ffb040") : hex("#ff6a20"));
  if (spec === "a") for (const s of [-1, 1]) { cv.line(16 + s * hw, by - 4, 16 + s * (hw + 4), by - 9, GOLD[4]); cv.line(16 + s * hw, by - 3, 16 + s * (hw + 4), by - 8, GOLD[2]); }
  if (tier >= 2) for (const s of [-1, 1]) { cv.rect(16 + s * (hw + 1) - 1, by - 4, 2, 4, METAL[3]); }
  return { cv, cores: [[spec === "a" ? "core_flame_big" : spec === "b" ? "core_flame_lava" : "core_flame", 16, by - 6]] };
}

function frost(tier, spec) {
  const cv = new Canvas(32, 40);
  const h = 15 + tier * 3 + (spec ? 3 : 0), bw = 5 + tier + (spec ? 1 : 0);
  base(cv, bw + 1, 4, STONE);
  if (tier >= 1) box(cv, 16 - bw, 30, bw * 2 + 1, 2, STONE);
  col(cv, 16, 32 - h, h, 2, bw - 1, STONE, 0);
  for (let r = 0; r < 4; r++) for (let x = 16 - (3 - r); x <= 16 + (3 - r); x++) cv.set(x, 32 - h - 1 - r, x < 16 ? ICE[3] : ICE[1]);
  const veins = 2 + tier * 2 + (spec === "a" ? 4 : 0);
  for (let k = 0; k < veins; k++) cv.set(16 + ((k * 3) % 3) - 1, 32 - h + 2 + ((k * 5) % (h - 4)), ICE[4]);
  if (tier >= 2 || spec === "a") { shard(cv, 16 - bw - 1, 32, 7 + tier, 2, -1, ICE); shard(cv, 16 + bw + 2, 32, 6 + tier, 2, 1, ICE); }
  if (spec === "a") { shard(cv, 16 - bw - 3, 33, 13, 3, -3, ICE); shard(cv, 16 + bw + 4, 33, 12, 3, 3, ICE); }
  if (spec === "b") { for (let x = 16 - 6; x <= 16 + 6; x++) { cv.set(x, 32 - h - 6 + Math.round(Math.abs(x - 16) * 0.4), x % 2 ? ICE[4] : ICE[2]); } cv.set(16, 32 - h - 8, WHITE); }
  return { cv, cores: [[spec === "b" ? "core_flake" : "core_crystal", 16, 32 - h - (spec === "b" ? 14 : 9)]] };
}

function tesla(tier, spec) {
  const cv = new Canvas(32, 40);
  const ch = 13 + tier * 3 + (spec ? 3 : 0), bw = 7 + tier + (spec ? 1 : 0);
  base(cv, bw, 4, METAL);
  if (tier >= 1 || spec) for (const s of [-1, 1]) { col(cv, 16 + s * (bw - 1), 27, 5, 1.5, 2, SLATE, 2); cv.set(16 + s * (bw - 1), 26, GOLD[4]); }
  col(cv, 16, 32 - ch, ch, 3, 3, COPPER, 2);
  if (tier >= 2) for (const s of [-1, 1]) { cv.line(16 + s * 3, 30, 16 + s * 6, 32 - ch + 4, METAL[3]); cv.set(16 + s * 6, 32 - ch + 3, GOLD[4]); }
  const ty = 32 - ch - 3;
  if (spec === "a") { for (const [dx, dy] of [[-5, 2], [5, 2], [0, -3]]) ball(cv, 16 + dx, ty + dy, 3, METAL); }
  else if (spec === "b") { for (let a = 0; a < 6.283; a += 0.35) cv.set(16 + Math.cos(a) * 6, ty + Math.sin(a) * 3, METAL[4]); for (let a = 0; a < 6.283; a += 0.35) cv.set(16 + Math.cos(a) * 6, ty + Math.sin(a) * 3 + 1, METAL[2]); ball(cv, 16, ty, 3, COPPER); }
  else ball(cv, 16, ty, 3 + tier * 0.5, METAL);
  return { cv, cores: [[spec ? "core_spark_big" : "core_spark", 16, ty - (spec === "a" ? 2 : 0)]] };
}

function arcane(tier, spec) {
  const cv = new Canvas(32, 40);
  const h = 15 + tier * 3 + (spec ? 3 : 0), bw = 6 + tier + (spec ? 1 : 0);
  base(cv, bw, 4, STONE);
  col(cv, 16, 32 - h, h, 2.5, bw - 1.5, DARK, 0);
  for (let y = 32 - h + 4; y < 30; y += 6) for (let x = Math.round(16 - (bw - 1.5 - ((y - (32 - h)) / h) * (bw - 4))); x <= Math.round(16 + (bw - 1.5 - ((y - (32 - h)) / h) * (bw - 4))); x++) cv.set(x, y, GOLD[3]);
  if (tier >= 1) for (const s of [-1, 1]) { cv.line(16 + s * (bw - 2), 28, 16 + s * (bw + 2), 22, DARK[4]); cv.set(16 + s * (bw + 2), 21, VIOLET[4]); }
  const ty = 32 - h;
  for (const s of [-1, 1]) { cv.line(16 + s * 3, ty, 16 + s * 4, ty - 5, GOLD[4]); cv.line(16 + s * 2, ty, 16 + s * 3, ty - 5, GOLD[2]); }
  if (spec === "a") { shard(cv, 16, ty - 2, 10, 3.5, 0, VIOLET); for (let x = 12; x <= 20; x++) cv.set(x, ty - 2, GOLD[4]); }
  if (spec === "b") for (const [dx, dy] of [[-6, -3], [6, -3], [0, -9]]) ball(cv, 16 + dx, ty + dy, 2, VIOLET);
  return { cv, cores: [[spec === "b" ? "core_orb_big" : "core_orb", 16, ty - (spec === "a" ? 6 : 7)]] };
}

function chapel(tier, spec) {
  const cv = new Canvas(32, 40);
  const bh = 10 + tier * 2 + (spec ? 2 : 0), bw = 5 + tier + (spec ? 1 : 0), rh = 7 + tier + (spec ? 2 : 0);
  base(cv, bw + 2, 3, STONE);
  if (tier >= 2 || spec) for (const s of [-1, 1]) { col(cv, 16 + s * (bw + 2), 36 - bh - 1, bh, 1.5, 1.5, STONE, 0); cv.rect(16 + s * (bw + 2) - 1, 36 - bh - 2, 3, 1, GOLD[4]); }
  col(cv, 16, 33 - bh, bh, bw, bw, STONE, 0);
  for (let x = 16 - bw; x <= 16 + bw; x++) cv.set(x, 33 - bh, GOLD[3]);
  const wy = 33 - bh + 3;
  for (let r = 0; r < 5; r++) for (let x = 15; x <= 17; x++) cv.set(x, wy + r, r === 0 && x === 16 ? hex("#fff6c0") : hex("#ffd060"));
  cv.set(16, wy - 1, hex("#fff6c0"));
  const ry = 33 - bh - rh;
  if (spec === "b") {
    roof(cv, 16, ry - 4, bw + 2, 5, SLATE);
    for (let x = 16 - bw + 1; x <= 16 + bw - 1; x++) cv.set(x, 33 - bh - 1, STONE[1]);
    for (let x = 16 - bw + 1; x <= 16 + bw - 1; x++) for (let y = 33 - bh - 6; y < 33 - bh - 1; y++) if (Math.abs(x - 16) > 1 && Math.abs(x - 16) < bw - 1) cv.set(x, y, hex("#1a1420"));
    ball(cv, 16, 33 - bh - 3, 2, GOLD);
    cv.set(16, 33 - bh - 5, GOLD[5]);
  } else {
    roof(cv, 16, ry, bw + 2, rh, spec === "a" ? ROSE : SLATE);
    cv.set(16, ry - 1, GOLD[5]); cv.set(16, ry - 2, GOLD[4]);
    if (spec === "a") { cv.line(16, ry - 10, 16, ry - 3, GOLD[5]); cv.line(13, ry - 7, 19, ry - 7, GOLD[4]); cv.set(16, ry - 11, WHITE); }
  }
  if (spec) for (const s of [-1, 1]) { const bx = 16 + s * (bw - 1); for (let y = 33 - bh + 2; y < 33 - bh + 8; y++) { cv.set(bx, y, spec === "a" ? ROSE[4] : SLATE[4]); cv.set(bx - s, y, spec === "a" ? ROSE[3] : SLATE[3]); } cv.set(bx, 33 - bh + 8, GOLD[4]); }
  return { cv, cores: [["core_halo", 16, spec === "a" ? ry - 14 : spec === "b" ? ry - 9 : ry - 4]] };
}

function umbral(tier, spec) {
  const cv = new Canvas(32, 40);
  const bw = 7 + tier + (spec ? 1 : 0), hh = 9 + tier * 2 + (spec ? 2 : 0);
  base(cv, bw, 4, DARK);
  box(cv, 16 - bw + 2, 32 - hh, (bw - 2) * 2 + 1, hh, DARK);
  if (spec === "a") skull(cv, 16, 32 - hh - 1, BONE);
  else { cv.set(16, 32 - hh + 3, VIOLET[4]); cv.set(15, 32 - hh + 4, VIOLET[3]); cv.set(17, 32 - hh + 4, VIOLET[3]); cv.set(16, 32 - hh + 5, VIOLET[3]); if (tier >= 1) { cv.set(16, 32 - hh + 7, VIOLET[3]); } }
  if (tier >= 2 && !spec) for (let x = 16 - bw + 2; x <= 16 + bw - 2; x++) cv.set(x, 32 - hh, GOLD[3]);
  const top = 32 - hh - hh * 0.9 - (spec ? 3 : 0);
  for (const s of [-1, 1]) limb(cv, [[16 + s * (bw - 2), 32 - hh + 2], [16 + s * (bw + 1), 32 - hh - hh * 0.45], [16 + s * (bw - 1), top + 3], [16 + s * (bw - 4), top]], 2, 0.6, spec === "a" ? BONE : DARK);
  if (spec === "b") for (const s of [-1, 1]) { limb(cv, [[16 + s * bw, 34], [16 + s * (bw + 4), 28], [16 + s * (bw + 3), 22]], 1.6, 0.5, DARK); limb(cv, [[16 + s * (bw - 3), 34], [16 + s * (bw + 1), 30], [16 + s * (bw + 1), 25]], 1.4, 0.5, DARK); }
  if (tier >= 2 && !spec) { shard(cv, 16, 32 - hh, 6, 2, 0, VIOLET); }
  return { cv, cores: [["core_shadow", 16, top + 5]] };
}

function alchemist(tier, spec) {
  const cv = new Canvas(32, 40);
  const pw = 7 + tier + (spec ? 1 : 0), ph = 9 + tier + (spec ? 1 : 0), py = 33 - ph;
  cv.ellipse(16, 37, pw + 3, 3, [0, 0, 0], 90);
  for (const dx of [-pw + 3, 0, pw - 3]) { cv.rect(16 + dx - 1, 32, 2, 5, METAL[1]); cv.set(16 + dx - 1, 32, METAL[3]); }
  if (tier >= 1 || spec) for (let x = 16 - pw + 5; x <= 16 + pw - 5; x++) { cv.set(x, 35, hex("#ff8a2a")); if (x % 2) cv.set(x, 34, hex("#ffd060")); }
  for (let r = 0; r < ph; r++) {
    const w = pw * Math.sin((Math.PI * (r + 1.2)) / (ph + 2.2));
    for (let x = Math.round(16 - w); x <= Math.round(16 + w); x++) cv.set(x, py + r, x < 16 - w * 0.45 ? METAL[4] : x < 16 + w * 0.5 ? METAL[3] : METAL[2]);
  }
  for (let x = 16 - pw; x <= 16 + pw; x++) { cv.set(x, py, METAL[5]); cv.set(x, py + 1, spec === "a" ? hex("#b070ff") : hex("#3f8a1e")); cv.set(x, py + 2, spec === "a" ? hex("#7a3ac0") : hex("#265e18")); }
  for (let x = 16 - pw + 2; x <= 16 + pw - 2; x += 3) cv.set(x, py + 1, spec === "a" ? hex("#e0b0ff") : hex("#a8e04a"));
  if (tier >= 2 || spec) for (const s of [-1, 1]) { cv.rect(16 + s * (pw + 1) - 1, py + 3, 2, 3, METAL[3]); cv.set(16 + s * (pw + 1), py + 2, METAL[5]); }
  if (spec === "a") { skull(cv, 16, py + 4, BONE); for (let k = 0; k < 3; k++) { cv.rect(16 + pw + 2, 30 - k * 2, 1, 2, BONE[3]); cv.rect(16 + pw, 28 - k * 2, 5, 2, VIOLET[3]); cv.set(16 + pw + 1, 28 - k * 2, VIOLET[5]); } }
  if (spec === "b") { for (let y = py - 4; y < 34; y++) { cv.set(16 - pw - 3, y, METAL[5]); cv.set(16 - pw - 2, y, y > py + 1 ? hex("#6cb82a") : hex("#1a2a1c")); cv.set(16 - pw - 1, y, METAL[3]); } cv.rect(16 - pw - 4, py - 5, 5, 2, METAL[4]); cv.rect(16 - pw - 3, 34, 3, 2, METAL[3]); }
  if (tier >= 1 && !spec) { cv.line(18, py - 5, 21, py + 2, WOOD[4]); cv.line(19, py - 5, 22, py + 2, WOOD[2]); }
  return { cv, cores: [[spec === "a" ? "core_brew_arcane" : "core_brew", 16, py + 1]] };
}

export const TOWERS = { ballista, pyre, frost, tesla, arcane, chapel, umbral, alchemist };
export const FORMS = [[0, ""], [1, ""], [2, ""], [3, "a"], [4, "a"], [3, "b"], [4, "b"]];
