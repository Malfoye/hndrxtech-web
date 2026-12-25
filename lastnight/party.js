// The front-page party: flat characters, four moments of the same night. No libraries.
const { sin, cos, abs, PI, max, min, hypot, atan2, acos, sqrt } = Math, FL = 1230, SKIN = "#f1d3b8", INK = "#17151a", AMB = "#ffb03a";
const cl = (x, a = 0, b = 1) => max(a, min(b, x)), ease = (x) => ((x = cl(x)), x * x * (3 - 2 * x)), lerp = (a, b, t) => a + (b - a) * t, rnd = (i) => { const x = sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export class Pen {
  constructor(g) { this.g = g; }
  rect(x, y, w, h, c, r = 0, a = 1) { const g = this.g; g.globalAlpha = a; g.fillStyle = c; g.beginPath(); if (r && g.roundRect) g.roundRect(x, y, w, h, min(r, w / 2, h / 2)); else g.rect(x, y, w, h); g.fill(); g.globalAlpha = 1; }
  circ(x, y, r, c, a = 1) { this.ell(x, y, r, r, c, a); }
  ell(x, y, rx, ry, c, a = 1, rot = 0) { const g = this.g; g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 2 * PI); g.fill(); g.globalAlpha = 1; }
  line(p, w, c, a = 1) { const g = this.g; g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.globalAlpha = 1; }
  poly(p, c, a = 1) { const g = this.g; g.globalAlpha = a; g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.globalAlpha = 1; }
  glow(x, y, r, c, a) { const g = this.g, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, c + "00"); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.globalAlpha = 1; }
  at(x, y, rot, k, f) { const g = this.g; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); f(); g.restore(); }
}
const ik = (a, b, l1, l2, bend) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = max(1, min(hypot(dx, dy), l1 + l2 - 0.5)), th = atan2(dy, dx), k = acos(cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * bend; return [[a[0] + cos(th + k) * l1, a[1] + sin(th + k) * l1], [a[0] + cos(th) * d, a[1] + sin(th) * d]]; };
function person(p, hip, neck, hands, feet, { shirt = "#d3243a", pants = "#2c3550", tie, shoes = [1, 1], eyes = "open", mouth = "flat", tilt = 0, look = 0, hair = "#2a1c18", bend = [-1, 1, 1, -1] } = {}) {
  feet.forEach((f, i) => { const [kn, an] = ik(hip, f, 99, 99, bend[2 + i]), d = f[0] >= hip[0] ? 1 : -1; p.line([hip, kn, an], 34, pants); shoes[i] ? p.line([[an[0] - 4 * d, an[1] + 8], [an[0] + 30 * d, an[1] + 10]], 30, "#f4f1ea") : p.line([[an[0] - 2 * d, an[1] + 8], [an[0] + 24 * d, an[1] + 10]], 22, SKIN); });
  const arm = (i) => { const s = [neck[0], neck[1] + 22], [el, ha] = ik(s, hands[i], 75, 75, bend[i]); p.line([s, el], 30, shirt); p.line([el, ha], 20, SKIN); p.circ(...ha, 14, SKIN); };
  arm(0); p.line([hip, [neck[0], neck[1] + 18]], 74, shirt); arm(1);
  const a = atan2(neck[1] - hip[1], neck[0] - hip[0]) + tilt, h = [neck[0] + cos(a) * 50, neck[1] + sin(a) * 50]; p.line([neck, h], 24, SKIN);
  p.at(h[0], h[1], a + PI / 2, 1, () => { const g = p.g; p.circ(0, 0, 52, SKIN); g.save(); g.beginPath(); g.arc(0, 0, 53, PI, 2 * PI); g.clip(); p.ell(0, -26, 58, 34, hair); g.restore(); const lx = look * 16;
    if (tie) { p.rect(-54, -26, 108, 17, AMB, 4); p.poly([[48, -22], [92, -2 + sin(tilt * 9) * 6], [78, 22], [50, -10]], AMB); }
    for (const s of [-1, 1]) { const x = lx + s * 18; if (eyes === "open") p.ell(x, 4, 6.5, 9, INK); if (eyes === "wide") { p.circ(x, 3, 13, "#fff"); p.circ(x + look * 3, 3, 5.5, INK); } if (eyes === "happy") p.line([[x - 9, 8], [x, 1], [x + 9, 8]], 5, INK); if (eyes === "shut") p.line([[x - 9, 5], [x, 9], [x + 9, 5]], 5, INK); }
    if (mouth === "flat") p.line([[lx - 10, 27], [lx + 10, 27]], 5, INK); if (mouth === "open") p.ell(lx, 28, 12, 14, "#6b1020"); if (mouth === "wavy") p.line([[lx - 14, 28], [lx - 6, 24], [lx + 2, 30], [lx + 12, 25]], 5, INK); if (mouth === "grin") { g.fillStyle = "#6b1020"; g.beginPath(); g.arc(lx, 20, 17, 0, PI); g.fill(); } });
}
export function goat(p, x, y, k, face, t, { chew = 1, shades, walk = 0, up = 0 } = {}) { const g = p.g, F = "#f3efe6", D = "#d9d2c4"; g.save(); g.translate(x, y); g.scale(k * face, k);
  [[-78, D], [58, D], [-52, F], [84, F]].forEach(([lx, c], i) => { const s = sin(t * 14 + ((i * PI) / 2) * (i % 2 ? 1 : 3)) * 22 * walk; p.line([[lx, -84], [lx + s, -8]], 22, c); p.line([[lx + s, -10], [lx + s, -3]], 23, "#3c342e"); });
  p.ell(0, -128, 122, 66, F); p.poly([[-112, -150], [-142, -176 + sin(t * 9) * 6], [-120, -186], [-98, -160]], F); p.line([[88, -150], [136, -212 - up]], 52, F); g.translate(146, -228 - up); g.rotate(sin(t * 2) * 0.04);
  p.line([[-14, -28], [-30, -76], [-58, -94]], 15, "#8a7a68"); p.line([[6, -32], [-4, -80], [-30, -104]], 15, "#a08f7b"); p.ell(-34, -8, 34, 12, D, 1, -0.35); const j = abs(sin(t * 9)) * 7 * chew; p.ell(26, 24 + j, 34, 17, D, 1, 0.32); p.poly([[18, 34 + j], [40, 36 + j], [24, 74 + j]], F); p.ell(16, 0, 50, 31, F, 1, 0.38); p.ell(52, 14, 11, 8, "#c9a9a0", 1, 0.4);
  if (shades) { p.rect(-12, -22, 60, 24, INK, 8); p.line([[-10, -14], [-40, -12]], 6, INK); p.line([[0, -16], [12, -16]], 4, "#fff", 0.6); } else { p.circ(12, -9, 12, "#e8b84a"); p.rect(4, -12, 16, 6, INK, 2); } g.restore(); }
