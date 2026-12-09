#!/usr/bin/env node
// Parallel range downloader: node dl.mjs <url> <out> [connections]
// GitHub's release CDN throttles each connection, so many range requests in parallel go much faster.
import { openSync, writeSync, closeSync, existsSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

const [url, out, connsArg] = process.argv.slice(2);
if (!url || !out) { console.error("usage: node dl.mjs <url> <out> [connections]"); process.exit(1); }
const N = Math.max(1, +(connsArg ?? 8));
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

async function resolve(u) {
  for (let i = 0; i < 6; i++) {
    try {
      const r = await fetch(u, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(30000) });
      const len = r.headers.get("content-length");
      if (r.ok && len) return { url: r.url, size: +len };
      // some hosts answer HEAD without a length: ask for one byte instead
      const g = await fetch(u, { headers: { Range: "bytes=0-0" }, redirect: "follow", signal: AbortSignal.timeout(30000) });
      const cr = g.headers.get("content-range");
      if (g.status === 206 && cr) return { url: g.url, size: +cr.split("/")[1] };
    } catch (e) { /* retry */ }
    await sleep(1500);
  }
  throw new Error("cannot resolve " + u);
}

const info = await resolve(url);
console.log("size " + (info.size / 1048576).toFixed(1) + " MB, " + N + " connections");
mkdirSync(dirname(out), { recursive: true });
const fd = openSync(out, existsSync(out) ? "r+" : "w");
let done = 0, lastPrint = 0, retries = 0;
const started = Date.now();
const MB = 1048576;

async function chunk(i) {
  const start = Math.floor((info.size * i) / N), end = Math.floor((info.size * (i + 1)) / N) - 1;
  let pos = start;
  while (pos <= end) {
    const ac = new AbortController();
    let stall = setTimeout(() => ac.abort(), 30000);
    const kick = () => { clearTimeout(stall); stall = setTimeout(() => ac.abort(), 30000); };
    try {
      const r = await fetch(info.url, { headers: { Range: "bytes=" + pos + "-" + end }, signal: ac.signal });
      if (r.status !== 206) throw new Error("status " + r.status);
      const reader = r.body.getReader();
      for (;;) {
        const { done: fin, value } = await reader.read();
        if (fin) break;
        kick();
        writeSync(fd, value, 0, value.length, pos);
        pos += value.length;
        done += value.length;
        const now = Date.now();
        if (now - lastPrint > 5000) {
          lastPrint = now;
          const el = (now - started) / 1000;
          console.log((done / MB).toFixed(1) + " MB  " + (done / MB / el).toFixed(2) + " MB/s  " + ((100 * done) / info.size).toFixed(0) + "%");
        }
      }
      clearTimeout(stall);
      if (pos <= end) throw new Error("short read");
    } catch (e) {
      clearTimeout(stall);
      retries++;
      await sleep(800);
    }
  }
}
await Promise.all(Array.from({ length: N }, (_, i) => chunk(i)));
closeSync(fd);
const el = (Date.now() - started) / 1000;
console.log("done " + (done / MB).toFixed(1) + " MB in " + el.toFixed(1) + "s (" + (done / MB / el).toFixed(2) + " MB/s), retries " + retries);
