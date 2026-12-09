#!/usr/bin/env node
// Sound for the game, synthesised: short chiptune effects and one looping piece of music.
// Writes 16-bit mono WAV files to game/assets/audio.
//   node tools/build-audio.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "game", "assets", "audio");
mkdirSync(OUT, { recursive: true });
const RATE = 22050;
const buf = (sec) => new Float32Array(Math.ceil(sec * RATE));

/** An oscillator sweeping from f0 to f1, with an attack and a release. lp (0..1) softens it. */
function tone(b, t0, dur, f0, f1, vol, shape = "square", duty = 0.5, attack = 0.005, release = 0.05, lp = 0) {
  const n0 = Math.floor(t0 * RATE), n = Math.floor(dur * RATE);
  let ph = 0, y = 0;
  for (let i = 0; i < n; i++) {
    const u = i / n, f = f0 * Math.pow(f1 / f0, u);
    ph += f / RATE;
    ph -= Math.floor(ph);
    let s = shape === "square" ? (ph < duty ? 1 : -1) : shape === "tri" ? 4 * Math.abs(ph - 0.5) - 1 : shape === "saw" ? 2 * ph - 1 : Math.sin(ph * 6.2832);
    let v = s * Math.min(1, i / (attack * RATE)) * Math.min(1, (n - i) / (release * RATE)) * vol;
    if (lp > 0) { y += (v - y) * lp; v = y; }
    if (n0 + i < b.length) b[n0 + i] += v;
  }
}
/** Filtered noise. lp is the share of each sample that gets through (1 is white). */
function noise(b, t0, dur, vol, lp = 1, attack = 0.002, release = 0.05, seed = 1) {
  const n0 = Math.floor(t0 * RATE), n = Math.floor(dur * RATE);
  let s = seed >>> 0, y = 0;
  for (let i = 0; i < n; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    y += ((s / 2147483648 - 1) - y) * lp;
    if (n0 + i < b.length) b[n0 + i] += y * Math.min(1, i / (attack * RATE)) * Math.min(1, (n - i) / (release * RATE)) * vol;
  }
}
function save(name, b, peak = 0.9) {
  let top = 0;
  for (const v of b) top = Math.max(top, Math.abs(v));
  const k = top > 0 ? peak / top : 1, data = Buffer.alloc(44 + b.length * 2);
  data.write("RIFF", 0); data.writeUInt32LE(36 + b.length * 2, 4); data.write("WAVEfmt ", 8);
  data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(1, 22);
  data.writeUInt32LE(RATE, 24); data.writeUInt32LE(RATE * 2, 28); data.writeUInt16LE(2, 32); data.writeUInt16LE(16, 34);
  data.write("data", 36); data.writeUInt32LE(b.length * 2, 40);
  for (let i = 0; i < b.length; i++) data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, b[i] * k)) * 32767), 44 + i * 2);
  writeFileSync(join(OUT, name + ".wav"), data);
}
const fx = (name, sec, build) => { const b = buf(sec); build(b); save(name, b); };

