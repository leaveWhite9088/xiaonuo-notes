// A bubbling brew: bubbles swell, rise off the surface and pop; a wisp of fume curls up.
import { fit, TAU } from "../../_vendor/pixelfx/src/core/index.js";
import { PAL } from "../../_vendor/pixelfx/src/core/color.js";
import { looped } from "../../_vendor/pixelfx/src/fx/fire/_lib.js";

export const meta = { name: "Tower brew", size: [36, 32], origin: [18, 26], duration: 2.4, loop: true, fps: 30, bg: "dark",
  options: { palette: PAL.poison, seed: 8 } };

export function draw(p, t, o) {
  const C = fit(o.palette, 8), S = o.seed;
  p.glow(0, -2, 11, C[4], 0.22);
  looped(t, meta.duration, 7, S, (r) => ({ x: r.range(-6, 6), vy: -r.range(4, 9), life: r.range(0.6, 1.2), s: r.range(0.8, 1.6) }), (q, age) => {
    const k = age / q.life;
    if (k >= 1) return;
    const x = q.x + Math.sin(age * 7 + q.x) * 0.8, y = q.vy * age, rad = q.s * (0.5 + 0.5 * k);
    if (k < 0.8) {
      p.disc(x, y, rad, (d) => (d > rad - 0.9 ? C[5] : C[3]));
      p.px(x - 0.5, y - 0.5, C[6]);
    } else {
      const s = (k - 0.8) * 5;
      for (const [dx, dy] of [[-2, -1], [2, -1], [0, -2], [-1, 1], [1, 1]]) p.px(x + dx * s, y + dy * s, C[5]);
    }
  });
  looped(t, meta.duration, 4, S + 50, (r) => ({ x: r.range(-4, 4), life: r.range(1.2, 1.9), ph: r.range(0, 6.3) }), (q, age) => {
    const k = 1 - age / q.life;
    if (k <= 0) return;
    p.disc(q.x + Math.sin(age * 3 + q.ph) * 2, -4 - age * 9, 1.5 + age * 1.5, C[4], 0.22 * k);
  });
}
