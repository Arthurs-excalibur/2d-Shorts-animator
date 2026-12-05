import fs from 'node:fs';
import path from 'node:path';

const SFX_DIR = path.join(process.cwd(), 'public', 'studio', 'sfx');
const BGM_DIR = path.join(process.cwd(), 'public', 'studio', 'bgm');
fs.mkdirSync(SFX_DIR, { recursive: true });
fs.mkdirSync(BGM_DIR, { recursive: true });

const SR = 44100;

function writeWav(filePath, samples) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(SR, 24);
  buffer.writeUInt32LE(SR * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buffer);
}

// Deterministic PRNG for clean repeatable noise shaping
function makeRng(seed = 1337) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s / 0xffffffff) * 2 - 1;
  };
}

function makeSamples(durationSec, fn) {
  const len = Math.floor(SR * durationSec);
  const out = new Float32Array(len);
  fn(out, len);
  return out;
}

// 1. Pop (snappy cartoon bubble pop for captions / icons)
writeWav(
  path.join(SFX_DIR, 'pop.wav'),
  makeSamples(0.14, (out, len) => {
    let phase = 0;
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const env = Math.exp(-t * 42) * Math.min(1, t / 0.004);
      const freq = 320 + 780 * Math.exp(-t * 36);
      phase += (2 * Math.PI * freq) / SR;
      out[i] = Math.sin(phase) * env * 0.72;
    }
  }),
);

// 2. Whoosh (bandpassed noise sweep for scene transitions & smear moves)
writeWav(
  path.join(SFX_DIR, 'whoosh.wav'),
  makeSamples(0.38, (out, len) => {
    const rng = makeRng(42);
    let lp = 0;
    let hp = 0;
    let prev = 0;
    for (let i = 0; i < len; i++) {
      const u = i / len;
      const env = Math.sin(Math.PI * u) ** 1.4;
      const center = 280 + 2600 * Math.sin(Math.PI * u) ** 2;
      const alpha = Math.min(0.85, (2 * Math.PI * center) / SR);
      const white = rng();
      lp = lp + alpha * (white - lp);
      hp = 0.92 * (hp + lp - prev);
      prev = lp;
      out[i] = Math.tanh(hp * 2.4) * env * 0.65;
    }
  }),
);

// 3. Thud (heavy low-end stamp / desk slam / stakes impact)
writeWav(
  path.join(SFX_DIR, 'thud.wav'),
  makeSamples(0.42, (out, len) => {
    const rng = makeRng(99);
    let phase = 0;
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const env = Math.exp(-t * 14) * Math.min(1, t / 0.003);
      const freq = 48 + 135 * Math.exp(-t * 32);
      phase += (2 * Math.PI * freq) / SR;
      const click = rng() * Math.exp(-t * 90) * 0.35;
      out[i] = Math.tanh((Math.sin(phase) * 1.3 + click) * env) * 0.85;
    }
  }),
);

// 4. Click (mechanical dial / UI tick)
writeWav(
  path.join(SFX_DIR, 'click.wav'),
  makeSamples(0.08, (out, len) => {
    const rng = makeRng(7);
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const env = Math.exp(-t * 85);
      const tone = Math.sin(2 * Math.PI * 1650 * t) + 0.5 * Math.sin(2 * Math.PI * 2900 * t);
      out[i] = (tone * 0.6 + rng() * 0.4) * env * 0.6;
    }
  }),
);

// 5. Shutter (camera snap / freeze-frame gag)
writeWav(
  path.join(SFX_DIR, 'shutter.wav'),
  makeSamples(0.22, (out, len) => {
    const rng = makeRng(2026);
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const burst1 = Math.exp(-t * 95);
      const burst2 = t > 0.055 ? Math.exp(-(t - 0.055) * 80) : 0;
      const n = rng() * (burst1 + burst2 * 0.85);
      const ping = Math.sin(2 * Math.PI * 2400 * t) * burst1 * 0.35;
      out[i] = Math.tanh((n * 0.9 + ping) * 1.3) * 0.7;
    }
  }),
);