// shots
fx("shoot_phys", 0.1, (b) => { noise(b, 0, 0.05, 0.6, 0.6, 0.001, 0.04); tone(b, 0, 0.07, 900, 300, 0.4, "tri"); });
fx("shoot_fire", 0.24, (b) => { noise(b, 0, 0.22, 0.7, 0.12, 0.04, 0.16); tone(b, 0, 0.16, 220, 110, 0.3, "tri"); });
fx("shoot_ice", 0.16, (b) => { tone(b, 0, 0.14, 2100, 1500, 0.5, "sine", 0.5, 0.002, 0.1); tone(b, 0, 0.05, 3200, 2600, 0.2, "sine"); noise(b, 0, 0.02, 0.3, 0.8, 0.001, 0.02); });
fx("shoot_bolt", 0.14, (b) => { let t = 0; for (let i = 0; i < 6; i++) { tone(b, t, 0.024, 1800 - i * 180 + (i % 2) * 500, 1400 - i * 150, 0.5, "square", 0.3, 0.001, 0.01, 0.6); t += 0.022; } });
fx("shoot_arcane", 0.14, (b) => { tone(b, 0, 0.06, 660, 700, 0.5, "square", 0.25, 0.003, 0.03, 0.5); tone(b, 0.05, 0.08, 990, 1040, 0.5, "square", 0.25, 0.003, 0.05, 0.5); });
fx("shoot_holy", 0.26, (b) => { tone(b, 0, 0.24, 880, 880, 0.4, "tri", 0.5, 0.004, 0.18); tone(b, 0.02, 0.22, 1320, 1320, 0.3, "sine", 0.5, 0.004, 0.16); });
fx("shoot_shadow", 0.22, (b) => { tone(b, 0, 0.2, 320, 110, 0.6, "sine", 0.5, 0.01, 0.12); noise(b, 0, 0.18, 0.3, 0.08, 0.02, 0.12); });
fx("shoot_poison", 0.16, (b) => { tone(b, 0, 0.06, 380, 720, 0.5, "sine", 0.5, 0.004, 0.03); tone(b, 0.05, 0.09, 720, 460, 0.5, "sine", 0.5, 0.004, 0.06); });
// hits
const hit = (name, f, lp, len = 0.09) => fx(name, len + 0.02, (b) => { noise(b, 0, len, 0.8, lp, 0.001, len * 0.8, f); tone(b, 0, len * 0.7, f * 1.4, f * 0.6, 0.4, "tri", 0.5, 0.001, len * 0.5); });
hit("hit_phys", 260, 0.5); hit("hit_fire", 180, 0.2, 0.14); hit("hit_ice", 900, 0.9); hit("hit_bolt", 700, 0.8); hit("hit_arcane", 480, 0.4);
hit("hit_holy", 620, 0.6, 0.12); hit("hit_shadow", 140, 0.15, 0.14); hit("hit_poison", 340, 0.3, 0.12);
// events
fx("zap", 0.26, (b) => { let t = 0; for (let i = 0; i < 10; i++) { tone(b, t, 0.026, 2400 - i * 160 + (i % 3) * 600, 1500, 0.5, "square", 0.3, 0.001, 0.012, 0.6); t += 0.024; } noise(b, 0, 0.2, 0.25, 0.7, 0.002, 0.15); });
fx("pulse", 0.4, (b) => { tone(b, 0, 0.3, 150, 50, 0.8, "sine", 0.5, 0.004, 0.2); noise(b, 0, 0.36, 0.4, 0.1, 0.02, 0.3); });
fx("hands", 0.5, (b) => { tone(b, 0, 0.45, 90, 45, 0.8, "saw", 0.5, 0.03, 0.3, 0.08); noise(b, 0.05, 0.3, 0.3, 0.06, 0.05, 0.25); });
fx("gaze", 0.36, (b) => { tone(b, 0, 0.32, 520, 500, 0.4, "sine", 0.5, 0.02, 0.2); tone(b, 0, 0.32, 551, 530, 0.4, "sine", 0.5, 0.02, 0.2); });
fx("spell", 0.8, (b) => { tone(b, 0, 0.4, 200, 900, 0.4, "square", 0.25, 0.05, 0.1, 0.3); tone(b, 0.38, 0.4, 160, 40, 0.9, "sine", 0.5, 0.004, 0.3); noise(b, 0.38, 0.4, 0.5, 0.15, 0.004, 0.3); });
fx("die", 0.1, (b) => { tone(b, 0, 0.09, 520, 180, 0.6, "sine", 0.5, 0.002, 0.06); noise(b, 0, 0.03, 0.2, 0.5, 0.001, 0.02); });
fx("leak", 0.36, (b) => { tone(b, 0, 0.16, 440, 415, 0.5, "square", 0.5, 0.005, 0.06, 0.4); tone(b, 0.15, 0.2, 311, 294, 0.5, "square", 0.5, 0.005, 0.12, 0.4); });
fx("build", 0.14, (b) => { noise(b, 0, 0.03, 0.7, 0.5, 0.001, 0.02); tone(b, 0, 0.05, 300, 200, 0.5, "tri"); noise(b, 0.07, 0.03, 0.6, 0.5, 0.001, 0.02); tone(b, 0.07, 0.06, 380, 260, 0.5, "tri"); });
fx("upgrade", 0.36, (b) => { [523, 659, 784, 1047].forEach((f, i) => tone(b, i * 0.06, 0.12, f, f, 0.4, "square", 0.25, 0.003, 0.08, 0.5)); });
fx("sell", 0.24, (b) => { tone(b, 0, 0.07, 1568, 1568, 0.4, "sine", 0.5, 0.002, 0.05); tone(b, 0.08, 0.14, 2093, 2093, 0.4, "sine", 0.5, 0.002, 0.1); });
fx("deny", 0.14, (b) => { tone(b, 0, 0.12, 110, 100, 0.6, "square", 0.5, 0.004, 0.04, 0.3); });
fx("click", 0.04, (b) => { tone(b, 0, 0.03, 1200, 900, 0.5, "tri", 0.5, 0.001, 0.02); });
fx("relic", 0.6, (b) => { [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(b, i * 0.07, 0.22, f, f, 0.3, "tri", 0.5, 0.004, 0.16)); });
fx("wave", 0.6, (b) => { tone(b, 0, 0.24, 440, 440, 0.5, "square", 0.5, 0.02, 0.08, 0.35); tone(b, 0.26, 0.32, 659, 659, 0.5, "square", 0.5, 0.02, 0.18, 0.35); });
fx("boss", 1.0, (b) => { tone(b, 0, 0.95, 110, 104, 0.6, "saw", 0.5, 0.05, 0.5, 0.1); tone(b, 0, 0.95, 155.6, 147, 0.5, "saw", 0.5, 0.05, 0.5, 0.1); noise(b, 0, 0.3, 0.2, 0.1, 0.05, 0.25); });
fx("clear", 0.5, (b) => { [523, 659, 784].forEach((f, i) => tone(b, i * 0.09, 0.2, f, f, 0.4, "tri", 0.5, 0.005, 0.14)); });

