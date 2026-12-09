#!/usr/bin/env node
// Export the pixelfx effects the game uses as sprite sheets for Godot, and write a GDScript manifest.
//
//   node tools/build-fx.mjs            everything
//   node tools/build-fx.mjs e_ p_      only keys starting with these
//   node tools/build-fx.mjs --list     sizes only, write nothing
//
// Each sheet is the effect alone on transparency (glow baked in as colour with alpha), cropped to the
// pixels it actually touches, with empty tail frames dropped and slow tails thinned. The manifest
// carries frame size, grid, pivot and per-frame durations.
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { writeFileSync, mkdirSync } from "node:fs";
import { loadEffect, renderFrames } from "../_vendor/pixelfx/tools/lib/fxlib.mjs";
import { encodePNG } from "../_vendor/pixelfx/tools/lib/png.mjs";
import { FX } from "./fx-selection.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..", "game", "assets", "fx");
const args = process.argv.slice(2), listOnly = args.includes("--list"), prefixes = args.filter((a) => !a.startsWith("--"));
mkdirSync(OUT, { recursive: true });

/** Which frames to keep, and for how long each shows (seconds). Fast action keeps every frame, slow tails are thinned. */
function pick(n, fps, loop, opt) {
  const keep = [];
  if (loop) {
    const step = opt.step ?? (n / fps > 2.2 ? 2 : 1);
    for (let i = 0; i < n; i += step) keep.push([i, step / fps]);
  } else {
    const full = opt.full ?? 0.6, half = opt.half ?? 1.5;
    let i = 0;
    while (i < n) {
      const t = i / fps, step = t < full ? 1 : t < half ? 2 : t < 3 ? 3 : 4;
      keep.push([i, step / fps]);
      i += step;
    }
  }
  return keep;
}

function bounds(rgba, w, h, box) {
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (rgba[(y * w + x) * 4 + 3] === 0) continue;
      if (x < box.x0) box.x0 = x;
      if (x > box.x1) box.x1 = x;
      if (y < box.y0) box.y0 = y;
      if (y > box.y1) box.y1 = y;
    }
  }
}
const empty = (rgba) => { for (let i = 3; i < rgba.length; i += 4) if (rgba[i]) return false; return true; };

/** One of our own effects, in tools/fx. */
async function loadCustom(name) {
  const file = join(HERE, "fx", name + ".js");
  const mod = await import(pathToFileURL(file).href);
  const meta = { fps: 30, bg: "dark", loop: false, duration: 1, tags: [], options: {}, ...mod.meta };
  return { id: "tools/fx/" + name, file, mod: { ...mod, meta }, meta };
}

