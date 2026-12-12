// All sound in Ember & Tide is synthesised live with the Web Audio API:
// card swishes, ember strikes, venom hisses, coin chimes and a slow sea
// drone under a sparse pentatonic pluck melody. No audio files, no network.

let ctx = null;
let masterGain = null;
let muted = false;
let droneNodes = null;
let melodyTimer = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  masterGain = ctx.createGain();
  masterGain.gain.value = muted ? 0 : 0.5;
  masterGain.connect(ctx.destination);
  return ctx;
}
export function setMuted(value) {
  muted = value;
  if (masterGain) masterGain.gain.value = muted ? 0 : 0.5;
}
export function isMuted() { return muted; }

function tone({ freq = 440, endFreq = null, type = 'sine', dur = 0.18, vol = 0.2, delay = 0 }) {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(masterGain);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.16, vol = 0.16, delay = 0, lowpass = 2400 }) {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const buffer = ctx.createBuffer(1, Math.max(1, ctx.sampleRate * dur), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = lowpass;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(masterGain);
  src.start(t0);
}

export const sfx = {
  cardPick() { tone({ freq: 660, endFreq: 880, type: 'triangle', dur: 0.09, vol: 0.08 }); },
  cardPlay() { noiseBurst({ dur: 0.14, vol: 0.1, lowpass: 3200 }); tone({ freq: 392, endFreq: 587, type: 'triangle', dur: 0.14, vol: 0.1 }); },
  strike() { noiseBurst({ dur: 0.12, vol: 0.22, lowpass: 1800 }); tone({ freq: 180, endFreq: 60, type: 'sawtooth', dur: 0.16, vol: 0.16 }); },
  heavyStrike() { noiseBurst({ dur: 0.24, vol: 0.3, lowpass: 1200 }); tone({ freq: 120, endFreq: 38, type: 'sawtooth', dur: 0.3, vol: 0.24 }); },
  blocked() { tone({ freq: 240, endFreq: 180, type: 'square', dur: 0.1, vol: 0.07 }); },
  blockGain() { tone({ freq: 330, endFreq: 495, type: 'triangle', dur: 0.16, vol: 0.12 }); },
  venom() { noiseBurst({ dur: 0.3, vol: 0.1, lowpass: 5200 }); tone({ freq: 880, endFreq: 440, type: 'sine', dur: 0.28, vol: 0.07 }); },
  heal() { [523, 659, 784].forEach((f, i) => tone({ freq: f, type: 'sine', dur: 0.3, vol: 0.1, delay: i * 0.09 })); },
  coin() { tone({ freq: 1318, type: 'square', dur: 0.09, vol: 0.06 }); tone({ freq: 1760, type: 'square', dur: 0.16, vol: 0.06, delay: 0.07 }); },
  potion() { tone({ freq: 440, endFreq: 990, type: 'sine', dur: 0.24, vol: 0.13 }); },
  enemyDown() { tone({ freq: 392, endFreq: 98, type: 'triangle', dur: 0.5, vol: 0.18 }); noiseBurst({ dur: 0.4, vol: 0.12, lowpass: 700 }); },
  hurt() { tone({ freq: 220, endFreq: 110, type: 'sawtooth', dur: 0.2, vol: 0.16 }); },
  turnStart() { tone({ freq: 587, type: 'triangle', dur: 0.12, vol: 0.08 }); },
  victory() { [392, 523, 659, 784, 1046].forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.42, vol: 0.14, delay: i * 0.13 })); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.55, vol: 0.14, delay: i * 0.22 })); },
  sail() { noiseBurst({ dur: 0.5, vol: 0.07, lowpass: 900 }); tone({ freq: 262, endFreq: 392, type: 'sine', dur: 0.45, vol: 0.08 }); },
  relic() { [784, 988, 1175].forEach((f, i) => tone({ freq: f, type: 'sine', dur: 0.4, vol: 0.11, delay: i * 0.1 })); },
};

const MELODY_NOTES = [220, 262, 294, 330, 392, 440, 523];
export function startSeaAmbience() {
  if (!ensureAudio() || droneNodes) return;
  const oscA = ctx.createOscillator(); oscA.type = 'sine'; oscA.frequency.value = 55;
  const oscB = ctx.createOscillator(); oscB.type = 'sine'; oscB.frequency.value = 82.5;
  const gain = ctx.createGain(); gain.gain.value = 0.045;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain).connect(gain.gain);
  oscA.connect(gain); oscB.connect(gain); gain.connect(masterGain);
  oscA.start(); oscB.start(); lfo.start();
  droneNodes = { oscA, oscB, lfo, gain };
  const pluck = () => {
    if (!droneNodes) return;
    if (Math.random() < 0.72) {
      const freq = MELODY_NOTES[Math.floor(Math.random() * MELODY_NOTES.length)];
      tone({ freq, type: 'triangle', dur: 1.4, vol: 0.045 });
      if (Math.random() < 0.3) tone({ freq: freq * 1.5, type: 'sine', dur: 1.1, vol: 0.025, delay: 0.28 });
    }
    melodyTimer = setTimeout(pluck, 1600 + Math.random() * 2200);
  };
  melodyTimer = setTimeout(pluck, 900);
}
export function stopSeaAmbience() {
  if (melodyTimer) clearTimeout(melodyTimer);
  melodyTimer = null;
  if (droneNodes) {
    for (const node of [droneNodes.oscA, droneNodes.oscB, droneNodes.lfo]) { try { node.stop(); } catch { /* already stopped */ } }
    droneNodes = null;
  }
}
