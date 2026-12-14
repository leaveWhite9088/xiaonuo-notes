// Byte-range fetching with retries and a stall watchdog, shared by the download tools.
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Follow redirects and learn the size of a download. */
export async function resolveUrl(u) {
  for (let i = 0; i < 6; i++) {
    try {
      const r = await fetch(u, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(30000) });
      const len = r.headers.get("content-length");
      if (r.ok && len) return { url: r.url, size: +len };
      const g = await fetch(u, { headers: { Range: "bytes=0-0" }, redirect: "follow", signal: AbortSignal.timeout(30000) });
      const cr = g.headers.get("content-range");
      if (g.status === 206 && cr) return { url: g.url, size: +cr.split("/")[1] };
    } catch (e) { /* retry */ }
    await sleep(1500);
  }
  throw new Error("cannot resolve " + u);
}

/** Bytes [start, end] of a URL, resuming after a stall or a dropped connection. */
export async function fetchRange(url, start, end, stallMs = 30000) {
  let pos = start;
  const parts = [];
  while (pos <= end) {
    const ac = new AbortController();
    let timer = setTimeout(() => ac.abort(), stallMs);
    try {
      const r = await fetch(url, { headers: { Range: "bytes=" + pos + "-" + end }, signal: ac.signal });
      if (r.status !== 206) throw new Error("status " + r.status);
      const reader = r.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        clearTimeout(timer);
        timer = setTimeout(() => ac.abort(), stallMs);
        parts.push(Buffer.from(value));
        pos += value.length;
      }
      clearTimeout(timer);
      if (pos <= end) throw new Error("short read");
    } catch (e) {
      clearTimeout(timer);
      await sleep(800);
    }
  }
  return Buffer.concat(parts);
}

/** Many ranges at once through a pool of connections; the buffers come back in order. */
export async function fetchRanges(url, ranges, conns = 8, piece = 8 * 1048576) {
  const jobs = [];
  for (const [a, b] of ranges) for (let s = a; s <= b; s += piece) jobs.push([s, Math.min(b, s + piece - 1)]);
  const out = new Array(jobs.length);
  let next = 0;
  async function worker() {
    while (next < jobs.length) {
      const i = next++;
      out[i] = await fetchRange(url, jobs[i][0], jobs[i][1]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(conns, jobs.length) }, worker));
  return Buffer.concat(out);
}
