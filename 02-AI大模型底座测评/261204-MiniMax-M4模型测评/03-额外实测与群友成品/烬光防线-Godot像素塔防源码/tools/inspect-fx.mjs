import { allIds, loadEffect } from "../_vendor/pixelfx/tools/lib/fxlib.mjs";
const only = process.argv.slice(2);
for (const id of allIds()) {
  if (only.length && !only.some((p) => id.startsWith(p))) continue;
  const fx = await loadEffect(id), o = fx.meta.options ?? {};
  const parts = Object.entries(o).map(([k, v]) => {
    const s = Array.isArray(v) && v.every((x) => typeof x === "string" && x[0] === "#") ? "ramp" + v.length : JSON.stringify(v);
    return k + "=" + (s.length > 44 ? s.slice(0, 41) + "..." : s);
  });
  console.log(id.padEnd(28) + parts.join("  "));
}