// music: sixteen bars in A minor at 96 bpm, the second eight with drums and the arpeggio an octave up
const BPM = 96, STEP = 60 / BPM / 4, BARS = 16, LEN = BARS * 16 * STEP;
const m = buf(LEN + 0.6);
const hz = (n) => { const k = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, p = n.match(/([A-G])(#|b)?(\d)/); return 440 * Math.pow(2, (k[p[1]] + (p[2] === "#" ? 1 : p[2] === "b" ? -1 : 0) + (parseInt(p[3]) - 4) * 12) / 12); };
const CH = [["A2", ["A3", "C4", "E4", "A4"]], ["A2", ["A3", "C4", "E4", "A4"]], ["F2", ["F3", "A3", "C4", "F4"]], ["F2", ["F3", "A3", "C4", "F4"]],
  ["C3", ["G3", "C4", "E4", "G4"]], ["C3", ["G3", "C4", "E4", "G4"]], ["G2", ["G3", "B3", "D4", "G4"]], ["E2", ["E3", "G3", "B3", "E4"]]];
const ARP = [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 1, 2, 1];
const MEL = [
  [[0, 4, "E5"], [4, 2, "A5"], [6, 2, "G5"], [8, 4, "E5"], [12, 2, "D5"], [14, 2, "E5"]],
  [[0, 6, "C5"], [6, 2, "E5"], [8, 8, "A4"]],
  [[0, 4, "F5"], [4, 2, "A5"], [6, 2, "G5"], [8, 4, "F5"], [12, 2, "E5"], [14, 2, "F5"]],
  [[0, 6, "C5"], [6, 2, "F5"], [8, 8, "A5"]],
  [[0, 4, "G5"], [4, 2, "C6"], [6, 2, "B5"], [8, 4, "G5"], [12, 2, "E5"], [14, 2, "G5"]],
  [[0, 6, "E5"], [6, 2, "G5"], [8, 6, "C6"], [14, 2, "B5"]],
  [[0, 4, "D6"], [4, 4, "B5"], [8, 4, "G5"], [12, 4, "B5"]],
  [[0, 8, "E5"], [8, 4, "B4"], [12, 2, "E5"], [14, 2, "D5"]],
];
for (let bar = 0; bar < BARS; bar++) {
  const [root, tones] = CH[bar % 8], t0 = bar * 16 * STEP, second = bar >= 8;
  for (let s = 0; s < 16; s++) {
    const f = hz(tones[ARP[s]]) * (second ? 2 : 1);
    tone(m, t0 + s * STEP, STEP * 0.9, f, f, 0.09, "square", 0.25, 0.004, 0.06, 0.35);
  }
  for (const s of [0, 8]) tone(m, t0 + s * STEP, STEP * 7, hz(root), hz(root), 0.26, "tri", 0.5, 0.01, 0.2);
  tone(m, t0 + 14 * STEP, STEP * 2, hz(root) * 2, hz(root) * 2, 0.15, "tri", 0.5, 0.01, 0.1);
  for (const [s, len, n] of MEL[bar % 8]) tone(m, t0 + s * STEP, len * STEP * 0.92, hz(n), hz(n), second ? 0.13 : 0.16, "square", 0.5, 0.01, 0.08, 0.45);
  if (second) {
    for (const s of [0, 8]) tone(m, t0 + s * STEP, 0.14, 110, 45, 0.5, "sine", 0.5, 0.002, 0.1);
    for (const s of [4, 12]) noise(m, t0 + s * STEP, 0.12, 0.15, 0.5, 0.002, 0.09, bar * 7 + s);
    for (let s = 2; s < 16; s += 4) noise(m, t0 + s * STEP, 0.04, 0.06, 0.9, 0.001, 0.03, bar * 13 + s);
  }
}
save("music", m.subarray(0, Math.round(LEN * RATE)), 0.8);
console.log("audio: " + (LEN).toFixed(1) + "s of music, effects written to game/assets/audio");
