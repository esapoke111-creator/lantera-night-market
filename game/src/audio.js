// LANTERA sound: tiny original WebAudio blips, no audio files, works offline.

let ctx = null;
let muted = false;

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type = "sine", gain = 0.08, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const sfx = {
  play: () => tone(520, 0.12, "triangle", 0.09, 240),
  combo: (n) => { tone(660 + n * 90, 0.16, "triangle", 0.1, 320); tone(990 + n * 90, 0.2, "sine", 0.06, 200); },
  hurt: () => tone(160, 0.22, "sawtooth", 0.07, -80),
  heal: () => { tone(587, 0.18, "sine", 0.07, 120); tone(880, 0.22, "sine", 0.05, 80); },
  block: () => tone(300, 0.14, "square", 0.05, -60),
  denied: () => tone(190, 0.16, "square", 0.06, -40),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.34, "triangle", 0.1), i * 130)),
  loss: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.4, "triangle", 0.09), i * 170)),
  draft: () => tone(784, 0.2, "triangle", 0.09, 260),
};
