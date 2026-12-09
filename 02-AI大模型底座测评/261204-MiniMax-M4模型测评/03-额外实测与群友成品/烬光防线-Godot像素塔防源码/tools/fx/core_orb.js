// A ball of smoky glass with a hot heart and a ring of light going round it.
import { fit, WHITE, TAU } from "../../_vendor/pixelfx/src/core/index.js";
import { PAL } from "../../_vendor/pixelfx/src/core/color.js";
import { looped } from "../../_vendor/pixelfx/src/fx/fire/_lib.js";

export const meta = { name: "Tower orb", size: [36, 36], origin: [18, 22], duration: 2, loop: true, fps: 30, bg: "dark",
  options: { palette: PAL.arcane, seed: 4, big: false } };

export function draw(p, t, o) {
  const C = fit(o.palette, 8), ph = t / meta.duration, r = o.big ? 5 : 4, y = -Math.sin(ph * TAU) * 1.2;
  p.glow(0, y, r + 7, C[4], 0.3);
  const back = (a) => { const x = Math.cos(a) * (r + 4), yy = y + Math.sin(a) * 2.2; p.px(x, yy, Math.sin(a) < 0 ? C[3] : C[5]); };
  for (let a = Math.PI; a < TAU; a += 0.22) back(a + ph * TAU);
  p.disc(0, y, r, (d) => (d > r - 1.2 ? C[3] : d > r - 2.4 ? C[2] : C[1]));
  p.disc(0, y, r * 0.45, C[6]);
  p.px(-1, y - 1, WHITE);
  for (let a = 0; a < Math.PI; a += 0.22) back(a + ph * TAU);
  const ga = ph * TAU * 2;
  p.px(Math.cos(ga) * (r + 4), y + Math.sin(ga) * 2.2, WHITE);
  looped(t, meta.duration, 3, o.seed + 20, (r2) => ({ a: r2.range(0, TAU), d: r2.range(r + 5, r + 9), life: r2.range(0.7, 1.2), sp: r2.range(-1.5, 1.5) }), (q, age) => {
    const k = 1 - age / q.life;
    if (k <= 0) return;
    const a = q.a + q.sp * age, x = Math.cos(a) * q.d, yy = y + Math.sin(a) * q.d * 0.6;
    p.px(x, yy, k > 0.5 ? C[6] : C[4]);
  });
}
