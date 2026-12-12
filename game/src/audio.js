// Synthesized sound: card snaps, bell tolls, brine bubbles. No audio files.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}
export function isMuted() {
  return muted;
}

function ensure() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.08, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const amp = ac.createGain();
  amp.gain.value = gain;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  card() { noise(0.09, 0.06); tone(620, 0.08, 'triangle', 0.05, 880); },
  hit() { noise(0.16, 0.14); tone(150, 0.18, 'sawtooth', 0.08, 60); },
  hurt() { tone(220, 0.22, 'sawtooth', 0.1, 110); },
  block() { tone(340, 0.12, 'square', 0.05, 300); noise(0.06, 0.04); },
  heal() { tone(523, 0.2, 'sine', 0.08); tone(784, 0.28, 'sine', 0.08, null, 0.1); },
  poison() { tone(300, 0.3, 'sine', 0.07, 140); tone(210, 0.3, 'sine', 0.06, 90, 0.12); },
  bell() { tone(196, 1.4, 'sine', 0.16); tone(294, 1.1, 'sine', 0.08); tone(392, 0.8, 'sine', 0.05); },
  coin() { tone(988, 0.09, 'square', 0.05); tone(1319, 0.16, 'square', 0.05, null, 0.07); },
  turn() { tone(440, 0.1, 'triangle', 0.06, 554); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.32, 'triangle', 0.1, null, i * 0.13)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, null, i * 0.18)); },
  select() { tone(740, 0.06, 'triangle', 0.045); },
  tide(high) {
    // A soft bell over water: rising pair for high tide, falling for low.
    if (high) { tone(392, 0.5, 'sine', 0.09); tone(587, 0.65, 'sine', 0.08, null, 0.14); }
    else { tone(587, 0.5, 'sine', 0.08); tone(392, 0.7, 'sine', 0.09, null, 0.14); }
    noise(0.5, 0.025);
  },
};
