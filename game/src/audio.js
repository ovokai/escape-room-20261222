// Tiny WebAudio sound kit: every sound is synthesized, no audio files.
// Clicks have weight, locks thunk, the clock chimes when it is wound.

let ctx = null;
function audio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.15, gain = 0.12, at = 0, slide = 0 } = {}) {
  const c = audio(); if (!c) return;
  const t = c.currentTime + at;
  const osc = c.createOscillator(); const g = c.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

function noise({ dur = 0.12, gain = 0.08, at = 0, freq = 900 } = {}) {
  const c = audio(); if (!c) return;
  const t = c.currentTime + at;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const filter = c.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(c.destination);
  src.start(t);
}

export const sfx = {
  click()   { noise({ dur: 0.05, gain: 0.05, freq: 2200 }); tone(660, { type: 'triangle', dur: 0.06, gain: 0.04 }); },
  pickup()  { tone(880, { type: 'triangle', dur: 0.12, gain: 0.1 }); tone(1318, { type: 'triangle', dur: 0.18, gain: 0.1, at: 0.08 }); },
  denied()  { tone(160, { type: 'square', dur: 0.16, gain: 0.05 }); tone(140, { type: 'square', dur: 0.2, gain: 0.05, at: 0.12 }); },
  unlock()  { noise({ dur: 0.08, gain: 0.1, freq: 1400 }); tone(520, { type: 'triangle', dur: 0.14, gain: 0.1, at: 0.05 });
              tone(780, { type: 'triangle', dur: 0.22, gain: 0.1, at: 0.16 }); },
  thunk()   { tone(90, { dur: 0.3, gain: 0.22, slide: -40 }); noise({ dur: 0.18, gain: 0.1, freq: 300 }); },
  keypad()  { tone(1046, { type: 'square', dur: 0.07, gain: 0.045 }); },
  dialTurn(){ noise({ dur: 0.09, gain: 0.09, freq: 700 }); tone(340, { type: 'triangle', dur: 0.1, gain: 0.07 }); },
  screw()   { for (let i = 0; i < 4; i++) noise({ dur: 0.07, gain: 0.07, freq: 1800, at: i * 0.13 }); },
  chime()   { [659, 523, 587, 392].forEach((f, i) => tone(f, { dur: 0.9, gain: 0.11, at: i * 0.34 }));
              tone(196, { dur: 1.6, gain: 0.1, at: 1.36 }); },
  fanfare() { [523, 659, 784, 1046].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.5, gain: 0.12, at: i * 0.16 }));
              tone(1318, { type: 'triangle', dur: 1.1, gain: 0.12, at: 0.68 }); },
};
