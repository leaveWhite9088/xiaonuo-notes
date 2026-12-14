// List the cmap subtables of a TTF/OTF and how many code points each maps.
import { readFileSync } from "node:fs";
const b = readFileSync(process.argv[2]);
const numTables = b.readUInt16BE(4), tables = {};
for (let i = 0; i < numTables; i++) { const o = 12 + i * 16; tables[b.toString("latin1", o, o + 4)] = { off: b.readUInt32BE(o + 8), len: b.readUInt32BE(o + 12) }; }
console.log("tables:", Object.keys(tables).join(" "), "| file", b.length, "bytes");
const c = tables.cmap.off, n = b.readUInt16BE(c + 2);
for (let i = 0; i < n; i++) {
  const o = c + 4 + i * 8, plat = b.readUInt16BE(o), enc = b.readUInt16BE(o + 2), sub = c + b.readUInt32BE(o + 4), fmt = b.readUInt16BE(sub);
  let count = 0, has = (cp) => false;
  if (fmt === 4) {
    const segX2 = b.readUInt16BE(sub + 6), seg = segX2 / 2, endO = sub + 14, startO = endO + segX2 + 2, deltaO = startO + segX2, rangeO = deltaO + segX2;
    const look = (cp) => { for (let s = 0; s < seg; s++) { const end = b.readUInt16BE(endO + s * 2); if (cp <= end) { const start = b.readUInt16BE(startO + s * 2); if (cp < start) return 0; const delta = b.readInt16BE(deltaO + s * 2), ro = b.readUInt16BE(rangeO + s * 2); if (ro === 0) return (cp + delta) & 0xffff; const g = b.readUInt16BE(rangeO + s * 2 + ro + (cp - start) * 2); return g === 0 ? 0 : (g + delta) & 0xffff; } } return 0; };
    for (let cp = 0x20; cp < 0xffff; cp++) if (look(cp)) count++;
    has = (cp) => look(cp) !== 0;
    console.log("  platform", plat, "encoding", enc, "format 4:", count, "code points | A:", has(65), "U+70EC:", has(0x70ec), "U+4E2D:", has(0x4e2d));
  } else if (fmt === 12) {
    const groups = b.readUInt32BE(sub + 12); count = 0;
    for (let g = 0; g < groups; g++) count += b.readUInt32BE(sub + 16 + g * 12 + 4) - b.readUInt32BE(sub + 16 + g * 12) + 1;
    console.log("  platform", plat, "encoding", enc, "format 12:", count, "code points");
  } else console.log("  platform", plat, "encoding", enc, "format", fmt);
}
