// Cuts the party into one movie, in the browser: a case file of the night. Fast collages, the best seconds of each
// clip, freeze frames marked as evidence, and a wall with everybody on it. The soundtrack is made here, so nothing to license.
import qrcode from "./qrcode.js?v=1798321327"; import { goat } from "./toon.js?v=1798321327"; import { promptOf } from "./words.js?v=1798321327";
const SITE = "hndrxtech.com/lastnight";
const BPM = 122, BEAT = 60 / BPM, WD = 720, HT = 1280;
const RED = "#ff2d3f", YEL = "#ffd23a", BLUE = "#2f62ff", INK = "#0b0b0c", DESK = [RED, BLUE, YEL, "#fff"];
// The director. It has to make a good movie out of a boring night, so it leans on rhythm and jokes, not on the footage.
export function direct(list, awards = 0) {
  const segs = [], n = list.length, all = list.map((_, i) => i); let t = 0, desk = 0; const add = (type, beats, x = {}) => { segs.push({ type, from: t * BEAT, to: (t + beats) * BEAT, ...x }); t += beats; };
  const score = (c) => (c.photo ? 26 : c.wild) + (c.dare != null ? 25 : 0), films = all.filter((i) => !list[i].photo).sort((a, b) => score(list[b]) - score(list[a])), star = films[0], hot = n >= 4 && star != null && list[star].wild >= 30;
  const part = (i, beats) => { const c = list[i], d = c.dur / 1000, b = Math.max(1, Math.min(beats, Math.floor((d - 0.05) / BEAT))), len = b * BEAT; return [b, Math.max(0, Math.min(c.peak / 1000 - len / 2, d - len - 0.05))]; };
  // The best looking moments, spread over the whole night
  const picks = (k, not = -1) => { const a = all.filter((i) => i !== not).sort((x, y) => score(list[y]) - score(list[x])).slice(0, k).sort((x, y) => x - y); return a; };
  if (hot) { const [b, at] = part(star, 3); add("open", b, { i: star, at }); }
  add("title", n >= 4 ? 7 : 4, { is: picks(6) });
  // Only the longest silences get a card
  const gaps = new Set(list.map((c, i) => [i ? c.at - list[i - 1].at : 0, i]).filter(([d]) => d >= 20 * 6e4).sort((a, b) => b[0] - a[0]).slice(0, 2).map(([, i]) => i)); let joke = 0, letter = 0, note = 0, size = 0, heap = 0, pics = [];
  // Photos wait until there are enough for a collage, and the collages take turns
  const flush = () => { const k = pics.length; if (!k) return; const x = { is: pics, desk: desk++ % DESK.length }; pics = [];
    if (k === 1) add("shot", 3, { i: x.is[0], at: 0 }); else if (k === 3 || (k === 2 && desk % 2)) add("split", k + 2, x); else if (k === 4) add("grid", 6, x); else add(heap++ % 2 ? "strip" : "pile", k + 1, x); };
  const calls = new Set(all.filter((i) => list[i].dare >= 100).sort((a, b) => score(list[b]) - score(list[a])).slice(0, 6)); // Truth or Dare: the question gets its own card first
  for (let i = 0; i < n; i++) {
    if (gaps.has(i)) { flush(); add("gap", 4, { mins: Math.round((list[i].at - list[i - 1].at) / 6e4), joke: joke++ }); }
    if (list[i].photo && list[i].dare == null) { pics.push(i); if (pics.length >= [3, 5, 4, 6][size % 4]) { flush(); size++; } continue; }
    if (list[i].dare >= 100 && calls.has(i)) { flush(); add("call", 4, { i, still: true }); }
    if (list[i].photo) { add("shot", 3, { i, at: 0 }); continue; }
    if (i === star && hot && n >= 6) { flush(); const p = picks(n >= 14 ? 14 : 6, star); if (p.length % 2) p.pop(); add("burst", p.length / 2 + 1, { is: p }); }
    const rank = films.indexOf(i), want = n <= 4 ? 12 : rank === 0 ? 9 : rank < films.length / 3 ? 6 : rank < (films.length * 2) / 3 ? 4 : 3, [b, at] = part(i, want), len = b * BEAT;
    add("shot", b, { i, at, note: n > 4 && b >= 3 && rank > 2 && rank % 2 ? note++ : null });
    if (i === star && hot) { const s = 4 * BEAT * 0.5, d = list[i].dur / 1000; if (d > s + 0.2) add("again", 4, { i, at: Math.max(0, Math.min(list[i].peak / 1000 - s / 2, d - s - 0.05)), rate: 0.5 }); }
    if (n >= 4 && rank < 3 && (rank === 0 || list[i].wild >= 28)) add("freeze", 5, { i, at: Math.max(0, Math.min(list[i].peak / 1000, list[i].dur / 1000 - 5 * BEAT - 0.05)), letter: letter++, still: true });
  }
  flush(); if (n >= 4) add("wall", 9, { is: all }); if (n >= 3) add("facts", 6); for (let k = 0; k < Math.min(4, awards); k++) add("award", 5, { k }); add("credits", 12);
  return { segs, end: t * BEAT };
}
// Leaves out photos that are black, blank or nearly the same as the one before. Never touches a dare, never leaves fewer than five.
export function weed(list) {
  const out = []; let spare = list.length - 5;
  for (const c of list) { const p = out.at(-1); let bad = 0;
    if (c.photo && c.look && c.dare == null && spare > 0) { if (c.look.light < 12 || c.look.spread < 6) bad = 1; else if (p?.look && p.photo && c.by === p.by && c.at - p.at < 9e4 && c.look.sig.reduce((a, v, i) => a + Math.abs(v - p.look.sig[i]), 0) / c.look.sig.length < 9) { if (c.look.sharp > p.look.sharp && p.dare == null) { out.pop(); out.push(c); spare--; continue; } bad = 1; } }
    if (bad) spare--; else out.push(c); }
  return out;
}
const study = (img) => { const c = document.createElement("canvas"), n = 32; c.width = c.height = n; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, n, n); const d = g.getImageData(0, 0, n, n).data, sig = []; for (let i = 0; i < d.length; i += 4) sig.push(d[i] * 0.3 + d[i + 1] * 0.6 + d[i + 2] * 0.1); const light = sig.reduce((a, b) => a + b) / sig.length; let sharp = 0; for (let i = 1; i < sig.length; i++) if (i % n) sharp += Math.abs(sig[i] - sig[i - 1]); return { sig, light, spread: Math.sqrt(sig.reduce((a, b) => a + (b - light) ** 2, 0) / sig.length), sharp }; };
// One track per movie, written around the cuts: it builds before the best clip, drops on it, and shuts up for the jokes.
async function track(len, segs) {
  const A = window.OfflineAudioContext || window.webkitOfflineAudioContext, sr = 44100, c = new A(1, Math.ceil(sr * (len + 0.5)), sr);
  const out = c.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 5; out.connect(c.destination);
  const noise = c.createBuffer(1, sr, sr), nd = noise.getChannelData(0); for (let i = 0; i < sr; i++) nd[i] = Math.random() * 2 - 1;
  const env = (t, v, d) => { const g = c.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); g.connect(out); return g; };
  const osc = (type, f, t, v, d) => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(env(t, v, d)); o.start(t); o.stop(t + d); return o; };
  const hiss = (t, v, d, hp, type = "highpass") => { const s = c.createBufferSource(); s.buffer = noise; const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(hp, t); s.connect(f); f.connect(env(t, v, d)); s.start(t, Math.random() * 0.4, d); return f; };
  const kick = (t, v = 0.95) => osc("sine", 160, t, v, 0.3).frequency.exponentialRampToValueAtTime(42, t + 0.12), clap = (t, v = 0.32) => { for (const d of [0, 0.012, 0.026]) hiss(t + d, v * 0.7, 0.03, 1400); hiss(t + 0.03, v, 0.15, 1500); }, click = (t) => { hiss(t, 0.3, 0.025, 5000); hiss(t + 0.055, 0.2, 0.03, 3500); };
  const thud = (t) => { osc("sine", 90, t, 1, 0.45).frequency.exponentialRampToValueAtTime(30, t + 0.3); hiss(t, 0.35, 0.09, 700, "lowpass"); };
  const scratch = (t) => { const f = hiss(t, 0.6, 0.26, 2600, "bandpass"); f.Q.value = 3; f.frequency.exponentialRampToValueAtTime(420, t + 0.12); f.frequency.exponentialRampToValueAtTime(3200, t + 0.2); osc("sawtooth", 420, t, 0.12, 0.2).frequency.exponentialRampToValueAtTime(70, t + 0.18); };
  const bleat = (t) => { const o = c.createOscillator(), l = c.createOscillator(), a = c.createGain(), g = c.createGain(), f = c.createBiquadFilter(); o.type = "sawtooth"; o.frequency.setValueAtTime(340, t); o.frequency.linearRampToValueAtTime(285, t + 0.8); l.type = "square"; l.frequency.value = 13; a.gain.value = 0.12; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.24, t + 0.04); g.gain.setValueAtTime(0.24, t + 0.6); g.gain.linearRampToValueAtTime(0, t + 0.8); f.type = "bandpass"; f.frequency.value = 1100; l.connect(a); a.connect(g.gain); o.connect(f); f.connect(g); g.connect(out); for (const x of [o, l]) { x.start(t); x.stop(t + 0.8); } };
  const riser = (t, d) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; s.loop = true; f.type = "bandpass"; f.Q.value = 1.2; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(7000, t + d); g.gain.setValueAtTime(0.01, t); g.gain.exponentialRampToValueAtTime(0.3, t + d); g.gain.setValueAtTime(0, t + d); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + d + 0.02); };
  const roots = [110, 87.31, 130.81, 98], third = [1.189, 1.26, 1.26, 1.26];
  const chord = (r, k, t, v, d) => { for (const m of [1, third[k], 1.498, 2]) osc("sawtooth", r * 2 * m, t, v, d); };
  const groove = (b, t, full) => { const k = Math.floor(b / 4) % 4, r = roots[k];
    kick(t); hiss(t + BEAT / 2, 0.17, 0.07, 8000); for (const s of [0.25, 0.75]) hiss(t + s * BEAT, 0.06, 0.03, 9500); if (b % 2) clap(t);
    for (const [s, m] of b % 4 === 3 ? [[0.5, 1], [0.75, 1.498]] : [[0.5, 1], [0.75, 1]]) { osc("triangle", (r / 2) * m, t + s * BEAT, 0.55, 0.2); osc("square", (r / 2) * m, t + s * BEAT, 0.07, 0.14); }
    if (b % 4 === 0) chord(r, k, t, 0.055, 0.35); if (b % 4 === 1) chord(r, k, t + BEAT / 2, 0.05, 0.22); if (b % 4 === 3) chord(r, k, t, 0.05, 0.25);
    osc("square", r * 4 * [1, 1.498, 2, 1.498][b % 4], t + BEAT * 0.25, 0.026, 0.16);
    if (full) for (const [s, m] of [[0, [2, 2.52, 3, 2.52]], [0.5, [3, 2, 2.52, 2]]]) osc("square", r * 2 * m[b % 4], t + s * BEAT, 0.04, 0.2); };
  let b = 0;
  for (const x of segs) { const n = Math.round((x.to - x.from) / BEAT);
    if (x.type === "open") riser(x.from, x.to - x.from); if (x.type === "burst") riser(x.from, (n - 0.5) * BEAT);
    for (let j = 0; j < n; j++, b++) { const t = b * BEAT;
      if (x.type === "open") { osc("sine", 55, t, 0.6, 0.4); hiss(t + BEAT / 2, 0.05, 0.03, 7000); }
      else if (x.type === "title") { if (j < 3 && n > 4) { click(t); click(t + BEAT / 2); clap(t, 0.2); clap(t + BEAT / 2, 0.14 + j * 0.05); } else { if (j === 3 || (n < 5 && !j)) thud(t); groove(b, t); } }
      else if (x.type === "burst") { const last = j === n - 1; if (!last) { kick(t); click(t); click(t + BEAT / 2); const r = j < n / 2 ? 2 : 4; for (let s = 0; s < r; s++) hiss(t + (s * BEAT) / r, 0.1 + (0.2 * j) / n, 0.07, 1600); osc("sawtooth", 220 * 2 ** (j / n), t, 0.09, BEAT); } }
      else if (x.type === "freeze") { if (j === 0) scratch(t); if (j === 1) thud(t); if (j === 2) { for (const s of [0, 0.12, 0.24, 0.36]) { const f = hiss(t + s, 0.1, 0.09, 2400, "bandpass"); f.Q.value = 6; } } if (j === 4) { clap(t); clap(t + BEAT / 2); hiss(t + BEAT * 0.75, 0.3, 0.1, 1800); } }
      else if (x.type === "gap") { hiss(t, 0.06, 0.03, 6000); hiss(t + BEAT / 2, 0.035, 0.03, 6000); if (j === 2) bleat(t); }
      else if (x.type === "call") { if (j === 0) { thud(t); clap(t); } if (j === 1) { thud(t); hiss(t, 0.2, 0.3, 4000); } if (j > 1) for (let s = 0; s < 4; s++) hiss(t + (s * BEAT) / 4, 0.08 + 0.03 * (j * 4 + s - 8), 0.06, 1500); }
      else if (x.type === "again") { if (j % 2 === 0) thud(t); osc("sawtooth", roots[0] / 2, t, 0.1, 0.5); }
      else if (x.type === "facts") { if (j % 2 === 0) { thud(t); clap(t); chord(roots[j / 2], j / 2, t, 0.06, 0.4); } else { hiss(t, 0.1, 0.05, 7000); hiss(t + BEAT / 2, 0.1, 0.05, 7000); } }
      else if (x.type === "award") { if (j < 2) for (let s = 0; s < 4; s++) hiss(t + (s * BEAT) / 4, 0.1 + 0.04 * (j * 4 + s), 0.06, 1500); else { if (j === 2) { thud(t); hiss(t, 0.3, 0.7, 5000); } groove(b, t, 1); } }
      else { groove(b, t, x.type === "wall" || x.type === "credits"); if (x.is && j < x.is.length && x.type !== "wall") click(x.type === "grid" ? x.from + (j * BEAT) / 2 : t); if (j === 0 && x.type === "wall") hiss(t, 0.3, 0.9, 5000); }
    } }
  return c.startRendering();
}
const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const paint = (im, w, h) => { const c = sheet(w, h), pw = im.videoWidth || im.naturalWidth || im.width, ph = im.videoHeight || im.naturalHeight || im.height, k = Math.max(w / pw, h / ph); c.getContext("2d").drawImage(im, (w - pw * k) / 2, (h - ph * k) / 2, pw * k, ph * k); return c; };
// Pulls a few frames around the best second of every video, so videos can move inside the collages too. Gives up quietly: a slow phone just gets fewer.
async function peek(films, best) {
  const stop = performance.now() + 9000, todo = [...films], on = (v, e, ms) => new Promise((ok) => { const f = () => { clearTimeout(k); v.removeEventListener(e, f); ok(); }, k = setTimeout(f, ms); v.addEventListener(e, f); });
  await Promise.all([0, 1, 2].map(async () => { const v = document.createElement("video"); v.muted = v.playsInline = true; v.preload = "auto";
    while (todo.length && performance.now() < stop) { const c = todo.shift(), top = best.has(c), d = c.dur / 1000, n = top ? 6 : 3; c.fr = [];
      try { v.src = c.src; const ready = on(v, "loadeddata", 2500); v.play().then(() => v.pause()).catch(() => {}); await ready; if (v.readyState < 2) continue; v.pause();
        for (let k = 0; k < n && performance.now() < stop; k++) { const at = Math.max(0, Math.min(d - 0.06, c.peak / 1000 + (k - n / 2) * 0.11)); if (Math.abs(v.currentTime - at) > 0.01) { const s = on(v, "seeked", 900); v.currentTime = at; await s; } c.fr.push(paint(v, 360, 640)); if (top && k === n >> 1) c.hero = paint(v, WD, HT); } } catch {} }
    v.removeAttribute("src"); v.load(); }));
}
// Phones only let a page play sound that started with a tap. Call this inside the tap, then take your time loading.
export function makeKit() { const ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); return { ac, vids: [0, 1].map(() => { const v = document.createElement("video"); v.playsInline = true; v.preload = "auto"; v.load(); return v; }) }; }
export async function makePlayer(canvas, m, words, onLoad, kit = makeKit()) {
  const g = canvas.getContext("2d", { alpha: false }); canvas.width = WD; canvas.height = HT;
  await Promise.all(["700 60px Instrument", "60px Stamp", "600 30px Instrument", "60px Marker"].map((f) => document.fonts.load(f))).catch(() => {});
  const clips = []; let got = 0;
  await Promise.all([0, 1, 2, 3].map(async (w) => { for (let i = w; i < m.clips.length; i += 4) {
    try { const r = await fetch(m.clips[i].url); if (!r.ok) throw 0; const src = URL.createObjectURL(await r.blob()); let img; if (m.clips[i].photo) { img = new Image(); img.src = src; await img.decode(); } clips[i] = { ...m.clips[i], src, img }; } catch {}
    onLoad?.(++got, m.clips.length); } }));
  const list = weed(clips.filter(Boolean).map((c) => (c.img ? { ...c, look: study(c.img) } : c))), prizes = [...(m.awards || []).slice(0, 3), ...(m.chickens?.length ? [{ chick: m.chickens }] : [])], pl = direct(list, prizes.length), music = await track(pl.end, pl.segs);
  onLoad?.(-1); for (const c of list) if (c.img) c.th = paint(c.img, 540, 960);
  const films = list.filter((c) => !c.photo).sort((a, b) => b.wild - a.wild); await peek(films, new Set([...pl.segs.filter((x) => x.type === "freeze").map((x) => list[x.i]), ...films.slice(0, 5)]));
  const { ac, vids } = kit, bus = ac.createGain(), dest = ac.createMediaStreamDestination(), ears = ac.createGain();
  bus.connect(ears); ears.connect(ac.destination); bus.connect(dest);
  for (const v of vids) { const s = ac.createMediaElementSource(v), vg = ac.createGain(); vg.gain.value = 0; s.connect(vg); vg.connect(bus); v.g = vg; }
  const clock = new Intl.DateTimeFormat(m.lang, { timeZone: m.tz, hour: "numeric", minute: "2-digit" }), stampT = (at) => clock.format(at).toUpperCase().replace(/[^0-9:APM]+/g, " ").replace(/P M|A M/, (x) => x[0] + "M").trim().replace(" ", "   ");
  const day = new Intl.DateTimeFormat(m.lang, { timeZone: m.tz, dateStyle: "long" }).format(list[0]?.at || Date.now());
  const code = qrcode(0, "M"); code.addData("https://" + SITE + "/"); code.make();
  let mark = null; if (m.paid === false) { mark = new Image(); mark.src = new URL(`img/logo-${m.lang === "es" ? "es" : "en"}-s.webp`, import.meta.url).href; }
  let t0 = 0, cur = -2, raf = 0, src, mg, rec, self, chunks, going = false;
  const last = sheet(WD / 2, HT / 2), grain = (() => { const c = sheet(256, 256), x = c.getContext("2d"), d = x.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 26; } x.putImageData(d, 0, 0); return g.createPattern(c, "repeat"); })();
  const rnd = (k) => { const s = Math.sin(k * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); }, cap = (x) => Math.max(0, Math.min(1, x)), ease = (x) => 1 - (1 - cap(x)) ** 3;
  const pop = (x) => { x = cap(x); return Math.max(0.02, 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2); }, slam = (x) => 1 + 1.6 * (1 - ease(x)) ** 2;
  const wrap = (t, w) => { const o = [""]; for (const x of String(t).split(" ")) { const l = o.at(-1); if (l && g.measureText(l + " " + x).width > w) o.push(x); else o[o.length - 1] = l ? l + " " + x : x; } return o; };
  const place = (x, y, r, z, f) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(z, z); f(); g.restore(); };
  // ---- the pieces everything is built from
  const pic = (c, t) => { if (c.th) return c.th; const n = c.fr?.length; if (!n) return null; const k = Math.floor(t * 11) % Math.max(1, 2 * n - 2); return c.fr[k < n ? k : 2 * n - 2 - k]; }; // videos bounce back and forth
  const fill = (im, x, y, w, h, z = 1, dx = 0, dy = 0) => { if (!im) { g.fillStyle = "#222"; g.fillRect(x, y, w, h); return; } const pw = im.videoWidth || im.naturalWidth || im.width, ph = im.videoHeight || im.naturalHeight || im.height, k = Math.max(w / pw, h / ph) * z, sw = w / k, sh = h / k; g.drawImage(im, Math.max(0, Math.min(pw - sw, (pw - sw) / 2 - dx / k)), Math.max(0, Math.min(ph - sh, (ph - sh) * 0.3 - dy / k)), sw, sh, x, y, w, h); };
  const print = (im, w, h, z = 1, b = 14) => { g.fillStyle = "#0006"; g.fillRect(-w / 2 - b + 10, -h / 2 - b + 16, w + 2 * b, h + 2 * b); g.fillStyle = "#fff"; g.fillRect(-w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b); fill(im, -w / 2, -h / 2, w, h, z); };
  const lines = (text, max, size, font = "Instrument", heavy = 700) => { let z = size, L; do { g.font = `${heavy} ${z}px ${font}`; L = wrap(text, max); z -= 4; } while (z > 30 && (L.length > 3 || L.some((l) => g.measureText(l).width > max))); return [L, z + 4]; };
  // Fat sticker headline, one strip per line
  const slab = (text, x, y, size, r = 0, bg = "#fff", fg = INK, z = 1, max = WD - 150) => place(x, y, r, z, () => { const [L, s] = lines(text, max, size), h = s * 1.16; g.textAlign = "center"; L.forEach((l, i) => { const w = g.measureText(l).width + s * 0.56, yy = (i - (L.length - 1) / 2) * h; g.fillStyle = bg; g.fillRect(-w / 2, yy - h / 2, w, h + 1); g.fillStyle = fg; g.fillText(l, 0, yy + s * 0.345); }); g.textAlign = "left"; });
  // Marker pen, with a dark edge so it reads on any photo
  const pen = (text, x, y, size, r = 0, color = "#fff", z = 1, max = WD - 130) => place(x, y, r, z, () => { const [L, s] = lines(text, max, size, "Marker", 400); g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = s * 0.2; g.strokeStyle = "#000c"; L.forEach((l, i) => { const yy = (i - (L.length - 1) / 2) * s * 0.95 + s * 0.3; if (color !== INK) g.strokeText(l, 0, yy); g.fillStyle = color; g.fillText(l, 0, yy); }); g.textAlign = "left"; });
  const DOODLE = { ring: Array.from({ length: 44 }, (_, i) => { const a = -2 + i * 0.31, r = 1 + i * 0.0022; return [Math.cos(a) * r, Math.sin(a) * r * 0.86]; }), line: [[-1, 0], [-0.4, -0.05], [0.3, 0.02], [1, -0.06], [0.2, 0.1], [-0.7, 0.13], [0, 0.2], [0.8, 0.16]], star: [0, 2, 4, 1, 3, 0].map((k) => [Math.sin((k * Math.PI * 2) / 5), -Math.cos((k * Math.PI * 2) / 5)]), arrow: [[-1, 0.8], [-0.7, 0.1], [-0.2, -0.2], [0.35, -0.2], [0.9, 0.05], [0.42, -0.42], [0.9, 0.05], [0.45, 0.42]], crown: [[-1, 0.6], [-1.05, -0.4], [-0.5, 0.1], [0, -0.7], [0.5, 0.1], [1.05, -0.4], [1, 0.6], [-1, 0.62]] };
  const doodle = (kind, x, y, w, h, color, t, p = 1, r = 0, thick = 9) => { const P = DOODLE[kind], n = Math.max(2, Math.ceil(P.length * cap(p))), f = Math.floor(t * 7); if (p <= 0) return; place(x, y, r, 1, () => { g.lineCap = g.lineJoin = "round"; for (const [c, lw] of [["#000a", thick * 1.9], [color, thick]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let i = 0; i < n; i++) { const jx = (rnd(i * 3 + f * 7) - 0.5) * 5, jy = (rnd(i * 5 + f * 11) - 0.5) * 5; g[i ? "lineTo" : "moveTo"](P[i][0] * w + jx, P[i][1] * h + jy); } g.stroke(); } }); };
  // Table the prints land on: flat color with the party's name running across it
  const desk = (k, t) => { const c = DESK[k % DESK.length], dark = c === "#fff" ? "#0000000d" : c === YEL ? "#0000001a" : "#00000026", s = 190, word = (m.title + "   ").toUpperCase(); g.fillStyle = c; g.fillRect(0, 0, WD, HT); g.save(); g.translate(WD / 2, HT / 2); g.rotate(-0.12); g.font = `700 ${s}px Instrument`; g.fillStyle = dark; const w = Math.max(80, g.measureText(word).width); for (let r = -4; r <= 4; r++) { let x = -WD - (((t * 90 * (r % 2 ? 1 : -1) + r * 137) % w) + w) % w; for (; x < WD; x += w) g.fillText(word, x, r * s * 0.95 + 60); } g.restore(); };
  const flash = (p, a = 0.8, color = "255,255,255") => { if (p < 0.11) { g.fillStyle = `rgba(${color},${a * (1 - p / 0.11)})`; g.fillRect(0, 0, WD, HT); } };
  function info(c) { const gr = g.createLinearGradient(0, 0, 0, 340); gr.addColorStop(0, "#000b"); gr.addColorStop(1, "#0000"); g.fillStyle = gr; g.fillRect(0, 0, WD, 340);
    // Top center, clear of the buttons: the time burned in like an old film camera did it, then who filmed it
    g.textAlign = "center"; g.font = "58px Stamp"; g.shadowColor = "#ff5a00"; g.shadowBlur = 18; g.fillStyle = "#ffb03a"; g.fillText(stampT(c.at), WD / 2, 118);
    g.shadowColor = "#000a"; g.shadowBlur = 10; g.font = "700 44px Instrument"; g.fillStyle = "#fff"; g.fillText(c.by, WD / 2, 184); g.shadowBlur = 0; g.textAlign = "left";
    const game = c.dare >= 100, dare = game ? words.forWho(c.dare, c.to || c.by) : c.dare != null && words.dares[c.dare]; if (dare) slab(dare, WD / 2, 262, 38, -0.025, YEL, INK); }
  const hour = (c, y = 118) => { g.textAlign = "center"; g.font = "58px Stamp"; const s = stampT(c.at), w = g.measureText(s).width + 50; g.fillStyle = INK; g.fillRect((WD - w) / 2, y - 64, w, 86); g.fillStyle = "#ffb03a"; g.fillText(s, WD / 2, y); g.textAlign = "left"; };
  // Every stretch of video gets one of two players; the next one is always warmed up.
  const reels = pl.segs.filter((x) => x.i != null && !x.still && !list[x.i].photo); reels.forEach((x, k) => (x.v = k % 2));
  function load(x) { if (!x) return; const v = vids[x.v]; if (v.x === x) return; v.x = x; v.src = list[x.i].src; v.load(); if (x.at > 0.05) v.addEventListener("loadedmetadata", () => { if (v.x === x) v.currentTime = x.at; }, { once: true }); }
  const names = m.cast.slice(0, 14), count = m.total || list.length;
  const scene = {
    open(x, c, p, q, t, v) { fill(v || pic(c, t), 0, 0, WD, HT, 1.1 + 0.16 * q); slab(words.openT, WD / 2, HT * 0.74, 82, -0.045, "#fff", INK, slam(p / 0.14)); flash(p); },
    title(x, c, p, q, t) { const k = x.is.length, long = x.to - x.from > 5 * BEAT, at = long ? 3 * BEAT : 0, cols = k > 1 ? 2 : 1, rows = Math.ceil(k / cols) || 1, w = WD / cols, h = HT / rows; g.fillStyle = INK; g.fillRect(0, 0, WD, HT);
      for (let s = 0; s < rows * cols; s++) { const a = p - (long ? (s * BEAT) / 2 : 0), X = (s % cols) * w, Y = Math.floor(s / cols) * h; if (a < 0) continue; fill(pic(list[x.is[s % k]], t), X, Y, w, h, 1 + 0.35 * (1 - ease(a / 0.3)) + 0.03 * q); if (a < 0.08) { g.fillStyle = DESK[s % 4]; g.fillRect(X, Y, w, h); } }
      if (p >= at) { const a = p - at; g.fillStyle = "#0007"; g.fillRect(0, 0, WD, HT); slab(m.title, WD / 2, HT * 0.49, 150, -0.06, RED, "#fff", slam(a / 0.16)); if (a > BEAT) pen(words.titleT, WD / 2, HT * 0.29, 84, -0.04, YEL, pop((a - BEAT) / 0.2)); if (a > BEAT * 2) { g.textAlign = "center"; slab(day, WD / 2, HT * 0.7, 40, 0.02, INK, "#ffb03a", pop((a - BEAT * 2) / 0.2)); } flash(a); } },
    shot(x, c, p, q, t, v) { fill(c.photo ? c.img : v || c.hero || pic(c, t), 0, 0, WD, HT, (1 + (c.photo ? 0.14 : 0.05) * q) * (1 + 0.025 * Math.exp(-7 * ((t / BEAT) % 1)))); info(c);
      if (x.i === 0 && list.length > 3) slab(words.first, WD / 2, HT * 0.8, 60, -0.03, "#fff", INK, pop((p - 0.1) / 0.2)); else if (x.note != null && p > BEAT) { const s = words.notes[x.note % words.notes.length]; pen(s, WD / 2, HT * 0.79, 92, -0.05, [YEL, "#fff"][x.note % 2], pop((p - BEAT) / 0.2)); doodle("line", WD / 2, HT * 0.865, 210, 90, RED, t, (p - BEAT * 1.4) / 0.35); } },
    again(x, c, p, q, t, v) { fill(v || pic(c, t), 0, 0, WD, HT, 1.3 + 0.2 * q, 9 * Math.sin(t * 31), 7 * Math.cos(t * 27)); slab(words.againT, WD / 2, HT * 0.79, 130, -0.05, RED, "#fff", slam(p / 0.16)); flash(p); },
    freeze(x, c, p, q, t) { const a = ease((p - 0.08) / 0.3), z = 1 - 0.27 * a; desk(x.letter, t); place(WD / 2, HT / 2 + 30 * a, -0.055 * a, z * (1 + 0.02 * q), () => print(c.hero || x.snap || pic(c, 0), WD, HT, 1, 22 * a));
      if (p > BEAT) slab(words.exhibit(x.letter), WD * 0.5, 190, 112, -0.05, INK, YEL, slam((p - BEAT) / 0.14)); doodle("ring", WD * 0.5, HT * 0.5, 190, 210, x.letter % 4 === 0 ? YEL : RED, t, (p - BEAT * 2) / 0.4, 0, 14);
      if (p > BEAT * 2.8) { doodle("arrow", WD * 0.24, HT * 0.725, 95, 90, x.letter % 4 === 0 ? YEL : RED, t, (p - BEAT * 2.8) / 0.25, -0.9, 13); pen(words.why[x.letter % words.why.length], WD / 2, HT * 0.845, 86, 0.03, "#fff", pop((p - BEAT * 2.8) / 0.2)); } flash(p, 1); },
    burst(x, c, p, q, t) { const h = BEAT / 2, k = Math.min(x.is.length - 1, Math.floor(p / h)), a = p - k * h; if (p > x.to - x.from - BEAT) { g.fillStyle = "#000"; g.fillRect(0, 0, WD, HT); if (p > x.to - x.from - BEAT * 0.75) slab(words.wait, WD / 2, HT / 2, 130, 0, "#000", "#fff"); return; } const im = pic(list[x.is[k]], t); if (k % 4 === 3) { desk(k, t); place(WD / 2, HT / 2, (rnd(k) - 0.5) * 0.3, 1.06 - 0.06 * ease(a / 0.1), () => print(im, 560, 800)); } else fill(im, 0, 0, WD, HT, 1.25 - 0.2 * ease(a / h)); flash(a, 0.5); },
    split(x, c, p, q, t) { const G = 12, a1 = 760, w2 = (WD - G) / 2, box = x.is.length === 3 ? [[0, 0, WD, a1], [0, a1 + G, w2, HT - a1 - G], [w2 + G, a1 + G, w2, HT - a1 - G]] : [[0, 0, WD, (HT - G) / 2], [0, (HT + G) / 2, WD, (HT - G) / 2]]; g.fillStyle = "#fff"; g.fillRect(0, 0, WD, HT);
      box.forEach(([X, Y, w, h], s) => { const a = p - s * BEAT, i = x.is[s]; g.save(); g.beginPath(); g.rect(X, Y, w, h); g.clip(); g.fillStyle = DESK[(x.desk + s) % 3]; g.fillRect(X, Y, w, h); if (a > 0) { const d = 1 - ease(a / 0.22); g.translate(s === 0 ? -w * d : box.length === 3 ? 0 : w * d, s && box.length === 3 ? h * d : 0); fill(pic(list[i], t), X, Y, w, h, 1.04 + 0.08 * q + 0.03 * Math.exp(-7 * ((t / BEAT) % 1))); } g.restore(); }); hour(c, box.length === 3 ? a1 + 27 : HT / 2 + 21); },
    grid(x, c, p, q, t) { const w = WD / 2, h = HT / 2, now = Math.floor(p / BEAT) - 2; g.fillStyle = INK; g.fillRect(0, 0, WD, HT); const cell = (s, big) => { const a = p - (s * BEAT) / 2; if (a < 0) return; const X = (s % 2) * w, Y = (s >> 1) * h; g.save(); if (big) { const b = p - (now + 2) * BEAT, z = 1 + 0.42 * Math.sin(Math.PI * cap(b / BEAT)) ** 0.6; g.translate(X + w / 2, Y + h / 2); g.rotate((s % 2 ? 0.05 : -0.05) * (z - 1) * 2.4); g.scale(z, z); print(pic(list[x.is[s]], t), w - 4, h - 4, 1, 10); } else { fill(pic(list[x.is[s]], t), X, Y, w, h, 1.3 - 0.28 * ease(a / 0.25)); if (now >= 0) { g.fillStyle = "#0006"; g.fillRect(X, Y, w, h); } if (a < 0.08) { g.fillStyle = DESK[(s + x.desk) % 4]; g.fillRect(X, Y, w, h); } } g.restore(); }; for (let s = 0; s < 4; s++) if (s !== now) cell(s); if (now >= 0 && now < 4) cell(now, 1); hour(list[x.is[Math.max(0, Math.min(3, now))]]); },
    pile(x, c, p, q, t) { desk(x.desk, t); const k = Math.min(x.is.length - 1, Math.floor(p / BEAT)); for (let s = 0; s <= k; s++) { const a = p - s * BEAT, i = x.is[s]; place(WD / 2 + (rnd(i) - 0.5) * 120, HT * 0.54 + (rnd(i + 9) - 0.5) * 170, (rnd(i + 3) - 0.5) * 0.44, 1 + 0.7 * (1 - ease(a / 0.16)) ** 2, () => print(pic(list[i], t), 500, 640, 1, 20)); } hour(list[x.is[k]]); },
    strip(x, c, p, q, t) { desk(x.desk, t); const n = x.is.length, b = p / BEAT, s = Math.min(n - 1, Math.floor(b)), at = Math.min(n - 1, s + (s < n - 1 ? ease((b - s - 0.55) / 0.45) : 0)), H = 760; place(WD / 2, HT / 2, 0.07, 1.04, () => { g.fillStyle = "#000"; g.fillRect(-310, -HT, 620, HT * 2); g.fillStyle = "#fff"; const o = ((at * H) % 60 + 60) % 60; for (let y = -HT - o; y < HT; y += 60) { g.fillRect(-296, y, 26, 34); g.fillRect(270, y, 26, 34); } for (let k = 0; k < n; k++) { const y = (k - at) * H; if (Math.abs(y) < HT) fill(pic(list[x.is[k]], t), -252, y - H / 2 + 12, 504, H - 24, 1.05); } }); hour(list[x.is[Math.round(at)]]); },
    gap(x, c, p, q, t) { g.fillStyle = "#000"; g.fillRect(0, 0, WD, HT); slab(words.later(x.mins), WD / 2, 380, 100, -0.04, YEL, INK, slam(p / 0.14)); if (p > BEAT) pen(words.jokes[x.joke % words.jokes.length], WD / 2, 590, 72, 0.02, "#fff", pop((p - BEAT) / 0.2)); goat(g, { x: 330, y: 1190, k: 1.6, face: 1, chew: 1, shades: x.joke % 2 === 1, walk: 0 }, t); },
    wall(x, c, p, q, t) { const n = x.is.length, cols = n < 9 ? 3 : n < 20 ? 4 : 5, w = 232, h = 300, rows = Math.ceil((HT / WD) * cols * (w / h)) + 3, R = 0.5 * (1 - Math.cos(Math.PI * cap(p / (BEAT * 5)))), full = WD / ((cols - 0.4) * w), z = 2.9 * (full / 2.9) ** R; g.fillStyle = "#fff"; g.fillRect(0, 0, WD, HT);
      place(WD / 2, HT / 2, -0.14 * R - 0.02, z, () => { for (let r = 0; r < rows; r++) for (let s = -1; s <= cols; s++) { const X = (s - (cols - 1) / 2) * w, Y = (r - (rows - 1) / 2) * h + (s % 2 ? h / 2 : 0); if (Math.hypot(X, Y) * z > 1100) continue; const id = (((r * (cols + 2) + s + 1) * 7) % n + n) % n; fill(pic(list[x.is[id]], t + id), X - w / 2 + 5, Y - h / 2 + 5, w - 10, h - 10); } });
      const a = p - BEAT * 4; if (a > 0) { g.fillStyle = `rgba(0,0,0,${0.42 * cap(a / 0.3)})`; g.fillRect(0, 0, WD, HT); slab(m.title, WD / 2, HT * 0.47, 140, -0.06, RED, "#fff", slam(a / 0.16)); if (a > BEAT) pen(words.wallT, WD / 2, HT * 0.66, 100, -0.03, "#fff", pop((a - BEAT) / 0.2)); if (a > BEAT * 1.6) { doodle("star", 120, 330, 62, 62, YEL, t, (a - BEAT * 1.6) / 0.3); doodle("star", 610, 960, 74, 74, YEL, t, (a - BEAT * 2) / 0.3, 0.3); } flash(a, 0.6); } },
    facts(x, c, p, q, t) { const k = Math.min(2, Math.floor(p / (2 * BEAT))), a = p - k * 2 * BEAT, [num, word] = [[names.length && m.cast.length, words.suspects(m.cast.length)], [count, words.proof(count)], [0, words.regrets]][k], fg = k === 2 ? INK : "#fff"; g.fillStyle = [RED, BLUE, YEL][k]; g.fillRect(0, 0, WD, HT); place(WD / 2, HT * 0.45, 0, slam(a / 0.16), () => { g.font = "700 480px Instrument"; g.textAlign = "center"; g.fillStyle = fg; g.fillText(String(num), 0, 170); g.textAlign = "left"; }); slab(word, WD / 2, HT * 0.68, 92, -0.03, fg, k === 2 ? YEL : INK, pop((a - 0.12) / 0.2)); },
    call(x, c, p, q, t) { const k = Math.floor(c.dare / 100) - 1, a = p - BEAT; desk(k, t); slab(words.kinds[k], WD / 2, 300, k < 2 ? 190 : 130, -0.06, k === 3 ? INK : "#fff", k === 3 ? "#fff" : k === 2 ? INK : k === 1 ? BLUE : RED, slam(p / 0.16)); slab(c.to || c.by, WD / 2, 520, 110, 0.03, INK, YEL, pop((p - 0.15) / 0.2)); if (a > 0) slab((k === 4 ? words.neverT + " " : "") + promptOf(words, c.dare), WD / 2, 860, 74, -0.02, "#fff", INK, pop(a / 0.2)); flash(p); },
    award(x, c, p, q, t) { const a = prizes[x.k], b = p - BEAT * 2; if (a.chick) { desk(2, t); slab(words.chickT, WD / 2, 260, 110, -0.04, INK, "#fff", slam(p / 0.16)); if (p > BEAT) a.chick.forEach((k, j) => slab(k.name + words.times(k.n), WD / 2, 500 + j * 150, 110, j % 2 ? -0.03 : 0.03, RED, "#fff", slam((p - BEAT - j * 0.12) / 0.16))); goat(g, { x: 330, y: 1190, k: 1.5, face: 1, chew: 1, shades: true, walk: 0 }, t); return; } desk(x.k + 1, t); slab(words.askTop.replace(/^[^:]*: ?/, ""), WD / 2, 260, 46, -0.02, INK, "#fff"); slab(words.asks[a.q] + words.askEnd, WD / 2, 400, 84, -0.02, "#fff", INK); if (b > 0) { a.names.forEach((k, j) => slab(k, WD / 2, 780 + j * 170, 150, 0.04, RED, "#fff", slam(b / 0.16))); doodle("crown", WD / 2, 610, 105, 80, YEL, t, b / 0.35, -0.06, 15); for (let s = 0; s < 46; s++) { const y = -60 + ((rnd(s) * 900 + b * (500 + rnd(s + 5) * 500)) % (HT + 100)); g.fillStyle = [RED, YEL, BLUE, "#fff"][s % 4]; place(rnd(s + 50) * WD, y, b * 6 + s, 1, () => g.fillRect(-9, -14, 18, 28)); } flash(b); } },
    credits(x, c, p, q, t) { g.fillStyle = "#000"; g.fillRect(0, 0, WD, HT); slab(words.credits, WD / 2, 200, 66, -0.03, YEL, INK, slam(p / 0.14));
      const z = Math.min(76, 560 / names.length / 1.15); names.forEach((k, j) => { if (p > 0.3 + j * 0.13) { let s = z; g.font = `700 ${s}px Instrument`; while (g.measureText(k).width > WD - 110 && s > 20) g.font = `700 ${(s -= 3)}px Instrument`; g.textAlign = "center"; g.fillStyle = "#fff"; g.fillText(k, WD / 2, 340 + j * z * 1.15); g.textAlign = "left"; } });
      const Q = 270, qx = 55, qy = HT - 90 - Q, cells = code.getModuleCount(), dot = (Q - 36) / cells; g.fillStyle = "#fff"; g.beginPath(); g.roundRect ? g.roundRect(qx, qy, Q, Q, 22) : g.rect(qx, qy, Q, Q); g.fill(); g.fillStyle = "#000"; for (let a = 0; a < cells; a++) for (let b = 0; b < cells; b++) if (code.isDark(a, b)) g.fillRect(qx + 18 + b * dot, qy + 18 + a * dot, dot + 0.6, dot + 0.6);
      g.fillStyle = "#fff"; g.font = "700 46px Instrument"; wrap(words.own, WD - qx - Q - 90).forEach((l, j) => g.fillText(l, qx + Q + 36, qy + 48 + j * 52)); g.fillStyle = "#a5a5aa"; g.font = "600 25px Instrument"; g.fillText(SITE, qx + Q + 36, qy + Q - 10); },
  };
  const WHIP = new Set(["shot", "split", "grid", "pile", "strip"]);
  function draw() {
    const t = Math.max(0, ac.currentTime - t0);
    if (t >= pl.end) return stop(true);
    const n = pl.segs.findIndex((x) => t >= x.from && t < x.to), x = pl.segs[n], c = x.i != null ? list[x.i] : x.is ? list[x.is[0]] : null;
    if (n !== cur) {
      if (cur >= 0) last.getContext("2d").drawImage(canvas, 0, 0, last.width, last.height); if (x.type === "freeze" && !c.hero) { const v = vids.find((y) => y.x?.i === x.i && y.readyState >= 2); if (v) x.snap = paint(v, WD, HT); }
      cur = n; vids.forEach((v) => { if (v.x !== x) { v.pause(); v.g.gain.value = 0; } });
      if (x.v != null) { load(x); const v = vids[x.v]; if (v.readyState && Math.abs(v.currentTime - x.at) > 0.08) v.currentTime = x.at; v.preservesPitch = false; v.playbackRate = x.rate || 1; v.g.gain.value = x.rate ? 1 : x.type === "open" ? 0.8 : 1; v.play().catch(() => {}); }
      // The music steps back when somebody is talking
      mg?.gain.setTargetAtTime(x.type === "shot" && x.v != null ? 0.36 : 0.75, ac.currentTime, 0.05);
      load(reels.find((r) => r.from > x.from && r.v !== x.v) || null); self.onClip?.(c && !["title", "wall", "burst"].includes(x.type) ? { ...c, id: x.is ? x.is.map((i) => list[i].id).join(", ") : c.id, who: (x.is ? x.is.map((i) => list[i]) : [c]).filter((y, i, a) => y.g && a.findIndex((z) => z.g === y.g) === i).map((y) => ({ g: y.g, by: y.by })) } : null);
    }
    const p = t - x.from, q = p / (x.to - x.from), v = x.v != null ? vids[x.v] : null, live = v && v.readyState >= 2 && !v.seeking ? v : null;
    if (v && !live && p < 0.4 && cur > 0) g.drawImage(last, 0, 0, WD, HT); // still warming up: hold the last picture instead of blinking
    // Cuts take turns: flash, whip sideways, punch in, whip up
    const kind = WHIP.has(x.type) && n > 1 ? n % 4 : -1, e = ease(p / 0.2); g.save();
    if ((kind === 1 || kind === 3) && p < 0.2) { const X = kind === 1 ? WD * (1 - e) : 0, Y = kind === 3 ? HT * (1 - e) : 0; g.drawImage(last, X - (kind === 1 ? WD : 0), Y - (kind === 3 ? HT : 0), WD, HT); g.translate(X, Y); g.beginPath(); g.rect(0, 0, WD, HT); g.clip(); } else if (kind === 2 && p < 0.2) { g.translate(WD / 2, HT / 2); g.scale(1.35 - 0.35 * e, 1.35 - 0.35 * e); g.translate(-WD / 2, -HT / 2); }
    scene[x.type](x, c, p, q, t, live); g.restore(); if (kind === 0) flash(p, 0.7);
    if (c && x.type !== "freeze") { g.save(); g.globalCompositeOperation = "overlay"; g.translate(-Math.random() * 200, -Math.random() * 200); g.fillStyle = grain; g.fillRect(0, 0, WD + 200, HT + 200); g.restore(); }
    if (mark?.naturalWidth) { const mw = 150, mh = (mw * mark.naturalHeight) / mark.naturalWidth; g.globalAlpha = 0.8; g.drawImage(mark, WD - mw - 24, 44, mw, mh); g.globalAlpha = 1; } // the free version carries the name
    self.onTick?.(t / pl.end); raf = requestAnimationFrame(draw);
  }
  function stop(done) { going = false; cancelAnimationFrame(raf); vids.forEach((v) => v.pause()); try { src?.stop(); } catch {} src = null; cur = -2; if (rec?.state === "recording" || rec?.state === "paused") { if (!done) chunks = null; rec.stop(); } if (done) self.onEnd?.(); }
  self = {
    file: null, count: list.length, length: pl.end, plan: pl,
    async play({ quiet = false } = {}) {
      stop(false); ears.gain.value = quiet ? 0 : 1; // the tap lets both players make sound later on
      vids.forEach((v, k) => { const r = reels.find((x) => x.v === k); if (!r) return; v.x = null; load(r); v.play().then(() => { if (pl.segs[cur] !== r) { v.pause(); v.currentTime = r.at; } }).catch(() => {}); });
      await ac.resume();
      if (m.save !== false && !self.file && canvas.captureStream && window.MediaRecorder) try { // no copy is made of a movie nobody has paid to save
        const type = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp8,opus", "video/webm"].find((x) => MediaRecorder.isTypeSupported(x));
        const st = canvas.captureStream(30); dest.stream.getAudioTracks().forEach((a) => st.addTrack(a));
        const mine = (chunks = []); rec = new MediaRecorder(st, { mimeType: type, videoBitsPerSecond: 7e6 });
        rec.ondataavailable = (e) => e.data.size && mine.push(e.data);
        rec.onstop = () => { if (chunks === mine) { const mt = type.split(";")[0]; self.file = new File(mine, `${words.brand}.${mt.endsWith("mp4") ? "mp4" : "webm"}`.replace(/ /g, "-"), { type: mt }); self.onFile?.(); } };
        rec.start(1000);
      } catch { rec = null; }
      src = ac.createBufferSource(); src.buffer = music; mg = ac.createGain(); mg.gain.value = 0.75; src.connect(mg); mg.connect(bus);
      t0 = ac.currentTime + 0.06; src.start(t0); going = true; draw();
    },
    get going() { return going; },
    async pause() { cancelAnimationFrame(raf); vids.forEach((v) => v.pause()); if (rec?.state === "recording") rec.pause(); await ac.suspend(); },
    async resume() { await ac.resume(); if (rec?.state === "paused") rec.resume(); const x = pl.segs[cur]; if (x?.v != null) vids[x.v].play().catch(() => {}); cancelAnimationFrame(raf); draw(); },
    close() { stop(false); ac.close(); list.forEach((c) => URL.revokeObjectURL(c.src)); },
  };
  g.fillStyle = "#000"; g.fillRect(0, 0, WD, HT); const pv = list.length && pic([...list].sort((a, b) => b.wild - a.wild).find((c) => pic(c, 0)) || list[0], 0); if (pv) { fill(pv, 0, 0, WD, HT); g.fillStyle = "#0009"; g.fillRect(0, 0, WD, HT); } slab(m.title, WD / 2, HT * 0.3, 120, -0.05, RED, "#fff");
  return self;
}
