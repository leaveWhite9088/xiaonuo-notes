// Arcs that crackle off the ball of a coil: new ones fifteen times a second.
import { fit, WHITE, TAU, rand } from "../../_vendor/pixelfx/src/core/index.js";
import { PAL } from "../../_vendor/pixelfx/src/core/color.js";

export const meta = { name: "Tower spark", size: [40, 36], origin: [20, 22], duration: 1.2, loop: true, fps: 30, bg: "dark",
  options: { palette: PAL.electric, seed: 7, big: false } };

export function draw(p, t, o) {
  const C = fit(o.palette, 8), R = o.big ? 10 : 6.5, S = o.seed, f = Math.floor(t * 15);
  p.glow(0, 0, R + 4, C[4], 0.2 + 0.12 * rand(f, S));
  for (let i = 0; i < (o.big ? 4 : 3); i++) {
    const a0 = rand(f, S + i, 1) * TAU, a1 = a0 + (rand(f, S + i, 2) - 0.5) * 2.6, r0 = 2 + rand(f, S + i, 3) * 2;
    const n = 3 + Math.floor(rand(f, S + i, 4) * 3);
    let x = Math.cos(a0) * r0, y = Math.sin(a0) * r0 * 0.8;
    for (let k = 1; k <= n; k++) {
      const u = k / n, rr = r0 + (R - r0) * Math.sin(u * Math.PI), a = a0 + (a1 - a0) * u + (rand(f, S + i, 5 + k) - 0.5) * 0.9;
      const nx = Math.cos(a) * rr, ny = Math.sin(a) * rr * 0.8;
      p.line(x, y, nx, ny, C[6]);
      if (k < n) p.line(x + 1, y, nx + 1, ny, C[4]);
      x = nx;
      y = ny;
    }
    p.glow(x, y, 3, C[5], 0.3);
  }
  p.px(0, 0, WHITE);
}