const slice = (p, x, y, k, r) => p.at(x, y, r, k, () => { p.poly([[-48, -50], [48, -50], [0, 62]], "#f0b43c"); p.line([[-50, -54], [50, -54]], 22, "#b3702f"); for (const [a, b] of [[-18, -24], [17, -20], [0, 14]]) p.circ(a, b, 11, "#b3241f"); });
const cup = (p, x, y, k, r) => p.at(x, y, r, k, () => { p.poly([[-26, -74], [26, -74], [19, 0], [-19, 0]], "#c4101f"); p.rect(-29, -80, 58, 9, "#f6f1ea", 4); });
function couch(p, x, y) { const c = "#5c1a20", d = "#6d2128"; p.rect(x - 330, y - 250, 660, 190, c, 44); p.rect(x - 300, y - 150, 300, 80, d, 26); p.rect(x, y - 150, 300, 80, d, 26); p.rect(x - 300, y - 84, 600, 70, c, 18); p.rect(x - 372, y - 180, 96, 170, c, 40); p.rect(x + 276, y - 180, 96, 170, c, 40); for (const a of [-330, 312]) p.rect(x + a, y - 14, 18, 16, "#111"); }
const TILE = ["#ffffff", "#c9d3f0", "#ffd9a8", "#6b7288", "#33363f", "#ff9db0", "#8d95ad", "#23252c"];
function ball(p, x, y, r, t) { p.line([[x, y - 2600], [x, y - r]], 4, "#888"); p.circ(x, y, r, "#0d0d10"); for (let i = 0; i < 9; i++) { const a0 = -PI / 2 + (PI * i) / 9 + 0.02, a1 = -PI / 2 + (PI * (i + 1)) / 9 - 0.02; for (let j = 0; j < 12; j++) { const q = (((j + t * 0.7) % 12) / 12) * PI - PI / 2, q2 = min(q + PI / 12 - 0.03, PI / 2), X = (o, a) => [x + cos(a) * sin(o) * r, y + sin(a) * r]; p.poly([X(q, a0), X(q2, a0), X(q2, a1), X(q, a1)], TILE[(j * 5 + i * 3 + (Math.floor(t * 5 + i * j) % 3)) % 8]); } } }
const confetti = (p, t, n, x0, w) => { for (let i = 0; i < n; i++) p.at(x0 + rnd(i) * w + sin(t * 2 + i) * 20, ((rnd(i + 99) * 2600 + t * (200 + rnd(i + 7) * 220)) % 2600) - 500, t * 4 + i, 1, () => { p.g.scale(1, max(0.15, abs(sin(t * 6 + i)))); p.rect(-8, -13, 16, 26, ["#f3bb5c", "#e9ebf2", "#d3243a", "#f3bb5c"][i % 4], 2); }); };
const HUE = [["#ff2f4c", "#4a78ff"], ["#ff2f86", "#ffb03a"], ["#ff2f4c", "#7a4dff"]];

