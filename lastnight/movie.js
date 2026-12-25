// Cuts the clips to a beat, in the browser. The soundtrack is generated here, so there is no music to license.
import qrcode from "./qrcode.js?v=1798165947";
const SITE = "hndrxtech.com/lastnight";
const BPM = 122, BEAT = 60 / BPM, WD = 720, HT = 1280, TITLE = 4, AWARD = 5, CREDITS = 13;
// Fewer shots means longer looks. Photos stay up briefly. A long clip is trimmed to its wildest moment, and the wildest shots get the most time.
export function plan(list, awards = 0) {
  let t = TITLE; const cuts = [], n = list.length, rank = [...list].sort((a, b) => (b.wild ?? 30) - (a.wild ?? 30));
  list.forEach((c, i) => {
    const room = n <= 6 ? 16 : n <= 12 ? 8 : [5, 3, 2][Math.min(2, Math.floor((rank.indexOf(c) / n) * 3))], dur = c.photo ? 0 : c.dur / 1000;
    const b = c.photo ? Math.min(room, 3) : Math.max(1, Math.min(room, Math.floor(dur / BEAT))), len = b * BEAT;
    cuts.push({ from: t * BEAT, to: (t + b) * BEAT, at: c.photo ? 0 : Math.max(0, Math.min(c.peak / 1000 - len / 2, dur - len - 0.05)) }); t += b;
  });
  const prizes = t * BEAT; t += awards * AWARD;
  return { cuts, prizes, end: (t + CREDITS) * BEAT, credits: t * BEAT };
}
async function track(len) {
  const A = window.OfflineAudioContext || window.webkitOfflineAudioContext, sr = 44100, c = new A(1, Math.ceil(sr * (len + 0.5)), sr);
  const out = c.createGain(); out.gain.value = 0.8; out.connect(c.destination);
  const noise = c.createBuffer(1, sr, sr), nd = noise.getChannelData(0); for (let i = 0; i < sr; i++) nd[i] = Math.random() * 2 - 1;
  const env = (t, v, d) => { const g = c.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); g.connect(out); return g; };
  const osc = (type, f, t, v, d) => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(env(t, v, d)); o.start(t); o.stop(t + d); return o; };
  const hiss = (t, v, d, hp) => { const s = c.createBufferSource(); s.buffer = noise; const f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = hp; s.connect(f); f.connect(env(t, v, d)); s.start(t, Math.random() * 0.5, d); };
  const roots = [110, 87.31, 130.81, 98], third = [1.189, 1.26, 1.26, 1.26];
  const beats = Math.floor(len / BEAT);
  for (let b = 0; b < beats; b++) {
    const t = b * BEAT, k = Math.floor(b / 4) % 4, r = roots[k], on = b >= TITLE;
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
  const list = clips.filter(Boolean), prizes = m.awards || [], pl = plan(list, prizes.length), music = await track(pl.end);
  const ac = new (window.AudioContext || window.webkitAudioContext)(), bus = ac.createGain(), dest = ac.createMediaStreamDestination();
  bus.connect(ac.destination); bus.connect(dest);
  const vids = [0, 1].map(() => { const v = document.createElement("video"); v.playsInline = true; v.preload = "auto"; const s = ac.createMediaElementSource(v), vg = ac.createGain(); vg.gain.value = 0; s.connect(vg); vg.connect(bus); v.g = vg; return v; });
  const clock = new Intl.DateTimeFormat(m.lang, { timeZone: m.tz, hour: "numeric", minute: "2-digit" });
  const code = qrcode(0, "M"); code.addData("https://" + SITE + "/"); code.make();
  let t0 = 0, cur = -2, raf = 0, src, rec, self, chunks;
  const fit = (lines, max) => { let z = max; do { g.font = `700 ${z}px Instrument`; z -= 4; } while (z > 30 && lines.some((l) => g.measureText(l).width > WD - 110)); return z + 4; };
  const wrap = (t, w) => { const o = [""]; for (const x of t.split(" ")) { const l = o.at(-1); if (l && g.measureText(l + " " + x).width > w) o.push(x); else o[o.length - 1] = l ? l + " " + x : x; } return o; };
  const card = (big, small) => { g.fillStyle = "#000"; g.fillRect(0, 0, WD, HT); g.fillStyle = "#fff"; g.textAlign = "left"; g.font = "700 92px Instrument"; const L = wrap(big, WD - 110), z = fit(L, 92); g.font = `700 ${z}px Instrument`; let y = HT / 2 - (L.length * z) / 2 + z * .8; for (const l of L) { g.fillText(l, 55, y); y += z * 1.08; } g.font = "600 34px Instrument"; g.fillStyle = "#a5a5aa"; g.fillText(small, 55, y + 14); };
  function load(v, i) { if (list[i] && !list[i].img && v.i !== i) { v.i = i; v.src = list[i].src; v.load(); const at = pl.cuts[i].at; if (at > 0.05) v.addEventListener("loadedmetadata", () => { if (v.i === i) v.currentTime = at; }, { once: true }); } }
  function draw() {
    const t = ac.currentTime - t0;
    if (t >= pl.end) return stop(true);
    const i = pl.cuts.findIndex((c) => t >= c.from && t < c.to);
    if (i !== cur) {
      cur = i; vids.forEach((v) => { if (v.i !== i) { v.pause(); v.g.gain.value = 0; } });
      if (i >= 0) { const v = vids[i % 2]; if (!list[i].img) { load(v, i); if (v.readyState && Math.abs(v.currentTime - pl.cuts[i].at) > 0.08) v.currentTime = pl.cuts[i].at; v.g.gain.value = 0.85; v.play().catch(() => {}); } load(vids[(i + 1) % 2], i + 1); }
      self.onClip?.(list[i] || null);
    }
    if (t < pl.cuts[0]?.from || !pl.cuts.length) card(m.title, new Intl.DateTimeFormat(m.lang, { timeZone: m.tz, dateStyle: "long" }).format(list[0]?.at || Date.now()));
    else if (i >= 0) {
      const v = vids[i % 2], c = pl.cuts[i], p = (t - c.from) / (c.to - c.from);
      const pic = list[i].img || v, pw = list[i].img ? pic.naturalWidth : v.videoWidth, ph = list[i].img ? pic.naturalHeight : v.videoHeight;
      if (pw && (list[i].img || (v.readyState >= 2 && !v.seeking))) { const k = Math.max(WD / pw, HT / ph) * (1 + (list[i].img ? 0.1 : 0.05) * p), w = pw * k, h = ph * k; g.drawImage(pic, (WD - w) / 2, (HT - h) / 2, w, h); }
      const gr = g.createLinearGradient(0, 0, 0, 340); gr.addColorStop(0, "#000b"); gr.addColorStop(1, "#0000"); g.fillStyle = gr; g.fillRect(0, 0, WD, 340);
      // Top center, clear of the buttons: the time burned in like an old film camera did it, then who filmed it
      g.textAlign = "center"; g.font = "58px Stamp"; g.shadowColor = "#ff5a00"; g.shadowBlur = 18; g.fillStyle = "#ffb03a"; g.fillText(clock.format(list[i].at).toUpperCase().replace(/[^0-9:APM]+/g, " ").replace(/P M|A M/, (x) => x[0] + "M").trim().replace(" ", "   "), WD / 2, 118);
      g.shadowColor = "#000a"; g.shadowBlur = 10; g.font = "700 44px Instrument"; g.fillStyle = "#fff"; g.fillText(list[i].by, WD / 2, 184); g.shadowBlur = 0;
      const dare = list[i].dare != null && words.dares[list[i].dare]; if (dare) { g.font = "700 32px Instrument"; const L = wrap(dare, WD - 200), bw = Math.max(...L.map((l) => g.measureText(l).width)) + 56, bh = L.length * 40 + 30; g.fillStyle = "#fff"; g.beginPath(); g.roundRect ? g.roundRect((WD - bw) / 2, 216, bw, bh, 26) : g.rect((WD - bw) / 2, 216, bw, bh); g.fill(); g.fillStyle = "#000"; L.forEach((l, k) => g.fillText(l, WD / 2, 256 + k * 40)); }
      g.textAlign = "left";
      const fl = t - c.from; if (fl < 0.09) { g.fillStyle = `rgba(255,244,228,${0.75 * (1 - fl / 0.09)})`; g.fillRect(0, 0, WD, HT); }
    } else if (t < pl.credits) { // who won each vote
      const len = AWARD * BEAT, k = Math.min(prizes.length - 1, Math.floor((t - pl.prizes) / len)), a = prizes[k], p = t - pl.prizes - k * len; g.fillStyle = "#fff"; g.fillRect(0, 0, WD, HT); g.textAlign = "left"; g.fillStyle = "#000"; g.fillStyle = "#6b6b70"; g.font = "600 40px Instrument"; g.fillText(words.likely, 55, 400);
      g.fillStyle = "#6b6b70"; g.font = "700 66px Instrument"; const L = wrap(words.asks[a.q], WD - 110), z = fit(L, 66); g.font = `700 ${z}px Instrument`; L.forEach((l, j) => g.fillText(l, 55, 480 + j * z * 1.1));
      if (p > BEAT * 2) { const y = 480 + L.length * z * 1.1 + 70; g.fillStyle = "#000"; a.names.forEach((n, j) => { const q = fit([n], 110); g.font = `700 ${q}px Instrument`; g.fillText(n, 55, y + 60 + j * 124); }); }
    } else {
      const p = t - pl.credits; g.fillStyle = "#000"; g.fillRect(0, 0, WD, HT); g.textAlign = "left"; g.fillStyle = "#fff"; g.font = "600 36px Instrument"; g.fillText(words.credits, 55, 190);
      const names = m.cast.slice(0, 14), z = Math.min(76, 560 / names.length / 1.15); names.forEach((n, j) => { if (p > j * 0.13) { g.font = `700 ${z}px Instrument`; let q = z; while (g.measureText(n).width > WD - 110 && q > 20) g.font = `700 ${(q -= 3)}px Instrument`; g.fillText(n, 55, 270 + j * z * 1.15); } });
      // whoever sees the movie can start their own party
      const Q = 270, qx = 55, qy = HT - 90 - Q, cells = code.getModuleCount(), dot = (Q - 36) / cells; g.fillStyle = "#fff"; g.beginPath(); g.roundRect ? g.roundRect(qx, qy, Q, Q, 22) : g.rect(qx, qy, Q, Q); g.fill(); g.fillStyle = "#000"; for (let a = 0; a < cells; a++) for (let b = 0; b < cells; b++) if (code.isDark(a, b)) g.fillRect(qx + 18 + b * dot, qy + 18 + a * dot, dot + 0.6, dot + 0.6);
      g.fillStyle = "#fff"; g.font = "700 46px Instrument"; const own = wrap(words.own, WD - qx - Q - 90); own.forEach((l, j) => g.fillText(l, qx + Q + 36, qy + 48 + j * 52)); g.fillStyle = "#a5a5aa"; g.font = "600 25px Instrument"; g.fillText(SITE, qx + Q + 36, qy + Q - 10);
    }
    raf = requestAnimationFrame(draw);
  }
  function stop(done) { cancelAnimationFrame(raf); vids.forEach((v) => v.pause()); try { src?.stop(); } catch {} src = null; cur = -2; if (rec?.state === "recording") { if (!done) chunks = null; rec.stop(); } if (done) self.onEnd?.(); }
  self = {
    file: null, count: list.length, length: pl.end,
    async play() {
      stop(false); vids.forEach((v, k) => { const j = list.findIndex((c, x) => !c.img && x % 2 === k); if (j < 0) return; load(v, j); const q = v.play(); q?.then(() => { if (cur !== j) { v.pause(); v.currentTime = pl.cuts[j].at; } }).catch(() => {}); });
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
    async resume() { await ac.resume(); if (rec?.state === "paused") rec.resume(); if (cur >= 0 && !list[cur].img) vids[cur % 2].play().catch(() => {}); draw(); },
    close() { stop(false); ac.close(); list.forEach((c) => URL.revokeObjectURL(c.src)); },
  };
  card(m.title, "");
  return self;
}
