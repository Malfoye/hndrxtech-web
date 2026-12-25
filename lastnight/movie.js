// Cuts the clips to a beat, in the browser. The soundtrack is generated here, so there is no music to license.
import qrcode from "./qrcode.js?v=1798172034"; import { Pen, goat } from "./party.js?v=1798172034";
const SITE = "hndrxtech.com/lastnight";
const BPM = 122, BEAT = 60 / BPM, WD = 720, HT = 1280;
// The director. It has to make a good movie out of a boring night, so it leans on rhythm and jokes, not on the footage.
export function direct(list, awards = 0) {
  const segs = [], n = list.length; let t = 0; const add = (type, beats, x = {}) => { segs.push({ type, from: t * BEAT, to: (t + beats) * BEAT, ...x }); t += beats; };
  const films = list.map((c, i) => i).filter((i) => !list[i].photo).sort((a, b) => list[b].wild - list[a].wild), star = films[0], hot = n >= 4 && star != null && list[star].wild >= 30;
  const part = (i, beats) => { const c = list[i], d = c.dur / 1000, b = Math.max(1, Math.min(beats, Math.floor((d - 0.05) / BEAT))), len = b * BEAT; return [b, Math.max(0, Math.min(c.peak / 1000 - len / 2, d - len - 0.05))]; };
  if (hot) { const [b, at] = part(star, 3); add("open", b, { i: star, at }); }
  add("title", 4);
  // Only the longest silences get a card
  const gaps = new Set(list.map((c, i) => [i ? c.at - list[i - 1].at : 0, i]).filter(([d]) => d >= 20 * 6e4).sort((a, b) => b[0] - a[0]).slice(0, 3).map(([, i]) => i)); let joke = 0;
  for (let i = 0; i < n; i++) {
    if (gaps.has(i)) add("gap", 4, { mins: Math.round((list[i].at - list[i - 1].at) / 6e4), joke: joke++ });
    if (list[i].photo) { let e = i; while (e + 1 < n && list[e + 1].photo && !gaps.has(e + 1) && e - i < 7) e++;
      if (e - i >= 2) { for (let k = i; k <= e; k++) add("pile", k === e ? 3 : k - i < 2 ? 2 : 1, { i: k, first: i }); i = e; } else add("shot", 3, { i, at: 0 }); continue; }
    const rank = films.indexOf(i), want = n <= 4 ? 12 : rank === 0 ? 10 : rank < films.length / 3 ? 7 : rank < (films.length * 2) / 3 ? 5 : 3, [b, at] = part(i, want); add("shot", b, { i, at });
    if (i === star && hot) { const len = 4 * BEAT * 0.5, d = list[i].dur / 1000; if (d > len + 0.2) add("again", 4, { i, at: Math.max(0, Math.min(list[i].peak / 1000 - len / 2, d - len - 0.05)), rate: 0.5 }); }
  }
  if (n >= 3) add("facts", 6); for (let k = 0; k < awards; k++) add("award", 5, { k }); add("credits", 13);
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
async function track(len, segs) {
  const A = window.OfflineAudioContext || window.webkitOfflineAudioContext, sr = 44100, c = new A(1, Math.ceil(sr * (len + 0.5)), sr);
  const out = c.createGain(); out.gain.value = 0.8; out.connect(c.destination);
  const noise = c.createBuffer(1, sr, sr), nd = noise.getChannelData(0); for (let i = 0; i < sr; i++) nd[i] = Math.random() * 2 - 1;
  const env = (t, v, d) => { const g = c.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); g.connect(out); return g; };
  const osc = (type, f, t, v, d) => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(env(t, v, d)); o.start(t); o.stop(t + d); return o; };
  const hiss = (t, v, d, hp) => { const s = c.createBufferSource(); s.buffer = noise; const f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = hp; s.connect(f); f.connect(env(t, v, d)); s.start(t, Math.random() * 0.5, d); };
  const roots = [110, 87.31, 130.81, 98], third = [1.189, 1.26, 1.26, 1.26];
  const beats = Math.floor(len / BEAT);
  for (let b = 0; b < beats; b++) {
    const t = b * BEAT, k = Math.floor(b / 4) % 4, r = roots[k], now = segs.find((x) => t + 0.01 >= x.from && t + 0.01 < x.to)?.type, on = !["title", "gap", "again"].includes(now), slow = now === "again";
    if (slow) { if (b % 2 === 0) osc("sine", 120, t, 0.9, 0.5).frequency.exponentialRampToValueAtTime(34, t + 0.3); osc("sawtooth", r / 2, t, 0.09, 0.5); continue; }
    if (now === "gap") { hiss(t, 0.05, 0.03, 6000); hiss(t + BEAT / 2, 0.03, 0.03, 6000); continue; }
    if (on) { osc("sine", 150, t, 0.9, 0.28).frequency.exponentialRampToValueAtTime(42, t + 0.12); hiss(t + BEAT / 2, 0.16, 0.05, 8000); if (b % 2) hiss(t, 0.3, 0.14, 1800); }
    for (const s of [0.5, 0.75]) osc("triangle", r / 2, t + s * BEAT, 0.5, 0.2);
    if (b % 4 === 0 || b % 4 === 1.5) for (const m of [1, third[k], 1.498]) osc("sawtooth", r * 2 * m, t, 0.07, 0.5);
    if (b % 4 === 2) for (const m of [1, third[k], 1.498]) osc("sawtooth", r * 2 * m, t + BEAT / 2, 0.06, 0.3);
    osc("square", r * 4 * [1, 1.498, 2, 1.498][b % 4], t + BEAT * 0.25, 0.028, 0.16);
  }
  return c.startRendering();
}
export async function makePlayer(canvas, m, words, onLoad) {
  const g = canvas.getContext("2d"); canvas.width = WD; canvas.height = HT;
  await Promise.all([document.fonts.load("700 60px Instrument"), document.fonts.load("60px Stamp"), document.fonts.load("600 30px Instrument")]).catch(() => {});
  const clips = []; let got = 0;
  await Promise.all([0, 1, 2, 3].map(async (w) => { for (let i = w; i < m.clips.length; i += 4) {
    try { const r = await fetch(m.clips[i].url); if (!r.ok) throw 0; const src = URL.createObjectURL(await r.blob()); let img; if (m.clips[i].photo) { img = new Image(); img.src = src; await img.decode(); } clips[i] = { ...m.clips[i], src, img }; } catch {}
    onLoad?.(++got, m.clips.length); } }));
  const list = weed(clips.filter(Boolean).map((c) => (c.img ? { ...c, look: study(c.img) } : c))), prizes = m.awards || [], pl = direct(list, prizes.length), music = await track(pl.end, pl.segs);
  const ac = new (window.AudioContext || window.webkitAudioContext)(), bus = ac.createGain(), dest = ac.createMediaStreamDestination();
  bus.connect(ac.destination); bus.connect(dest);
  const vids = [0, 1].map(() => { const v = document.createElement("video"); v.playsInline = true; v.preload = "auto"; const s = ac.createMediaElementSource(v), vg = ac.createGain(); vg.gain.value = 0; s.connect(vg); vg.connect(bus); v.g = vg; return v; });
  const clock = new Intl.DateTimeFormat(m.lang, { timeZone: m.tz, hour: "numeric", minute: "2-digit" });
  const code = qrcode(0, "M"); code.addData("https://" + SITE + "/"); code.make();
  let t0 = 0, cur = -2, raf = 0, src, rec, self, chunks;
  const fit = (lines, max) => { let z = max; do { g.font = `700 ${z}px Instrument`; z -= 4; } while (z > 30 && lines.some((l) => g.measureText(l).width > WD - 110)); return z + 4; };
  const wrap = (t, w) => { const o = [""]; for (const x of t.split(" ")) { const l = o.at(-1); if (l && g.measureText(l + " " + x).width > w) o.push(x); else o[o.length - 1] = l ? l + " " + x : x; } return o; };
  const card = (big, small) => { g.fillStyle = "#000"; g.fillRect(0, 0, WD, HT); g.fillStyle = "#fff"; g.textAlign = "left"; g.font = "700 92px Instrument"; const L = wrap(big, WD - 110), z = fit(L, 92); g.font = `700 ${z}px Instrument`; let y = HT / 2 - (L.length * z) / 2 + z * .8; for (const l of L) { g.fillText(l, 55, y); y += z * 1.08; } g.font = "600 34px Instrument"; g.fillStyle = "#a5a5aa"; g.fillText(small, 55, y + 14); };
  // Every stretch of video gets one of two players; the next one is always warmed up.
  const reels = pl.segs.filter((x) => x.i != null && !list[x.i].photo); reels.forEach((x, k) => (x.v = k % 2));
  function load(x) { if (!x) return; const v = vids[x.v]; if (v.x === x) return; v.x = x; v.src = list[x.i].src; v.load(); if (x.at > 0.05) v.addEventListener("loadedmetadata", () => { if (v.x === x) v.currentTime = x.at; }, { once: true }); }
  const cover = (pic, z, dx = 0, dy = 0) => { const pw = pic.videoWidth || pic.naturalWidth, ph = pic.videoHeight || pic.naturalHeight; if (!pw) return; const k = Math.max(WD / pw, HT / ph) * z, a = pw * k, b = ph * k; g.drawImage(pic, (WD - a) / 2 + dx, (HT - b) / 2 + dy, a, b); };
  const big = (text, y, size, color = "#fff", max = WD - 110) => { g.font = `700 ${size}px Instrument`; g.textAlign = "center"; const L = wrap(text, max); let z = size; while (z > 30 && L.some((l) => g.measureText(l).width > max)) g.font = `700 ${(z -= 4)}px Instrument`; g.lineJoin = "round"; g.lineWidth = z * 0.2; g.strokeStyle = "#000d"; g.fillStyle = color; L.forEach((l, i) => { const yy = y + (i - (L.length - 1) / 2) * z * 1.06; if (color === "#fff") g.strokeText(l, WD / 2, yy); g.fillText(l, WD / 2, yy); }); g.textAlign = "left"; };
  const pop = (x) => { x = Math.max(0, Math.min(1, x)); return Math.max(0.02, 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2); }, zoomed = (z, y, f) => { g.save(); g.translate(WD / 2, y); g.scale(z, z); g.translate(-WD / 2, -y); f(); g.restore(); };
  function info(c) { const gr = g.createLinearGradient(0, 0, 0, 340); gr.addColorStop(0, "#000b"); gr.addColorStop(1, "#0000"); g.fillStyle = gr; g.fillRect(0, 0, WD, 340);
    // Top center, clear of the buttons: the time burned in like an old film camera did it, then who filmed it
    g.textAlign = "center"; g.font = "58px Stamp"; g.shadowColor = "#ff5a00"; g.shadowBlur = 18; g.fillStyle = "#ffb03a"; g.fillText(clock.format(c.at).toUpperCase().replace(/[^0-9:APM]+/g, " ").replace(/P M|A M/, (x) => x[0] + "M").trim().replace(" ", "   "), WD / 2, 118);
    g.shadowColor = "#000a"; g.shadowBlur = 10; g.font = "700 44px Instrument"; g.fillStyle = "#fff"; g.fillText(c.by, WD / 2, 184); g.shadowBlur = 0;
    const dare = c.dare != null && words.dares[c.dare]; if (dare) { g.font = "700 32px Instrument"; const L = wrap(dare, WD - 200), bw = Math.max(...L.map((l) => g.measureText(l).width)) + 56, bh = L.length * 40 + 30; g.fillStyle = "#fff"; g.beginPath(); g.roundRect ? g.roundRect((WD - bw) / 2, 216, bw, bh, 26) : g.rect((WD - bw) / 2, 216, bw, bh); g.fill(); g.fillStyle = "#000"; L.forEach((l, k) => g.fillText(l, WD / 2, 256 + k * 40)); }
    g.textAlign = "left"; }
  const flash = (p, a = 0.75) => { if (p < 0.09) { g.fillStyle = `rgba(255,255,255,${a * (1 - p / 0.09)})`; g.fillRect(0, 0, WD, HT); } };
  function draw() {
    const t = Math.max(0, ac.currentTime - t0);
    if (t >= pl.end) return stop(true);
    const n = pl.segs.findIndex((x) => t >= x.from && t < x.to), x = pl.segs[n], c = x.i != null ? list[x.i] : null;
    if (n !== cur) {
      cur = n; vids.forEach((v) => { if (v.x !== x) { v.pause(); v.g.gain.value = 0; } });
      if (c && !c.photo) { load(x); const v = vids[x.v]; if (v.readyState && Math.abs(v.currentTime - x.at) > 0.08) v.currentTime = x.at; v.preservesPitch = false; v.playbackRate = x.rate || 1; v.g.gain.value = x.rate ? 1 : 0.85; v.play().catch(() => {}); }
      load(reels.find((r) => r.from > x.from && r.v !== x.v) || null); self.onClip?.(c);
    }
    const p = t - x.from, q = p / (x.to - x.from), kick = 1 + 0.03 * Math.exp(-7 * ((t / BEAT) % 1)), v = c && !c.photo && vids[x.v], live = v && v.readyState >= 2 && !v.seeking;
    if (x.type === "title") card(m.title, new Intl.DateTimeFormat(m.lang, { timeZone: m.tz, dateStyle: "long" }).format(list[0]?.at || Date.now()));
    else if (x.type === "open") { if (live) cover(v, (1.08 + 0.1 * q) * kick); big(words.openT, HT * 0.72, 78); flash(p); }
    else if (x.type === "shot") {
      if (c.photo) cover(c.img, (1 + 0.12 * q) * kick, 0, -20 * q); else if (live) cover(v, (1 + 0.05 * q) * kick);
      info(c); if (x.i === 0 && list.length > 3) big(words.first, HT * 0.8, 64); if (x.i === list.length - 1 && list.length > 3 && q > 0.25) big(words.lastT, HT * 0.8, 64); flash(p);
    } else if (x.type === "again") { if (live) cover(v, 1.28 + 0.14 * q, 9 * Math.sin(t * 31), 7 * Math.cos(t * 27)); zoomed(pop(p / 0.22), HT * 0.78, () => big(words.againT, HT * 0.78, 120)); flash(p); }
    else if (x.type === "pile") { // prints landing on a table, one per beat
      g.fillStyle = "#000"; g.fillRect(0, 0, WD, HT); g.globalAlpha = 0.28; g.filter = "blur(26px)"; cover(c.img, 1.3); g.filter = "none"; g.globalAlpha = 1; g.fillStyle = "#0008"; g.fillRect(0, 0, WD, HT);
      for (let k = Math.max(x.first, x.i - 4); k <= x.i; k++) { const im = list[k].img, last = k === x.i, z = last ? 1 + 0.5 * (1 - Math.min(1, p / 0.13)) ** 2 : 1, s = Math.sin(k * 12.9898) * 43758.5453, e = s - Math.floor(s), W = 520, H = 650; g.save(); g.translate(WD / 2 + (e - 0.5) * 90, HT * 0.56 + ((e * 7) % 1 - 0.5) * 90); g.rotate((e - 0.5) * 0.36); g.scale(z * (last ? kick : 1), z * (last ? kick : 1)); g.shadowColor = "#000a"; g.shadowBlur = 34; g.fillStyle = "#fff"; g.fillRect(-W / 2 - 18, -H / 2 - 18, W + 36, H + 36); g.shadowBlur = 0; g.beginPath(); g.rect(-W / 2, -H / 2, W, H); g.clip(); const f = Math.max(W / im.naturalWidth, H / im.naturalHeight); g.drawImage(im, (-im.naturalWidth * f) / 2, (-im.naturalHeight * f) / 2, im.naturalWidth * f, im.naturalHeight * f); g.restore(); }
      info(c); flash(p, 0.35);
    } else if (x.type === "gap") { g.fillStyle = "#000"; g.fillRect(0, 0, WD, HT); big(words.later(x.mins), 380, 92, "#ffb03a"); if (p > BEAT) big(words.jokes[x.joke % words.jokes.length], 540, 50); goat(new Pen(g), 330, 1190, 1.6, 1, t, { chew: 1, shades: x.joke % 2 === 1 }); }
    else if (x.type === "facts") { g.fillStyle = "#fff"; g.fillRect(0, 0, WD, HT); const wild = list[pl.segs.find((s) => s.type === "again")?.i], by = {}; list.forEach((k) => (by[k.by] = (by[k.by] || 0) + 1)); const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0], L = [words.f1(m.cast.length), words.f2(m.total || list.length), wild ? words.f3(wild.by, clock.format(wild.at)) : words.f4(top[0], top[1])]; L.forEach((l, k) => { if (p > k * BEAT * 1.4) zoomed(pop((p - k * BEAT * 1.4) / 0.2), 380 + k * 250, () => big(l, 380 + k * 250, k === 2 ? 60 : 84, k === 2 ? "#c2410c" : "#000")); }); }
    else if (x.type === "award") { const a = prizes[x.k]; g.fillStyle = "#fff"; g.fillRect(0, 0, WD, HT); big(words.likely, 380, 44, "#6b6b70"); big(words.asks[a.q], 500, 76, "#000"); if (p > BEAT * 2) zoomed(pop((p - BEAT * 2) / 0.2), 800, () => a.names.forEach((k, j) => big(k, 780 + j * 140, 124, "#c2410c"))); }
    else {
      g.fillStyle = "#000"; g.fillRect(0, 0, WD, HT); g.textAlign = "left"; g.fillStyle = "#fff"; g.font = "600 36px Instrument"; g.fillText(words.credits, 55, 190);
      const names = m.cast.slice(0, 14), z = Math.min(76, 560 / names.length / 1.15); names.forEach((k, j) => { if (p > j * 0.13) { let s = z; g.font = `700 ${s}px Instrument`; while (g.measureText(k).width > WD - 110 && s > 20) g.font = `700 ${(s -= 3)}px Instrument`; g.fillText(k, 55, 270 + j * z * 1.15); } });
      const Q = 270, qx = 55, qy = HT - 90 - Q, cells = code.getModuleCount(), dot = (Q - 36) / cells; g.fillStyle = "#fff"; g.beginPath(); g.roundRect ? g.roundRect(qx, qy, Q, Q, 22) : g.rect(qx, qy, Q, Q); g.fill(); g.fillStyle = "#000"; for (let a = 0; a < cells; a++) for (let b = 0; b < cells; b++) if (code.isDark(a, b)) g.fillRect(qx + 18 + b * dot, qy + 18 + a * dot, dot + 0.6, dot + 0.6);
      g.fillStyle = "#fff"; g.font = "700 46px Instrument"; wrap(words.own, WD - qx - Q - 90).forEach((l, j) => g.fillText(l, qx + Q + 36, qy + 48 + j * 52)); g.fillStyle = "#a5a5aa"; g.font = "600 25px Instrument"; g.fillText(SITE, qx + Q + 36, qy + Q - 10);
    }
    raf = requestAnimationFrame(draw);
  }
  function stop(done) { cancelAnimationFrame(raf); vids.forEach((v) => v.pause()); try { src?.stop(); } catch {} src = null; cur = -2; if (rec?.state === "recording") { if (!done) chunks = null; rec.stop(); } if (done) self.onEnd?.(); }
  self = {
    file: null, count: list.length, length: pl.end,
    async play() {
      stop(false); // the tap lets both players make sound later on
      vids.forEach((v, k) => { const r = reels.find((x) => x.v === k); if (!r) return; v.x = null; load(r); v.play().then(() => { if (pl.segs[cur] !== r) { v.pause(); v.currentTime = r.at; } }).catch(() => {}); });
      await ac.resume();
      if (!self.file && canvas.captureStream && window.MediaRecorder) try {
        const type = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp8,opus", "video/webm"].find((x) => MediaRecorder.isTypeSupported(x));
        const st = canvas.captureStream(30); dest.stream.getAudioTracks().forEach((a) => st.addTrack(a));
        const mine = (chunks = []); rec = new MediaRecorder(st, { mimeType: type, videoBitsPerSecond: 5e6 });
        rec.ondataavailable = (e) => e.data.size && mine.push(e.data);
        rec.onstop = () => { if (chunks === mine) { const mt = type.split(";")[0]; self.file = new File(mine, `${words.brand}.${mt.endsWith("mp4") ? "mp4" : "webm"}`.replace(/ /g, "-"), { type: mt }); self.onFile?.(); } };
        rec.start(1000);
      } catch { rec = null; }
      src = ac.createBufferSource(); src.buffer = music; const mg = ac.createGain(); mg.gain.value = 0.5; src.connect(mg); mg.connect(bus);
      t0 = ac.currentTime + 0.06; src.start(t0); draw();
    },
    async pause() { cancelAnimationFrame(raf); vids.forEach((v) => v.pause()); if (rec?.state === "recording") rec.pause(); await ac.suspend(); },
    async resume() { await ac.resume(); if (rec?.state === "paused") rec.resume(); const x = pl.segs[cur]; if (x?.v != null) vids[x.v].play().catch(() => {}); draw(); },
    close() { stop(false); ac.close(); list.forEach((c) => URL.revokeObjectURL(c.src)); },
  };
  card(m.title, "");
  return self;
}
