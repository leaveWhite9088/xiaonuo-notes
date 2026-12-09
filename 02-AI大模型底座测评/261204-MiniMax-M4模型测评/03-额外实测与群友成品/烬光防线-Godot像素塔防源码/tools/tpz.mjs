#!/usr/bin/env node
// Pull single files out of a .tpz (a zip) by byte range, without downloading the whole archive.
//   node tpz.mjs <url> <outDir> [basename ...]      (no names: just list what is inside)
import { inflateRawSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import { join, basename } from "node:path";
import { resolveUrl, fetchRange, fetchRanges } from "./lib/range.mjs";

const [url, outDir, ...wanted] = process.argv.slice(2);
const info = await resolveUrl(url);
const S = info.size;
console.log("archive " + (S / 1048576).toFixed(1) + " MB");
const TAIL = Math.min(S, 256 * 1024);
const tail = await fetchRange(info.url, S - TAIL, S - 1);
let eocd = -1;
for (let i = tail.length - 22; i >= 0; i--) if (tail.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
if (eocd < 0) throw new Error("no end-of-directory record");
let cdSize = tail.readUInt32LE(eocd + 12), cdOff = tail.readUInt32LE(eocd + 16);
if (cdOff === 0xffffffff || cdSize === 0xffffffff) {
  const loc = eocd - 20;
  if (loc >= 0 && tail.readUInt32LE(loc) === 0x07064b50) {
    const z64 = Number(tail.readBigUInt64LE(loc + 8));
    const z = await fetchRange(info.url, z64, z64 + 55);
    cdSize = Number(z.readBigUInt64LE(40));
    cdOff = Number(z.readBigUInt64LE(48));
  }
}
const cd = await fetchRange(info.url, cdOff, cdOff + cdSize - 1);
const entries = [];
for (let p = 0; p + 46 <= cd.length && cd.readUInt32LE(p) === 0x02014b50;) {
  const method = cd.readUInt16LE(p + 10), csize = cd.readUInt32LE(p + 20), usize = cd.readUInt32LE(p + 24);
  const nlen = cd.readUInt16LE(p + 28), elen = cd.readUInt16LE(p + 30), clen = cd.readUInt16LE(p + 32);
  const lho = cd.readUInt32LE(p + 42);
  const name = cd.toString("utf8", p + 46, p + 46 + nlen);
  let c = csize, u = usize, o = lho;
  if (c === 0xffffffff || u === 0xffffffff || o === 0xffffffff) {
    let e = p + 46 + nlen;
    const end = e + elen;
    while (e + 4 <= end) {
      const id = cd.readUInt16LE(e), sz = cd.readUInt16LE(e + 2);
      if (id === 1) {
        let q = e + 4;
        if (u === 0xffffffff) { u = Number(cd.readBigUInt64LE(q)); q += 8; }
        if (c === 0xffffffff) { c = Number(cd.readBigUInt64LE(q)); q += 8; }
        if (o === 0xffffffff) { o = Number(cd.readBigUInt64LE(q)); q += 8; }
        break;
      }
      e += 4 + sz;
    }
  }
  entries.push({ name, method, csize: c, usize: u, offset: o, nlen });
  p += 46 + nlen + elen + clen;
}
console.log(entries.length + " entries:");
for (const e of entries) console.log("  " + (e.usize / 1048576).toFixed(1).padStart(7) + " MB  " + e.name);
if (!wanted.length) process.exit(0);
mkdirSync(outDir, { recursive: true });
for (const w of wanted) {
  const e = entries.find((x) => basename(x.name) === w);
  if (!e) { console.error("not in the archive: " + w); process.exitCode = 1; continue; }
  const t0 = Date.now();
  const blob = await fetchRanges(info.url, [[e.offset, e.offset + 30 + e.nlen + 512 + e.csize - 1]], 16);
  if (blob.readUInt32LE(0) !== 0x04034b50) throw new Error("bad local header for " + w);
  const start = 30 + blob.readUInt16LE(26) + blob.readUInt16LE(28);
  const data = blob.subarray(start, start + e.csize);
  const out = e.method === 0 ? data : inflateRawSync(data);
  if (out.length !== e.usize) throw new Error("size mismatch for " + w + ": " + out.length + " vs " + e.usize);
  writeFileSync(join(outDir, w), out);
  console.log("wrote " + w + "  " + (out.length / 1048576).toFixed(1) + " MB in " + ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