const manifest = {};
let totalPx = 0, totalBytes = 0;
const rows = [];
for (const [key, id, opt = {}] of FX) {
  if (prefixes.length && !prefixes.some((p) => key.startsWith(p))) continue;
  const fx = id.startsWith("custom:") ? await loadCustom(id.slice(7)) : await loadEffect(id);
  const r = renderFrames(fx, { bg: "none", options: opt.options, seed: opt.seed });
  const { w, h, fps, frames } = r;
  let keep = pick(frames.length, fps, fx.meta.loop, opt);
  // cut: stop early and fade the last third of a second out, so a long thin smoke tail is not shipped
  const cut = opt.cut, fade = 0.35;
  if (cut != null) keep = keep.filter(([i]) => i / fps < cut);
  let data = keep.map(([i]) => frames[i].clear);
  if (cut != null) {
    data = data.map((rgba, k) => {
      const t = keep[k][0] / fps, a = Math.min(1, (cut - t) / fade);
      if (a >= 1) return rgba;
      const out = new Uint8ClampedArray(rgba);
      for (let i = 3; i < out.length; i += 4) out[i] = Math.round(out[i] * a);
      return out;
    });
  }
  // drop empty frames at the end (one-shots); a fully empty sheet is a mistake worth seeing
  if (!fx.meta.loop) while (keep.length > 1 && empty(data[data.length - 1])) { keep.pop(); data.pop(); }
  const box = { x0: w, y0: h, x1: -1, y1: -1 };
  for (const rgba of data) bounds(rgba, w, h, box);
  if (box.x1 < 0) { console.error(key + ": nothing drawn"); continue; }
  const x0 = Math.max(0, box.x0 - 1), y0 = Math.max(0, box.y0 - 1);
  const cw = Math.min(w, box.x1 + 2) - x0, ch = Math.min(h, box.y1 + 2) - y0;
  const n = keep.length, cols = Math.min(n, Math.max(1, Math.ceil(Math.sqrt((n * ch) / cw)))), rowsN = Math.ceil(n / cols);
  const SW = cols * cw, SH = rowsN * ch, sheet = new Uint8ClampedArray(SW * SH * 4);
  data.forEach((src, k) => {
    const ox = (k % cols) * cw, oy = Math.floor(k / cols) * ch;
    for (let y = 0; y < ch; y++) {
      const s = ((y0 + y) * w + x0) * 4, d = ((oy + y) * SW + ox) * 4;
      sheet.set(src.subarray(s, s + cw * 4), d);
    }
  });
  const ms = keep.map(([, d]) => Math.round(d * 1000));
  const uniform = ms.every((m) => m === ms[0]);
  const [ox, oy] = fx.meta.origin;
  const time = keep.reduce((a, [, d]) => a + d, 0);
  manifest[key] = {
    p: "res://assets/fx/" + key + ".png", src: id, w: cw, h: ch, cols, n,
    ox: ox - x0, oy: oy - y0, loop: !!fx.meta.loop,
    d: uniform ? ms[0] : ms, t: Math.round(time * 1000) / 1000,
  };
  const px = SW * SH, png = encodePNG(SW, SH, sheet);
  totalPx += px;
  totalBytes += png.length;
  rows.push({ key, id, n, size: SW + "x" + SH, mp: px / 1e6, kb: png.length / 1024, time: time.toFixed(2) });
  if (!listOnly) writeFileSync(join(OUT, key + ".png"), png);
}
rows.sort((a, b) => b.mp - a.mp);
const report = rows.map((r) => r.key.padEnd(16) + r.id.padEnd(30) + String(r.n).padStart(4) + "f " + r.size.padStart(10) + " " + r.mp.toFixed(2).padStart(6) + "MP " + r.kb.toFixed(0).padStart(6) + "KB " + r.time + "s").join("\n")
  + "\n" + rows.length + " sheets, " + (totalPx / 1e6).toFixed(1) + " MP (" + (totalPx * 4 / 1048576).toFixed(0) + " MB as RGBA), " + (totalBytes / 1048576).toFixed(1) + " MB of PNG\n";
writeFileSync(join(HERE, "..", "_preview", "fx-report.txt"), report);
console.log(report.split("\n").slice(-1)[0]);
if (!listOnly && !prefixes.length) {
  const body = Object.entries(manifest).map(([k, m]) => {
    const d = Array.isArray(m.d) ? "[" + m.d.join(",") + "]" : String(m.d);
    return '\t"' + k + '": {"p": "' + m.p + '", "src": "' + m.src + '", "w": ' + m.w + ', "h": ' + m.h + ', "cols": ' + m.cols + ', "n": ' + m.n + ', "ox": ' + m.ox + ', "oy": ' + m.oy + ', "loop": ' + (m.loop ? "true" : "false") + ', "d": ' + d + ', "t": ' + m.t + "},";
  }).join("\n");
  const gd = "# Generated by tools/build-fx.mjs from the pixelfx library (https://github.com/patch-gg/pixelfx, MIT).\n# Do not edit: run the tool again.\nclass_name FxManifest\n\n## key -> { p: texture path, src: pixelfx id, w, h: frame size, cols, n: frames, ox, oy: pivot, loop, d: frame ms (number or array), t: seconds }\nconst FX: Dictionary = {\n" + body + "\n}\n";
  mkdirSync(join(HERE, "..", "game", "scripts", "gen"), { recursive: true });
  writeFileSync(join(HERE, "..", "game", "scripts", "gen", "fx_manifest.gd"), gd);
  console.log("wrote game/scripts/gen/fx_manifest.gd");
}
