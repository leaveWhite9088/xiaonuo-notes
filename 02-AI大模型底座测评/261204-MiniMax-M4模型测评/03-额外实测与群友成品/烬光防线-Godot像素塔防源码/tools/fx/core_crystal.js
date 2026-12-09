// A shard of ice hanging over a tower, bobbing, with motes round it; or a turning snowflake.
import { fit, WHITE, TAU } from "../../_vendor/pixelfx/src/core/index.js";
import { PAL } from "../../_vendor/pixelfx/src/core/color.js";
import { looped } from "../../_vendor/pixelfx/src/fx/fire/_lib.js";

export const meta = { name: "Tower crystal", size: [32, 36], origin: [16, 30], duration: 2.4, loop: true, fps: 30, bg: "dark",
  options: { palette: PAL.ice, seed: 5, flake: false } };

export function draw(p, t, o) {
  const C = fit(o.palette, 8), ph = t / meta.duration, y = -8 + Math.sin(ph * TAU) * 1.6;
  p.glow(0, y, 10, C[5], 0.25 + 0.1 * Math.sin(ph * TAU * 2));
  if (o.flake) {
    const a0 = ph * TAU * 0.5;
    for (let k = 0; k < 3; k++) {
      const a = a0 + (k * Math.PI) / 3, dx = Math.cos(a) * 4.6, dy = Math.sin(a) * 4.6;
      p.line(-dx, y - dy, dx, y + dy, C[6]);
      p.px(dx * 0.55 - dy * 0.25, y + dy * 0.55 + dx * 0.25, C[5]);
      p.px(dx * 0.55 + dy * 0.25, y + dy * 0.55 - dx * 0.25, C[5]);
    }
    p.px(0, y, WHITE);
  } else {
    const h = 7, w = 3;
    for (let r = -h; r <= h; r++) {
      const hw = Math.round(w * (1 - Math.abs(r) / h) + 0.3);
      for (let x = -hw; x <= hw; x++) p.px(x, y + r, x < 0 ? (r < 0 ? C[6] : C[5]) : (r < -2 ? C[4] : C[3]));
    }
    p.px(0, y - 3, WHITE);
    p.px(-1, y - 1, WHITE);
    if (Math.sin(ph * TAU * 2) > 0.9) { p.px(1, y - 4, WHITE); p.px(2, y - 5, C[7]); }
  }
  looped(t, meta.duration, 4, o.seed + 9, (r) => ({ a: r.range(0, TAU), d: r.range(6, 10), life: r.range(0.8, 1.4), sp: r.range(-1, 1) }), (q, age) => {
    const k = 1 - age / q.life;
    if (k <= 0) return;
    const a = q.a + q.sp * age, x = Math.cos(a) * q.d, yy = y + Math.sin(a) * q.d * 0.5;
    p.px(x, yy, k > 0.5 ? C[6] : C[4]);
    p.glow(x, yy, 2, C[5], 0.2 * k);
  });
}
