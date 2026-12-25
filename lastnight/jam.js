// The front page's music, made on the spot so there's nothing to license.
// Act 0 sounds like a party behind a door. Each photo opens the door. At noon it stops, and the goat has an opinion.
const BPM = 122, B = 60 / BPM, ROOT = [110, 87.31, 130.81, 98], THIRD = [1.189, 1.26, 1.26, 1.26];
export function makeJam(quiet) {
  const c = new (window.AudioContext || window.webkitAudioContext)(), out = c.createGain(), door = c.createBiquadFilter(), band = c.createGain(), squash = c.createDynamicsCompressor();
  out.gain.value = quiet ? 0 : 0.5; door.type = "lowpass"; door.frequency.value = 260; door.Q.value = 0.6; band.connect(door); door.connect(squash); squash.connect(out); out.connect(c.destination); c.resume();
  const noise = c.createBuffer(1, c.sampleRate, c.sampleRate), d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const env = (t, v, l, to = band) => { const g = c.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + l); g.connect(to); return g; };
  const osc = (type, f, t, v, l, to) => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(env(t, v, l, to)); o.start(t); o.stop(t + l); return o; };
  const hiss = (t, v, l, hp) => { const s = c.createBufferSource(), f = c.createBiquadFilter(); s.buffer = noise; f.type = "highpass"; f.frequency.value = hp; s.connect(f); f.connect(env(t, v, l)); s.start(t, Math.random() * 0.5, l); };
  let act = 0, n = 0, next = c.currentTime + 0.08;
  const beat = (t, b) => { const k = Math.floor(b / 4) % 4, r = ROOT[k];
    osc("sine", 150, t, 0.9, 0.28).frequency.exponentialRampToValueAtTime(42, t + 0.12); hiss(t + B / 2, 0.16, 0.05, 8000); if (b % 2) hiss(t, 0.3, 0.14, 1800);
    for (const s of [0.5, 0.75]) osc("triangle", r / 2, t + s * B, 0.5, 0.2); if (b % 4 === 0) for (const m of [1, THIRD[k], 1.498]) osc("sawtooth", r * 2 * m, t, 0.07, 0.5); if (b % 4 === 2) for (const m of [1, THIRD[k], 1.498]) osc("sawtooth", r * 2 * m, t + B / 2, 0.06, 0.3);
    if (act > 0) osc("square", r * 4 * [1, 1.498, 2, 1.498][b % 4], t + B / 4, 0.03, 0.16);
    if (act > 1) { hiss(t + B / 4, 0.08, 0.03, 9000); hiss(t + B * 0.75, 0.08, 0.03, 9000); osc("square", r * 8 * [2, 1.498, 1, 1.26][b % 4], t + B * 0.75, 0.02, 0.12); } };
  const bleat = (t) => { const o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), a = c.createGain(), f = c.createBiquadFilter(); o.type = "sawtooth"; o.frequency.setValueAtTime(340, t); o.frequency.linearRampToValueAtTime(285, t + 0.9); l.frequency.value = 13; l.type = "square"; a.gain.value = 0.11; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.2, t + 0.04); g.gain.setValueAtTime(0.2, t + 0.7); g.gain.linearRampToValueAtTime(0, t + 0.9); f.type = "bandpass"; f.frequency.value = 1100; f.Q.value = 0.8; l.connect(a); a.connect(g.gain); o.connect(f); f.connect(g); g.connect(out); for (const x of [o, l]) { x.start(t); x.stop(t + 0.9); } };
  const tick = setInterval(() => { if (c.state !== "running") return; if (next < c.currentTime) next = c.currentTime + 0.05; while (next < c.currentTime + 0.25) { if (act < 3) beat(next, n++); next += B; } }, 60);
  const hide = () => (document.hidden ? c.suspend() : c.resume()); document.addEventListener("visibilitychange", hide);
  return {
    act(a) { const was = act; act = a; const t = c.currentTime; door.frequency.cancelScheduledValues(t); door.frequency.setTargetAtTime([260, 1500, 14000, 14000][a], t, 0.12);
      if (a === 3) { band.gain.setTargetAtTime(0, t, 0.02); osc("sine", 700, t, 0.35, 0.4, out).frequency.exponentialRampToValueAtTime(40, t + 0.38); bleat(t + 1.5); } else if (was === 3) { band.gain.setTargetAtTime(1, t, 0.05); n = 0; } },
    quiet(q) { out.gain.setTargetAtTime(q ? 0 : 0.5, c.currentTime, 0.04); }, get state() { return c.state; }, close() { clearInterval(tick); document.removeEventListener("visibilitychange", hide); c.close(); },
  };
}