function scene(g, act, t, lit, X0, X1) { // X0..X1: how much of the room is visible
  const p = new Pen(g), wide = X1 - X0, b = t * PI * 2.03, sw = sin(b), hop = abs(sin(b)) * 46;
  if (act < 3) {
    p.rect(X0, -1600, wide, FL + 1600, lit ? "#6d5a60" : "#170f1c"); p.rect(X0, FL, wide, 2600, lit ? "#4a3630" : "#100a0e"); p.rect(X0, FL - 14, wide, 14, lit ? "#57474c" : "#241826");
    if (!lit) { const be = abs(sw); p.glow(80, 760, 1050, HUE[act][0], 0.36 + 0.2 * be); p.glow(1020, 700, 1050, HUE[act][1], 0.36 + 0.2 * (1 - be)); }
    for (let i = 0; i < 90; i++) { const q = i * 2.4 + t * 0.3; p.ell(540 + sin(q) * (160 + i * 13), 330 + cos(i * 1.7 + t * 0.15) * 620, 9 + (i % 5), 6 + (i % 4), "#fff", lit ? 0.12 : 0.3); }
  }
  if (act === 0) { ball(p, 540, 470, 104, t);
    for (const [x, s, pa, o] of [[215, "#e8a33a", "#23304a", 0], [865, "#2f9e8f", "#3a2a20", 1.1]]) { const y = FL + 50 - abs(sin(b + o)) * 40; person(p, [x, y - 190], [x + sin(b + o) * 16, y - 370], [[x - 120, y - 500 + sin(b * 2 + o) * 50], [x + 110, y - 520 - sin(b * 2 + o) * 50]], [[x - 50, y - 2], [x + 52, y - 2]], { shirt: s, pants: pa, eyes: "happy", mouth: "grin", hair: o ? "#5a3420" : "#111" }); }
    const y = FL + 120 - hop; person(p, [540, y - 190], [540 + sw * 24, y - 372], [[410, y - 540], [690, y - 500 + sw * 40]], [[480, y - 4], [604, y - 4]], { tie: 1, eyes: "happy", mouth: "grin", tilt: sw * 0.12 }); cup(p, 690, y - 480 + sw * 40, 0.8, 0.2 * sw); }
  if (act === 1) { const u = (t % 3.2), y = FL - 90, th = ease((u - 0.7) / 0.18); p.rect(520, y, 470, 26, lit ? "#1c1c20" : "#0a0a0c", 8); for (const x of [552, 942]) p.rect(x, y + 24, 16, 200, "#777"); cup(p, 580, y, 1, 0); cup(p, 960, FL + 170, 1, 1.45);
    person(p, [765, y - 190], [765 - lerp(-30, 50, th), y - 368], [[lerp(905, 575, th), lerp(y - 520, y - 420, th)], [875, y - 250]], [[705, y - 6], [825, y - 6]], { tie: 1, eyes: "wide", mouth: "open", look: -1 });
    if (u < 0.8) slice(p, 910, y - 545, 0.8, 0.5); else { const k = cl((u - 0.8) / 0.3); slice(p, lerp(575, 215, k), lerp(y - 430, 700, k) - sin(k * PI) * 120 + max(0, u - 1.5) * 34, 0.95, 0.4 + (1 - k) * 9); if (u > 1.1 && u < 2) for (let a = 0; a < 6.2; a += 0.7) p.circ(215 + cos(a) * (60 + 260 * (u - 1.1)), 700 + sin(a) * (60 + 200 * (u - 1.1)) + 260 * (u - 1.1) ** 2, 9, "#c9552e", cl(1.2 - (u - 1.1) * 1.6)); }
    const f = FL + 110; person(p, [250, f - 190], [250, f - 370], [[160, f - 300], [350, f - 520 + sw * 20]], [[200, f], [300, f]], { shirt: "#e8a33a", pants: "#23304a", eyes: "wide", mouth: "open", hair: "#111", look: 0.3, bend: [1, 1, 1, -1] }); }
  if (act === 2) { ball(p, 880, 520, 92, t); const x = 500 + sin(t * 0.9) * 40, y = FL + 100 - abs(sin(t * 9)) * 16; goat(p, x, y, 1.5, 1, t, { chew: 0, shades: 1, walk: 1, up: 6 }); person(p, [x - 20, y - 270], [x - 46, y - 444], [[x - 190, y - 598 + sin(t * 12) * 40], [x + 90, y - 608 - sin(t * 12) * 40]], [[x + 46, y - 114], [x + 20, y - 108]], { tie: 1, shoes: [1, 0], eyes: "happy", mouth: "open", bend: [-1, 1, -1, -1] }); confetti(p, t, 90, X0, wide); }
  if (act === 3) { p.rect(X0, -1600, wide, FL + 1600, "#e6e0d5"); p.rect(X0, FL, wide, 2600, "#7b5742"); for (let i = 1; i < 14; i++) p.rect(X0, FL + i * 74 + i * i * 5, wide, 4, "#66462f"); p.rect(X0, FL - 22, wide, 22, "#cfc7ba"); p.poly([[640, FL], [1200, FL], [900, 2300], [200, 2300]], "#fff", 0.1); slice(p, 215, 730, 1, 0.4); p.poly([[186, 640], [246, 640], [236, 780], [200, 730]], "#c9552e", 0.28);
    for (let i = 0; i < 40; i++) p.rect(X0 + rnd(i) * wide, FL + 40 + rnd(i + 50) * 700, 16, 9, ["#f3bb5c", "#d3243a", "#e9ebf2"][i % 3]); cup(p, 930, FL + 130, 1, 1.45); cup(p, 130, FL + 190, 1.1, -1.5);
    couch(p, 560, FL + 40); goat(p, 760, FL - 42, 1.1, -1, t, { chew: 1 }); const x = 340, y = FL + 30; person(p, [x, y - 120], [x - 6, y - 300], [[x + 70, y - 236], [x + 96, y - 232]], [[x + 96, y - 6], [x + 150, y - 6]], { tie: 1, shoes: [1, 0], eyes: "wide", mouth: "wavy", look: 0.6, bend: [1, 1, -1, -1] }); p.rect(x + 84, y - 284, 46, 84, "#0b0b0d", 9); p.rect(x + 88, y - 278, 38, 72, "#bcd3ff", 6); }
}
export function mount(canvas, { still = false } = {}) {
  const g = canvas.getContext("2d", { alpha: false }); let act = 0, w = 1, h = 1, k = 1, raf = 0, frozen = 0, now = 0.4, gone = false; const t0 = performance.now();
  const draw = () => { const wide = w >= 900, s = wide ? min(h / 1330, w / 1900) : max(w / 1080, h / 2350), cx = wide ? w * 0.7 : w / 2, cy = wide ? h * 0.56 : h * 0.465; g.setTransform(k, 0, 0, k, 0, 0); g.save(); g.translate(cx, cy); g.scale(s, s); g.translate(-540, -930); scene(g, act, now, false, 540 - cx / s - 40, 540 + (w - cx) / s + 40); g.restore(); };
  const size = () => { w = canvas.clientWidth || 390; h = canvas.clientHeight || 700; k = min(devicePixelRatio || 1, 2); canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); draw(); };
  const loop = () => { raf = requestAnimationFrame(loop); if (frozen) return; now = 0.4 + (performance.now() - t0) / 1000; draw(); };
  const ro = new ResizeObserver(size); ro.observe(canvas); const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting && !still && !gone) loop(); }); io.observe(canvas); size();
  return {
    shoot(cw = 480, ch = 600, lit = false) { const c = document.createElement("canvas"); c.width = cw; c.height = ch; const q = c.getContext("2d"), s = max(cw / 1080, ch / 1350); q.translate(cw / 2, ch / 2); q.rotate([0.05, -0.06, 0.05, 0][act]); q.scale(s * 1.08, s * 1.08); q.translate(-540, -930); scene(q, act, act === 1 ? 1.25 : now, lit, -1400, 2500); q.setTransform(1, 0, 0, 1, 0, 0); if (lit && act < 3) { const v = q.createRadialGradient(cw / 2, ch * 0.5, ch * 0.2, cw / 2, ch * 0.5, ch * 0.75); v.addColorStop(0, "#fff2"); v.addColorStop(1, "#0009"); q.fillStyle = v; q.fillRect(0, 0, cw, ch); } return c.toDataURL("image/jpeg", 0.88); },
    act(n) { act = n; if (still) draw(); }, at(t) { now = t; frozen = 1; draw(); },
    dispose() { gone = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); },
  };
}
export const icon = (c) => { const g = c.getContext("2d"), s = c.width / 512, p = new Pen(g); g.scale(s, s); p.rect(0, 0, 512, 512, "#000"); p.glow(120, 420, 420, "#ff2f4c", 0.55); p.glow(430, 120, 420, "#4a78ff", 0.5); goat(p, -128, 880, 2.55, 1, 0.75, { chew: 0, shades: 1 }); };
