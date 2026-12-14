// A ring of gold light over a tower, a glint running round it, dust sifting down.
import { fit, WHITE, TAU } from "../../_vendor/pixelfx/src/core/index.js";
import { PAL } from "../../_vendor/pixelfx/src/core/color.js";
import { looped } from "../../_vendor/pixelfx/src/fx/fire/_lib.js";

export const meta = { name: "Tower halo", size: [32, 32], origin: [16, 24], duration: 3, loop: true, fps: 30, bg: "dark",
  options: { palette: PAL.holy, seed: 2 } };

export function draw(p, t, o) {
  const C = fit(o.palette, 8), ph = t / meta.duration, y = Math.sin(ph * TAU) * 0.8;
  p.glow(0, y, 11, C[4], 0.28);
  for (let a = 0; a < TAU; a += 0.2) p.px(Math.cos(a) * 6, y + Math.sin(a) * 2, Math.sin(a) < 0 ? C[3] : C[5]);
  const ga = ph * TAU * 2, gx = Math.cos(ga) * 6, gy = y + Math.sin(ga) * 2;
  p.px(gx, gy, WHITE);
  p.glow(gx, gy, 3, C[5], 0.4);
  looped(t, meta.duration, 6, o.seed + 5, (r) => ({ x: r.range(-6, 6), vy: -r.range(5, 9), life: r.range(0.7, 1.3), ph: r.range(0, 6.3) }), (q, age) => {
    const k = 1 - age / q.life;
    if (k <= 0) return;
    const x = q.x + Math.sin(age * 5 + q.ph) * 1.2, yy = y + 1 + q.vy * age;
    p.px(x, yy, k > 0.5 ? C[6] : C[4]);
    if (k > 0.7) p.px(x, yy - 1, C[6]);
  });
}
