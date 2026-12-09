// Small pictures for the interface: hand-drawn glyphs, and crops of effect frames for enemies, spells and relics.
import { Canvas, hex } from "./pixel.mjs";
import { loadEffect, renderFrames } from "../../_vendor/pixelfx/tools/lib/fxlib.mjs";
import { FX } from "../fx-selection.mjs";

// game key (e_slime) -> [key, pixelfx id, options]
const byKey = Object.fromEntries(FX.map((e) => [e[0], e]));

const GLYPHS = {
  ui_heart: { pal: { k: "#3a0f1c", r: "#ff5a7a", R: "#ffc8d2" }, rows: [
    "..kkkk.kkkk..", ".krrrrkrrrrk.", ".krRRrrrrrrk.", ".krRrrrrrrrk.", ".krrrrrrrrrk.", "..krrrrrrrk..", "...krrrrrk...", "....krrrk....", ".....krk.....", "......k......"] },
  ui_coin: { pal: { k: "#3a2408", Y: "#ffd060", y: "#dca02c", w: "#fff6c8" }, rows: [
    "...kkkkkk...", "..kYYYYYYk..", ".kYYyyyyYYk.", ".kYywwYYyYk.", "kYyYwYYYyYyY", "kYyYwYYYyYyY", ".kYyYYYYyYk.", ".kYYyyyyYYk.", "..kYYYYYYk..", "...kkkkkk..."] },
  ui_wave: { pal: { k: "#1a1626", w: "#d8d0e8" }, rows: [
    "...kkkkkk...", "..kwwwwwwk..", ".kwwwwwwwwk.", ".kwkkwwkkwk.", ".kwkkwwkkwk.", ".kwwwkkwwwk.", "..kwwwwwwk..", "..kwkwkwkw..", "...kkkkkk..."] },
  ui_stardust: { pal: { k: "#0c2a3a", C: "#6fe3ff", w: "#ffffff" }, rows: [
    ".....kk.....", "....kCCk....", "....kCCk....", ".kkkkCCkkkk.", ".kCCCCCCCCk.", ".kCCCwwCCCk.", ".kkkkCCkkkk.", "....kCCk....", "....kCCk....", ".....kk....."] },
};

export function glyphs() {
  const out = {};
  for (const name of Object.keys(GLYPHS)) {
    const g = GLYPHS[name], cv = new Canvas(12, 12), p = {};
    for (const k of Object.keys(g.pal)) p[k] = hex(g.pal[k]);
    cv.sprite(g.rows, p, 0, 0);
    out[name] = cv;
  }
  return out;
}

/** The box around everything drawn in a frame. */
function box(rgba, w, h) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (rgba[(y * w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 < 0 ? null : { x0, y0, x1, y1 };
}

/** A size x size crop centred on the middle of what the frame draws. */
export function centered(rgba, w, h, size) {
  const cv = new Canvas(size, size), b = box(rgba, w, h);
  if (!b) return cv;
  const x0 = Math.round((b.x0 + b.x1 + 1) / 2 - size / 2), y0 = Math.round((b.y0 + b.y1 + 1) / 2 - size / 2);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const sx = x0 + x, sy = y0 + y;
    if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue;
    const i = (sy * w + sx) * 4;
    if (rgba[i + 3] === 0) continue;
    cv.set(x, y, [rgba[i], rgba[i + 1], rgba[i + 2]], rgba[i + 3]);
  }
  return cv;
}

/** A size x size crop centred on a point of the frame (an effect's anchor, say). */
export function around(rgba, w, h, cx, cy, size) {
  const cv = new Canvas(size, size), x0 = Math.round(cx - size / 2), y0 = Math.round(cy - size / 2);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const sx = x0 + x, sy = y0 + y;
    if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue;
    const i = (sy * w + sx) * 4;
    if (rgba[i + 3] === 0) continue;
    cv.set(x, y, [rgba[i], rgba[i + 1], rgba[i + 2]], rgba[i + 3]);
  }
  return cv;
}

/** Shrink by an integer factor, averaging colour by alpha, then centre in a size x size square. */
export function fit(rgba, w, h, size) {
  const b = box(rgba, w, h);
  if (!b) return new Canvas(size, size);
  const bw = b.x1 - b.x0 + 1, bh = b.y1 - b.y0 + 1, k = Math.max(1, Math.ceil(Math.max(bw, bh) / size));
  const sw = Math.ceil(bw / k), sh = Math.ceil(bh / k), small = new Canvas(sw, sh);
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
    let r = 0, g = 0, bl = 0, al = 0;
    for (let dy = 0; dy < k; dy++) for (let dx = 0; dx < k; dx++) {
      const sx = b.x0 + x * k + dx, sy = b.y0 + y * k + dy;
      if (sx > b.x1 || sy > b.y1) continue;
      const i = (sy * w + sx) * 4, a = rgba[i + 3];
      r += rgba[i] * a; g += rgba[i + 1] * a; bl += rgba[i + 2] * a; al += a;
    }
    if (al > 0) small.set(x, y, [r / al, g / al, bl / al], al / (k * k) > 0.4 ? 255 : 0);
  }
  const out = new Canvas(size, size);
  out.blit(small, Math.floor((size - sw) / 2), Math.floor((size - sh) / 2));
  return out;
}

/** Half the size, averaging 2 x 2 blocks: a readable small copy of a 32 px icon. */
export function half(cv) {
  const out = new Canvas(cv.w / 2, cv.h / 2);
  for (let y = 0; y < out.h; y++) for (let x = 0; x < out.w; x++) {
    let r = 0, g = 0, b = 0, al = 0;
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
      const p = cv.get(x * 2 + dx, y * 2 + dy);
      r += p[0] * p[3]; g += p[1] * p[3]; b += p[2] * p[3]; al += p[3];
    }
    if (al > 0) out.set(x, y, [r / al, g / al, b / al], al >= 255 ? 255 : 0);
  }
  return out;
}

const cache = {};
/** One frame of an effect, as { rgba, w, h }. at is the share of the way through it. */
export async function frame(key, at = 0.3) {
  const e = byKey[key];
  if (!e) throw new Error("no effect with key " + key);
  if (!cache[key]) {
    const fx = await loadEffect(e[1]), r = renderFrames(fx, { bg: "none", options: e[2]?.options });
    cache[key] = { r, i: Math.min(r.frames.length - 1, Math.max(0, Math.round(r.frames.length * at))), ox: fx.meta.origin[0], oy: fx.meta.origin[1] };
  }
  const c = cache[key], f = c.r.frames[c.i];
  return { rgba: f.clear, w: c.r.w, h: c.r.h, ox: c.ox, oy: c.oy };
}

/** Read "id": { ... "field": "value" ... } blocks out of a GDScript data file. */
export function parseGd(text, field) {
  const out = {}, re = /^\t"(\w+)": \{/gm;
  let m;
  while ((m = re.exec(text))) {
    const start = m.index, end = text.indexOf("\n\t},", start), block = text.slice(start, end < 0 ? text.length : end);
    const f = block.match(new RegExp('"' + field + '": "(\\w+)"'));
    if (f) out[m[1]] = f[1];
  }
  return out;
}
