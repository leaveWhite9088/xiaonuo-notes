// Renders the procedural soundtrack (js/audio.js) to a 16-bit WAV file, for inspection or mixing.
// Usage:  node tools/render-audio.js [out.wav]        (default: audio-preview.wav in the project root)
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
globalThis.window = globalThis;
for (const f of ['js/core.js', 'js/audio.js']) vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
const t0 = Date.now();
const pcm = globalThis.DB.audio.renderSync();
const n = pcm.L.length, out = Buffer.alloc(44 + n * 4);
out.write('RIFF', 0); out.writeUInt32LE(36 + n * 4, 4); out.write('WAVEfmt ', 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22);
out.writeUInt32LE(pcm.sr, 24); out.writeUInt32LE(pcm.sr * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(n * 4, 40);
let peak = 0;
for (let i = 0; i < n; i++) {
  const l = Math.max(-1, Math.min(1, pcm.L[i])), r = Math.max(-1, Math.min(1, pcm.R[i]));
  peak = Math.max(peak, Math.abs(l), Math.abs(r));
  out.writeInt16LE(Math.round(l * 32767), 44 + i * 4); out.writeInt16LE(Math.round(r * 32767), 46 + i * 4);
}
const file = path.resolve(root, process.argv[2] || 'audio-preview.wav');
fs.writeFileSync(file, out);
console.log('rendered ' + (n / pcm.sr).toFixed(2) + ' s in ' + (Date.now() - t0) + ' ms, peak ' + peak.toFixed(3) + ' -> ' + file);
