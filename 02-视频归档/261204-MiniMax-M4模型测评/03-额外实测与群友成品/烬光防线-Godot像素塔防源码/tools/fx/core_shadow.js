// Inside-out fire: pale skin, violet body, black heart.
import { fit } from "../../_vendor/pixelfx/src/core/index.js";
import { PAL } from "../../_vendor/pixelfx/src/core/color.js";
import { noiseFor, flameTongue, looped } from "../../_vendor/pixelfx/src/fx/fire/_lib.js";

export const meta = { name: "Tower shadow flame", size: [36, 40], origin: [18, 34], duration: 1.8, loop: true, fps: 30, bg: "dark",
  options: { palette: PAL.shadow, seed: 6 } };

const D = meta.duration, NL = noiseFor(D);

export function draw(p, t, o) {
  const C = fit(o.palette, 8), S = o.seed;
  const N = (rate, seed = 0, off = 0) => NL(t, rate * 0.35, seed, off);
  const h = 15 * (0.85 + 0.1 * N(2, S + 1) + 0.05 * N(7, S + 2)), sway = N(0.5, S + 4) * 1.6;
  flameTongue(p, 0, 0, h, 4.6, sway, N, S * 17, [C[7], C[6], C[5], C[4], C[3]], [[1, 1, 0], [0.82, 0.9, 2], [0.62, 0.78, 3], [0.42, 0.62, 4]], 0.3, 0.7);
  flameTongue(p, 0, -1, h * 0.62, 2.6, sway, N, S * 17 + 3, [C[1], C[0]], [[1, 1, 0], [0.7, 0.9, 1]], 0.25, 0.6);
  p.glow(sway * 0.3, -h * 0.4, 12, C[5], 0.28);
  looped(t, D, 4, S + 40, (r) => ({ vx: r.range(-3, 3), vy: -r.range(10, 20), life: r.range(0.6, 1.2), ph: r.range(0, 6.3) }), (q, age) => {
    const k = 1 - age / q.life;
    if (k <= 0) return;
    const x = q.vx * age + Math.sin(age * 8 + q.ph) * 1.5, y = -h * 0.5 + q.vy * age;
    p.px(x, y, C[1]);
    p.px(x + 1, y, C[6]);
  });
}
