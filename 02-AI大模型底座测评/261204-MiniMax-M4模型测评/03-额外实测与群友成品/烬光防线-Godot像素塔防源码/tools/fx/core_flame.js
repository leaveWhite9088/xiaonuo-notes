// A small flame for the top of a tower: one tongue, embers, a little light.
import { fit, mix, WHITE } from "../../_vendor/pixelfx/src/core/index.js";
import { PAL } from "../../_vendor/pixelfx/src/core/color.js";
import { noiseFor, hotFirst, flameTongue, looped } from "../../_vendor/pixelfx/src/fx/fire/_lib.js";

export const meta = { name: "Tower flame", size: [40, 40], origin: [20, 34], duration: 1.6, loop: true, fps: 30, bg: "dark",
  options: { palette: PAL.fire, height: 15, seed: 3 } };

const D = meta.duration, NL = noiseFor(D);
const LAYERS = [[1, 1, 5], [0.8, 0.88, 3], [0.6, 0.72, 2], [0.38, 0.52, 1], [0.18, 0.3, 0]];

export function draw(p, t, o) {
  const F = fit(o.palette, 8), H = hotFirst(F), S = o.seed;
  const N = (rate, seed = 0, off = 0) => NL(t, rate * 0.35, seed, off);
  const fl = 0.84 + 0.1 * N(2, S + 1) + 0.06 * N(7, S + 2);
  const h = o.height * fl, sway = N(0.5, S + 4) * 1.8 + N(1.5, S + 5) * 0.6;
  p.glow(sway * 0.3, -h * 0.45, 15 * fl, mix(H[3], H[4], 0.5), 0.3 * fl);
  flameTongue(p, 0, 0, h, 3.4 + o.height * 0.13, sway, N, S * 31, H, LAYERS, 0.3, 0.7);
  looped(t, D, 5, S + 300, (r) => ({ vx: r.range(-3, 3), vy: -r.range(12, 24), life: r.range(0.5, 1.1), ph: r.range(0, 6.3) }), (q, age) => {
    const k = 1 - age / q.life;
    if (k <= 0) return;
    const x = q.vx * age + Math.sin(age * 9 + q.ph) * 1.5, y = -h * 0.4 + q.vy * age;
    p.px(x, y, k > 0.6 ? WHITE : H[1]);
    p.glow(x + 0.5, y + 0.5, 2, H[2], 0.3 * k);
  });
}
