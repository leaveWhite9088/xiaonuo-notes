#!/usr/bin/env node
// A contact sheet of every tower form, magnified, for looking at the sprites.
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { Canvas, hex } from "./art/pixel.mjs";
import { TOWERS, FORMS } from "./art/towers.mjs";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "_preview", "towers.png");
const K = 3, cw = 32 * K + 6, ch = 40 * K + 6, ids = Object.keys(TOWERS);
const sheet = new Canvas(cw * FORMS.length + 6, ch * ids.length + 6);
sheet.rect(0, 0, sheet.w, sheet.h, hex("#1c2a33"));
ids.forEach((id, r) => FORMS.forEach(([tier, spec], c) => {
  const cv = new Canvas(32, 40);
  cv.rect(0, 0, 32, 40, hex(r % 2 ? "#223640" : "#1c2a33"));
  const t = TOWERS[id](tier, spec);
  cv.blit(t.cv);
  for (let y = 0; y < 40; y++) for (let x = 0; x < 32; x++) {
    const p = cv.get(x, y);
    if (p[3] === 0) continue;
    sheet.rect(6 + c * cw + x * K, 6 + r * ch + y * K, K, K, p, p[3]);
  }
}));
writeFileSync(out, sheet.png());
console.log("wrote " + out + " " + sheet.w + "x" + sheet.h);