// 6. Riser (1.2s suspense swell before a Head Fake twist)
writeWav(
  path.join(SFX_DIR, 'riser.wav'),
  makeSamples(1.2, (out, len) => {
    const rng = makeRng(515);
    let phase = 0;
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const u = i / len;
      const env = u ** 2.2 * (u > 0.94 ? (1 - u) / 0.06 : 1);
      const freq = 110 + 440 * u * u;
      phase += (2 * Math.PI * freq) / SR;
      const alpha = 0.05 + 0.55 * u;
      lp = lp + alpha * (rng() - lp);
      out[i] = (Math.sin(phase) * 0.45 + lp * 0.55) * env * 0.65;
    }
  }),
);

// 7. Ding (reveal / lightbulb / answer chime)
writeWav(
  path.join(SFX_DIR, 'ding.wav'),
  makeSamples(0.75, (out, len) => {
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const env = Math.exp(-t * 6.5) * Math.min(1, t / 0.004);
      const f = 1046.5; // C6
      const sig =
        Math.sin(2 * Math.PI * f * t) * 0.65 +
        Math.sin(2 * Math.PI * f * 2 * t) * 0.25 * Math.exp(-t * 8) +
        Math.sin(2 * Math.PI * f * 3.01 * t) * 0.1 * Math.exp(-t * 14);
      out[i] = sig * env * 0.6;
    }
  }),
);

// 8. Crack / Shatter burst (dramatic twist / empire split)
writeWav(
  path.join(SFX_DIR, 'crack.wav'),
  makeSamples(0.5, (out, len) => {
    const rng = makeRng(808);
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const env = Math.exp(-t * 14);
      const crackle = (Math.abs(rng()) > 0.72 ? rng() : rng() * 0.25) * env;
      const low = Math.sin(2 * Math.PI * 95 * t) * Math.exp(-t * 18) * 0.4;
      out[i] = Math.tanh((crackle + low) * 1.5) * 0.72;
    }
  }),
);

// 9. Loopable Tension Storytelling BGM (8-second seamless 120 BPM bed)
writeWav(
  path.join(BGM_DIR, 'tension_pulse.wav'),
  makeSamples(8.0, (out, len) => {
    // 120 BPM -> 0.5s per beat, 16 beats = 8.0s
    const notes = [55, 55, 65.41, 55, 49, 49, 58.27, 61.74]; // A1 tension progression
    const padNotes = [220, 261.63, 329.63]; // Am triad subtle atmosphere
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const beatIdx = Math.floor(t / 0.5);
      const beatT = t - beatIdx * 0.5;
      const eighthIdx = Math.floor(t / 0.25);
      const eighthT = t - eighthIdx * 0.25;

      const root = notes[Math.floor(beatIdx / 2) % notes.length];
      const bassEnv = Math.exp(-beatT * 7.5) * Math.min(1, beatT / 0.008);
      const bass =
        (Math.sin(2 * Math.PI * root * t) * 0.7 +
          Math.sin(2 * Math.PI * root * 2 * t) * 0.22) *
        bassEnv;

      // Subtle muted clock tick on 8ths
      const tickEnv = Math.exp(-eighthT * 48) * (eighthIdx % 2 === 0 ? 0.14 : 0.07);
      const tick = Math.sin(2 * Math.PI * 880 * eighthT) * tickEnv;

      // Soft warm low-level pad
      let pad = 0;
      for (const f of padNotes) {
        pad += Math.sin(2 * Math.PI * f * t) * 0.045;
      }

      // Seamless loop edge micro-fade (5ms)
      const edge = Math.min(1, i / (SR * 0.005), (len - 1 - i) / (SR * 0.005));
      out[i] = (bass * 0.45 + tick + pad) * edge * 0.55;
    }
  }),
);

console.log('Generated studio SFX & BGM assets in public/studio/.');
