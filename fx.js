/* HNDRX interactive layer. No dependencies. */
(function () {
  "use strict";
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var EN = function () { return document.documentElement.lang === "en"; };
  var T = function (es, en) { return EN() ? en : es; };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (a) { return a[(Math.random() * a.length) | 0]; };
  var LIGHT = function () { return document.documentElement.getAttribute("data-theme") === "light"; };
  var langHooks = [];
  new MutationObserver(function () { langHooks.forEach(function (f) { f(); }); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- toast ---------- */
  var toastEl, toastT;
  function toast(msg) {
    if (!toastEl) { toastEl = el("div", "toast"); document.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    requestAnimationFrame(function () { toastEl.classList.add("on"); });
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("on"); }, 2600);
  }

  /* =====================================================
     1. 3D logo: tilt (mouse / gyro) + shatter into particles
     ===================================================== */
  (function logo() {
    var wrap = $("#wm3d"), tilt = wrap && $(".wmt", wrap), img = wrap && $(".wm", wrap), cv = $("#shard"), hero = $(".hero");
    if (!wrap || !img || !cv) return;
    var hint = $(".wmhint", wrap);
    if (hint) {
      if (!FINE) hint.textContent = T("✦ toca el logo", "✦ tap the logo");
      langHooks.push(function () { if (!FINE) hint.textContent = T("✦ toca el logo", "✦ tap the logo"); });
    }
    if (RM) { if (hint) hint.remove(); wrap.style.cursor = "default"; return; }
    setTimeout(function () { if (hint && !wrap.dataset.used) hint.classList.add("on"); }, 2600);

    // tilt
    var tx = 0, ty = 0, cx = 0, cy = 0, gx = 50, gy = 30, tiltOn = false;
    function setTarget(nx, ny) { tx = clamp(nx, -1, 1); ty = clamp(ny, -1, 1); if (!tiltOn) { tiltOn = true; requestAnimationFrame(tiltLoop); } }
    function tiltLoop() {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      tilt.style.transform = "rotateX(" + (-cy * 16).toFixed(2) + "deg) rotateY(" + (cx * 22).toFixed(2) + "deg) translateZ(0)";
      gx = 50 + cx * 60; gy = 40 + cy * 60;
      tilt.style.setProperty("--gx", gx + "%"); tilt.style.setProperty("--gy", gy + "%");
      tilt.style.setProperty("--go", (0.35 + Math.min(1, Math.hypot(cx, cy)) * 0.65).toFixed(2));
      img.style.filter = (LIGHT() ? "invert(1) hue-rotate(180deg) " : "") + "drop-shadow(" + (-cx * 18).toFixed(1) + "px " + (8 - cy * 14).toFixed(1) + "px 26px rgba(225,29,46,.6)) drop-shadow(0 0 2px rgba(255,255,255,.35))";
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002) requestAnimationFrame(tiltLoop); else tiltOn = false;
    }
    hero.addEventListener("mousemove", function (e) {
      var r = wrap.getBoundingClientRect();
      setTarget((e.clientX - (r.left + r.width / 2)) / (r.width * 0.8), (e.clientY - (r.top + r.height / 2)) / (r.height * 2.2));
    });
    hero.addEventListener("mouseleave", function () { setTarget(0, 0); });
    // gyro (phones)
    var gyroAsked = false;
    function onOri(e) { if (e.gamma == null) return; setTarget(e.gamma / 30, (e.beta - 45) / 30); }
    function askGyro() {
      if (gyroAsked) return; gyroAsked = true;
      var D = window.DeviceOrientationEvent;
      if (D && typeof D.requestPermission === "function") {
        D.requestPermission().then(function (s) { if (s === "granted") addEventListener("deviceorientation", onOri); }).catch(function () {});
      }
    }
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== "function") addEventListener("deviceorientation", onOri);
    // touch drag tilt
    wrap.addEventListener("touchmove", function (e) {
      var t = e.touches[0], r = wrap.getBoundingClientRect();
      setTarget((t.clientX - (r.left + r.width / 2)) / (r.width / 2), (t.clientY - (r.top + r.height / 2)) / r.height);
    }, { passive: true });

    // particles
    var ctx = cv.getContext("2d"), parts = null, W = 0, H = 0, running = false, t0 = 0, mouse = { x: -1e4, y: -1e4 };
    function size() { var r = hero.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
    hero.addEventListener("pointermove", function (e) { var r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    function sample() {
      var hr = hero.getBoundingClientRect(), r = img.getBoundingClientRect();
      var w = Math.round(r.width), h = Math.round(r.height);
      var oc = document.createElement("canvas"); oc.width = w; oc.height = h;
      var o = oc.getContext("2d"); o.drawImage(img, 0, 0, w, h);
      var d; try { d = o.getImageData(0, 0, w, h).data; } catch (e) { return null; }
      var step = Math.max(2, Math.round(Math.sqrt(w * h / 4200))), out = [];
      for (var y = 0; y < h; y += step) for (var x = 0; x < w; x += step) {
        var i = (y * w + x) * 4;
        if (d[i + 3] > 120) {
          var red = Math.random() < 0.22;
          out.push({ hx: r.left - hr.left + x, hy: r.top - hr.top + y, x: 0, y: 0, vx: 0, vy: 0,
            c: red ? "255,59,72" : (LIGHT() ? "21,10,12" : d[i] + "," + d[i + 1] + "," + d[i + 2]), s: step * (red ? 0.9 : 0.75) });
        }
      }
      return out;
    }
    function boom(px, py) {
      wrap.dataset.used = 1; if (hint) hint.classList.remove("on");
      askGyro();
      size();
      parts = sample();
      if (!parts) return;
      var hr = hero.getBoundingClientRect();
      var ox = px - hr.left, oy = py - hr.top;
      parts.forEach(function (p) {
        p.x = p.hx; p.y = p.hy;
        var dx = p.hx - ox, dy = p.hy - oy, d = Math.hypot(dx, dy) || 1, f = rand(6, 19) * (1.4 - Math.min(1, d / 600));
        p.vx = dx / d * f + rand(-2, 2); p.vy = dy / d * f + rand(-3, 1.5); p.k = rand(0.04, 0.09);
      });
      wrap.classList.add("gone");
      t0 = performance.now();
      if (!running) { running = true; requestAnimationFrame(frame); }
    }
    function frame(now) {
      var t = (now - t0) / 1000, settled = true;
      ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = "rgba(0,0,0,.32)"; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = LIGHT() ? "source-over" : "lighter";
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (t < 1.05) { p.vx *= 0.955; p.vy = p.vy * 0.955 + 0.06; }
        else { var k = p.k * Math.min(1, (t - 1.05) * 1.6); p.vx = (p.vx + (p.hx - p.x) * k) * 0.8; p.vy = (p.vy + (p.hy - p.y) * k) * 0.8; }
        var mx = p.x - mouse.x, my = p.y - mouse.y, md = mx * mx + my * my;
        if (md < 6400 && md > 0.1) { var m = (1 - md / 6400) * 2.2 / Math.sqrt(md); p.vx += mx * m; p.vy += my * m; }
        p.x += p.vx; p.y += p.vy;
        if (Math.abs(p.x - p.hx) > 0.6 || Math.abs(p.y - p.hy) > 0.6) settled = false;
        ctx.fillStyle = "rgba(" + p.c + ",.9)"; ctx.fillRect(p.x, p.y, p.s, p.s);
      }
      if ((settled && t > 1.4) || t > 4.2) {
        wrap.classList.remove("gone");
        setTimeout(function () { ctx.clearRect(0, 0, W, H); }, 90);
        running = false; parts = null; return;
      }
      requestAnimationFrame(frame);
    }
    wrap.addEventListener("click", function (e) { if (!running) boom(e.clientX, e.clientY); });
  })();

  /* =====================================================
     2. Live Pikko auction demo
     ===================================================== */
  (function auction() {
    var root = $("#auc"); if (!root) return;
    var E = function (id) { return document.getElementById(id); };
    var vEl = E("au-v"), itemEl = E("au-e"), feed = E("au-f"), fx = E("au-fx"), heart = E("au-h"), lotEl = E("au-lot"), nameEl = E("au-n"),
      priceEl = E("au-p"), leadEl = E("au-l"), timeEl = E("au-t"), barEl = E("au-b"), b1 = E("au-1"), b2 = E("au-2"), endEl = E("au-end");
    var ITEMS = [
      { e: "🃏", es: "Carta holográfica vintage · Grado 10", en: "Vintage holo card · Grade 10", p: 1200, inc: 50 },
      { e: "👟", es: "Tenis retro edición limitada · 27 MX", en: "Limited retro sneakers · 27 MX", p: 2400, inc: 100 },
      { e: "🧸", es: "Funko Pop exclusivo de convención", en: "Convention-exclusive Funko Pop", p: 450, inc: 25 },
      { e: "👕", es: "Playera vintage de gira, 1994", en: "Vintage tour tee, 1994", p: 800, inc: 50 },
      { e: "⚾", es: "Tarjeta de béisbol autografiada", en: "Autographed baseball card", p: 1500, inc: 50 },
      { e: "🎮", es: "Consola retro en caja original", en: "Retro console, original box", p: 1800, inc: 100 }
    ];
    var BOTS = ["coleccionista_mx", "tcg.gdl", "sneakerhead.cdmx", "vintage.mty", "funko_queen", "beto.cards", "ana.colecciona", "toño_tcg", "retro.puebla", "mau_kicks"];
    var DUR = 20, EXT = 8;
    var lot = 0, it, price, leader, ends, active = false, visible = false, botT, tickT, viewers = rand(180, 420) | 0, lastSec = -1, nextT;
    var fmt = function (n) { return "$" + n.toLocaleString("es-MX"); };
    function say(html, me) {
      var d = el("div", me ? "me" : "", html); feed.appendChild(d);
      while (feed.children.length > 6) feed.removeChild(feed.firstChild);
    }
    function labels() {
      if (!it) return;
      nameEl.textContent = EN() ? it.en : it.es;
      lotEl.textContent = T("Lote ", "Lot ") + "#" + (1040 + lot);
      b1.textContent = T("Pujar ", "Bid ") + fmt(price + it.inc);
      b2.textContent = "+" + fmt(it.inc * 5);
      setLead();
    }
    function setLead() {
      leadEl.classList.toggle("me", leader === "me");
      leadEl.textContent = leader === "me" ? T("¡Vas ganando!", "You're winning!") : leader ? "@" + leader : T("Sin ofertas", "No bids yet");
    }
    function start() {
      it = ITEMS[lot % ITEMS.length]; price = it.p; leader = null; ends = Date.now() + DUR * 1000; active = true;
      it.max = Math.round(it.p * rand(2, 3.4) / it.inc) * it.inc;
      itemEl.textContent = it.e; feed.innerHTML = ""; endEl.hidden = true; b1.disabled = b2.disabled = false;
      priceEl.textContent = fmt(price); labels();
      say("🔴 " + T("Arranca la subasta", "Auction is live"));
      scheduleBot(); tick();
    }
    function bid(who, amount) {
      if (!active) return;
      price = amount; leader = who;
      priceEl.textContent = fmt(price); priceEl.classList.remove("up"); void priceEl.offsetWidth; priceEl.classList.add("up");
      labels();
      var left = (ends - Date.now()) / 1000;
      if (left < EXT) { ends = Date.now() + EXT * 1000; say("⏱️ " + T("+tiempo, alguien pujó al final", "+time, someone bid late")); }
      if (who === "me") say("<b>" + T("tú", "you") + "</b> " + T("pujaste", "bid") + " " + fmt(amount), true);
      else say("<b>@" + who + "</b> " + fmt(amount));
    }
    function scheduleBot() {
      clearTimeout(botT);
      if (!active || !visible) return;
      botT = setTimeout(function () {
        if (!active || !visible) return;
        var left = (ends - Date.now()) / 1000, heat = 1 - price / it.max;
        var chance = leader === "me" ? 0.55 + heat * 0.4 : 0.35 + heat * 0.5;
        if (left < 4) chance += 0.15;
        if (price + it.inc <= it.max && Math.random() < chance) {
          var who; do { who = pick(BOTS); } while (who === leader);
          bid(who, price + it.inc * (Math.random() < 0.2 ? 2 : 1));
        } else if (Math.random() < 0.25) {
          say("<b>@" + pick(BOTS) + "</b> " + pick(["🔥🔥", "qué joya", "¿envío a GDL?", "😍", "ya casi", "vamos!!", "👀"]));
        }
        scheduleBot();
      }, rand(900, 3000));
    }
    function tick() {
      clearTimeout(tickT);
      if (!active) return;
      var left = Math.max(0, (ends - Date.now()) / 1000), s = Math.ceil(left);
      if (s !== lastSec) { lastSec = s; timeEl.textContent = "0:" + (s < 10 ? "0" : "") + s; }
      timeEl.parentNode.classList.toggle("hot", left <= 5);
      barEl.parentNode.classList.toggle("hot", left <= 5);
      barEl.style.transform = "scaleX(" + (left / DUR).toFixed(3) + ")";
      if (Math.random() < 0.08) { viewers += (Math.random() * 9 - 3) | 0; vEl.textContent = viewers; }
      if (left <= 0) return finish();
      tickT = setTimeout(tick, visible ? 200 : 600);
    }
    function finish() {
      active = false; clearTimeout(botT); b1.disabled = b2.disabled = true;
      var won = leader === "me";
      endEl.innerHTML = "";
      endEl.appendChild(el("div", "big", won ? "🎉" : leader ? "🔨" : "🤷"));
      endEl.appendChild(el("b", "", won ? T("¡Ganaste por ", "You won it for ") + fmt(price) + "!" : leader ? T("Vendido a @", "Sold to @") + leader + " · " + fmt(price) : T("Nadie pujó", "No bids")));
      endEl.appendChild(el("p", "", won ? T("Así se siente comprar en Pikko. Lo real abre el 11 de diciembre, con pago protegido.", "That's what buying on Pikko feels like. The real thing opens December 11, with protected payments.")
        : T("Así de rápido se mueve una subasta en Pikko. Siguiente lote en unos segundos.", "That's how fast a Pikko auction moves. Next lot in a few seconds.")));
      var row = el("div", "row");
      var a = el("a", "", T("Ir a Pikko ↗", "Go to Pikko ↗")); a.href = "https://pikko.com.mx"; a.target = "_blank"; a.rel = "noopener";
      var nb = el("button", "", T("Siguiente lote →", "Next lot →")); nb.type = "button";
      nb.onclick = function () { clearTimeout(nextT); lot++; start(); };
      row.appendChild(a); row.appendChild(nb); endEl.appendChild(row);
      endEl.hidden = false;
      if (won) confetti(root); else { clearTimeout(nextT); nextT = setTimeout(function () { if (!active && visible) { lot++; start(); } }, 6500); }
    }
    b1.onclick = function () { bid("me", price + it.inc); };
    b2.onclick = function () { bid("me", price + it.inc * 5); };
    heart.onclick = function () {
      for (var i = 0; i < 3; i++) (function (i) {
        setTimeout(function () {
          var s = el("span", "", pick(["❤️", "💜", "💚", "🔥", "😍"])); s.style.setProperty("--dx", rand(-70, 20) + "px");
          fx.appendChild(s); setTimeout(function () { s.remove(); }, 1900);
        }, i * 120);
      })(i);
    };
    if (!RM) setInterval(function () {
      if (!visible || !active || Math.random() < 0.6) return;
      var h = el("span", "", pick(["❤️", "💜", "🔥"])); h.style.setProperty("--dx", rand(-50, 10) + "px");
      fx.appendChild(h); setTimeout(function () { fx.removeChild(h); }, 1900);
    }, 4000);
    langHooks.push(labels);
    var io = new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible) {
        if (!it) start();
        else if (active) { ends = Math.max(ends, Date.now() + 6000); scheduleBot(); tick(); }
        else if (leader !== "me") { clearTimeout(nextT); nextT = setTimeout(function () { if (!active && visible) { lot++; start(); } }, 4000); }
      } else if (active) { clearTimeout(botT); }
    }, { threshold: 0.35 });
    io.observe(root);
    vEl.textContent = viewers;
  })();

  function confetti(host) {
    if (RM) return;
    var c = el("canvas", "confetti"), x = c.getContext("2d"); host.appendChild(c);
    var r = host.getBoundingClientRect(); c.width = r.width * DPR; c.height = r.height * DPR; x.scale(DPR, DPR);
    var cols = ["#c6f432", "#FF3B5C", "#6c3bff", "#fff", "#ffd66b"], ps = [];
    for (var i = 0; i < 160; i++) ps.push({ x: r.width / 2 + rand(-60, 60), y: r.height * 0.45, vx: rand(-9, 9), vy: rand(-14, -4), s: rand(4, 9), a: rand(0, 6), va: rand(-0.3, 0.3), c: pick(cols) });
    var t = 0;
    (function f() {
      x.clearRect(0, 0, r.width, r.height); t++;
      ps.forEach(function (p) { p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); });
      if (t < 150) requestAnimationFrame(f); else c.remove();
    })();
  }

  /* =====================================================
     3. Flip cards (3D) + hover tilt + spotlight
     ===================================================== */
  (function flips() {
    $$(".flip").forEach(function (f) {
      var ft = $(".ft", f);
      $$(".fbtn", f).forEach(function (b) {
        b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); f.classList.toggle("on"); });
      });
      f.addEventListener("click", function (e) {
        if (e.target.closest("a,button")) return;
        f.classList.toggle("on");
      });
      if (!FINE || RM) return;
      f.addEventListener("mousemove", function (e) {
        var r = f.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
        ft.style.transform = "rotateX(" + (-ny * 8).toFixed(2) + "deg) rotateY(" + (nx * 10).toFixed(2) + "deg)";
        var face = f.classList.contains("on") ? $(".fb", f) : $(".ff", f);
        face.style.setProperty("--sx", (f.classList.contains("on") ? r.right - e.clientX : e.clientX - r.left) + "px");
        face.style.setProperty("--sy", (e.clientY - r.top) + "px");
      });
      f.addEventListener("mouseleave", function () { ft.style.transform = ""; $$(".ff,.fb", f).forEach(function (x) { x.style.removeProperty("--sx"); }); });
    });
  })();

  /* =====================================================
     4. Ecosystem map that wires itself up as you scroll
     ===================================================== */
  (function map() {
    var m = $("#map"), svg = $("#wires"); if (!m || !svg) return;
    var NS = "http://www.w3.org/2000/svg";
    var rootEl = $(".root", m), branches = $$(".branch", m), nodes = $$(".node", m);
    var items = [rootEl].concat(branches, nodes), wires = [], pulses = [], inView = false, dirty = true, p = 0, lastP = -1;
    svg.innerHTML = '<defs><linearGradient id="wg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5a63"/><stop offset="1" stop-color="#8b0d1f"/></linearGradient></defs>';
    function rel(e) { var a = m.getBoundingClientRect(), b = e.getBoundingClientRect(); return { l: b.left - a.left, t: b.top - a.top, r: b.right - a.left, b: b.bottom - a.top, w: b.width, h: b.height }; }
        function layout() {
      // clear old
      wires.forEach(function (w) { w.path.remove(); if (w.dot) w.dot.remove(); }); wires = [];
      items.forEach(function (e) { e._t = e.style.transform; e._tr = e.style.transition; e.style.transition = "none"; e.style.transform = "none"; });
      var H = m.offsetHeight, rr = rel(rootEl);
      var g = $("#wg", svg); g.setAttribute("y2", H);
      items.forEach(function (e) { var r = rel(e); e._s = clamp(r.t / H, 0, 1) * 0.72; e._r = r; });
      var sideBySide = branches.length > 1 && branches[1]._r.t < branches[0]._r.b - 10;
      function add(d, s0, s1, dot) {
        var pth = document.createElementNS(NS, "path"); pth.setAttribute("d", d); svg.appendChild(pth);
        var L = pth.getTotalLength(); pth.style.strokeDasharray = L; pth.style.strokeDashoffset = L;
        var w = { path: pth, L: L, s0: s0, s1: s1 };
        if (dot && !RM) { w.dot = document.createElementNS(NS, "circle"); w.dot.setAttribute("r", 3); w.dot.style.opacity = 0; svg.appendChild(w.dot); w.ph = Math.random(); }
        wires.push(w);
      }
      branches.forEach(function (b, i) {
        var br = b._r, sx, sy, ex = br.l + br.w / 2, ey = br.t;
        if (sideBySide || i === 0) { sx = rr.l + rr.w / 2; sy = rr.b; }
        else { var pb = branches[i - 1]._r; sx = pb.l + pb.w / 2; sy = pb.b; }
        var my = (sy + ey) / 2;
        add("M" + sx + "," + sy + " C" + sx + "," + my + " " + ex + "," + my + " " + ex + "," + ey, Math.max(0, b._s - 0.12), b._s + 0.02, true);
        var bh = rel($(".bh", b)), spineX = br.l + 13;
        $$(".node", b).forEach(function (n) {
          var nr = n._r, cy = nr.t + nr.h / 2;
          add("M" + (bh.l + 22) + "," + bh.b + " L" + (bh.l + 22) + "," + (bh.b + 6) + " Q" + spineX + "," + (bh.b + 6) + " " + spineX + "," + (bh.b + 20) + " L" + spineX + "," + (cy - 8) + " Q" + spineX + "," + cy + " " + (spineX + 8) + "," + cy + " L" + nr.l + "," + cy,
            b._s + 0.08, n._s + 0.04, true);
        });
      });
      items.forEach(function (e) { e.style.transform = e._t; e.style.transition = e._tr; });
      dirty = false; lastP = -1;
    }
    function ease(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
    function apply() {
      items.forEach(function (e, idx) {
        var k = ease((p - e._s) / 0.2);
        if (k >= 1) { e.style.transform = ""; e.style.opacity = ""; e.style.transition = ""; return; }
        e.style.transition = "none";
        var inv = 1 - k;
        if (e === rootEl) e.style.transform = "translateY(" + (-50 * inv) + "px) scale(" + (0.7 + 0.3 * k) + ")";
        else if (e.classList.contains("branch")) {
          var dir = (branches.indexOf(e) % 2 ? 1 : -1);
          e.style.transform = "translate3d(" + (dir * 140 * inv) + "px," + (60 * inv) + "px,0) rotateY(" + (dir * -40 * inv) + "deg) rotateZ(" + (dir * 5 * inv) + "deg)";
        } else e.style.transform = "translateX(" + (70 * inv) + "px) rotateY(" + (-25 * inv) + "deg)";
        e.style.opacity = k.toFixed(3);
      });
      wires.forEach(function (w) { var k = clamp((p - w.s0) / (w.s1 - w.s0), 0, 1); w.k = k; w.path.style.strokeDashoffset = (w.L * (1 - k)).toFixed(1); });
    }
    function measure() {
      var r = m.getBoundingClientRect(), vh = innerHeight;
      p = clamp((vh * 0.92 - r.top) / (r.height + vh * 0.92 - vh * 0.7), 0, 1);
    }
    var ticking = false;
    function loop(now) {
      if (dirty) layout();
      measure();
      if (Math.abs(p - lastP) > 0.0005) { apply(); lastP = p; }
      wires.forEach(function (w) {
        if (!w.dot) return;
        if (w.k < 1) { w.dot.style.opacity = 0; return; }
        var t = ((now / 1000) * 0.45 + w.ph) % 1, pt = w.path.getPointAtLength(t * w.L);
        w.dot.setAttribute("cx", pt.x); w.dot.setAttribute("cy", pt.y); w.dot.style.opacity = Math.sin(t * Math.PI).toFixed(2);
      });
      if (inView) requestAnimationFrame(loop); else ticking = false;
    }
    if (RM) { layout(); p = 1; apply(); return; }
    layout(); measure(); apply();
    new IntersectionObserver(function (es) {
      inView = es[0].isIntersecting;
      if (inView && !ticking) { ticking = true; requestAnimationFrame(loop); }
    }, { rootMargin: "200px 0px" }).observe(m);
    var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { dirty = true; if (!inView) { layout(); measure(); apply(); } }, 120); });
    langHooks.push(function () { dirty = true; });
    addEventListener("load", function () { dirty = true; });
  })();

  /* =====================================================
     5. Custom cursor + red glow trail + magnetic buttons
     ===================================================== */
  (function cursor() {
    if (!FINE || RM) return;
    // keeps the normal cursor; a long, thin electric arc crackles along its path
    var cv = el("canvas", "ctrail"); document.body.appendChild(cv);
    var pts = [], ctx = cv.getContext("2d"), raf = 0, LIFE = 520, last = 0, MAXLEN = 140;
    function size() { cv.width = innerWidth * DPR; cv.height = innerHeight * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
    size(); addEventListener("resize", size);
    addEventListener("mousemove", function (e) {
      var p = pts[pts.length - 1];
      if (p && Math.abs(p.x - e.clientX) + Math.abs(p.y - e.clientY) < 6) return;
      pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (pts.length > 60) pts.shift();
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    // midpoint displacement: a real lightning-looking zigzag between two points
    function zig(a, b, amp, depth, out) {
      if (depth === 0) { out.push(b); return; }
      var dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, off = (Math.random() - 0.5) * amp;
      var m = { x: (a.x + b.x) / 2 - dy / L * off, y: (a.y + b.y) / 2 + dx / L * off, t: (a.t + b.t) / 2 };
      zig(a, m, amp / 2, depth - 1, out); zig(m, b, amp / 2, depth - 1, out);
    }
    function bolt(list) {
      var out = [list[0]];
      for (var i = 1; i < list.length; i++) {
        var L = Math.hypot(list[i].x - list[i - 1].x, list[i].y - list[i - 1].y);
        zig(list[i - 1], list[i], Math.min(34, 8 + L * 0.6), L > 30 ? 3 : 2, out);
      }
      return out;
    }
    function stroke(path, now, w, col, alpha) {
      for (var i = 1; i < path.length; i++) {
        var age = 1 - (now - path[i].t) / LIFE; if (age <= 0) continue;
        age = Math.sqrt(age);
        ctx.strokeStyle = "rgba(" + col + "," + (age * alpha).toFixed(2) + ")"; ctx.lineWidth = w * (0.35 + age * 0.65);
        ctx.beginPath(); ctx.moveTo(path[i - 1].x, path[i - 1].y); ctx.lineTo(path[i].x, path[i].y); ctx.stroke();
      }
    }
    function fork(o, now) {
      var ang = Math.random() * Math.PI * 2, len = 22 + Math.random() * 40, end = { x: o.x + Math.cos(ang) * len, y: o.y + Math.sin(ang) * len, t: o.t }, f = [o];
      zig(o, end, len * 0.5, 3, f);
      ctx.shadowBlur = 8; stroke(f, now, 1.3, "255,70,85", 0.7);
      ctx.shadowBlur = 0; stroke(f, now, 0.5, LIGHT() ? "120,0,12" : "255,235,235", 0.7);
    }
    function loop(now) {
      raf = 0;
      while (pts.length && now - pts[0].t > LIFE) pts.shift();
      // cap the arc length so fast moves never stretch it across the screen
      for (var d = 0, i = pts.length - 1; i > 0; i--) {
        var sl = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
        if (d + sl > MAXLEN) {
          var f = (MAXLEN - d) / sl, q = pts[i - 1];
          q.x = pts[i].x + (q.x - pts[i].x) * f; q.y = pts[i].y + (q.y - pts[i].y) * f;
          pts.splice(0, i - 1); break;
        }
        d += sl;
      }
      if (now - last > 40 || !pts.length) { // ~25 fps re-roll so it crackles
        last = now;
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        if (pts.length > 1) {
          var path = bolt(pts);
          ctx.lineCap = "round"; ctx.lineJoin = "round";
          ctx.shadowColor = "rgba(255,40,60,1)"; ctx.shadowBlur = 14;
          stroke(path, now, 2.6, "235,35,50", 0.8);
          ctx.shadowBlur = 0;
          stroke(path, now, 1, LIGHT() ? "120,0,12" : "255,240,240", 1);
          var forks = path.length > 12 ? 1 + (Math.random() < 0.6 ? 1 : 0) : (Math.random() < 0.5 ? 1 : 0);
          for (var j = 0; j < forks; j++) fork(path[(Math.random() * (path.length - 2) + 1) | 0], now);
        }
      }
      if (pts.length) raf = requestAnimationFrame(loop); else ctx.clearRect(0, 0, innerWidth, innerHeight);
    }
    // subtle magnetic pull on the main buttons
    $$(".btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.1).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.15).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  })();

  /* glitch text: section titles on hover, hero line now and then */
  (function glitch() {
    var els = $$(".h2, .hero h1 .grad, .contact h2 .grad");
    function sync() { els.forEach(function (e) { e.setAttribute("data-text", e.textContent); }); }
    els.forEach(function (e) {
      e.classList.add("gl");
      if (RM) return;
      e.addEventListener("mouseenter", function () { hit(e); });
    });
    sync(); langHooks.push(sync);
    function hit(e) { e.classList.remove("on"); void e.offsetWidth; e.classList.add("on"); setTimeout(function () { e.classList.remove("on"); }, 450); }
    if (RM) return;
    var hero = $(".hero h1 .grad");
    (function loop() { setTimeout(function () { if (hero && !document.hidden && scrollY < innerHeight) hit(hero); loop(); }, rand(5000, 9000)); })();
  })();

  /* =====================================================
     6. Easter egg: playable mini "What's Above?"
     ===================================================== */
  var game = (function () {
    var ov, cv, ctx, W = 180, H = 320, st, raf, best = +(store("wa-best") || 0), hud;
    var FLOOR = 46;
    function open() {
      if (ov) return;
      ov = el("div", "game");
      ov.innerHTML = '<div class="game-h"><span>WHAT\'S ABOVE? <span style="color:#ff5a63">mini</span></span><button type="button">✕ ' + T("Cerrar", "Close") + '</button></div><canvas width="' + W + '" height="' + H + '"></canvas>' +
        '<div class="game-l"><a href="https://apps.apple.com/us/app/whats-above-climbing-up-rush/id6749298697" target="_blank" rel="noopener">App Store ↗</a><a href="https://play.google.com/store/apps/details?id=com.hndrxStuiods.whatsAbove.games" target="_blank" rel="noopener">Google Play ↗</a></div>';
      document.body.appendChild(ov);
      cv = $("canvas", ov); ctx = cv.getContext("2d"); ctx.imageSmoothingEnabled = false;
      $(".game-h button", ov).onclick = close;
      ov.addEventListener("pointerdown", function (e) { if (e.target.closest("a,button")) return; e.preventDefault(); press(); });
      document.body.style.overflow = "hidden";
      requestAnimationFrame(function () { ov.classList.add("on"); });
      reset(); st.mode = "ready";
      last = performance.now(); raf = requestAnimationFrame(frame);
    }
    function close() {
      if (!ov) return;
      cancelAnimationFrame(raf); ov.remove(); ov = null; document.body.style.overflow = "";
    }
    function plat(i) {
      var w = Math.max(24, 52 - i * 0.9), sp = i === 0 ? 0 : Math.min(2.6, 0.7 + i * 0.07) * (Math.random() < 0.5 ? -1 : 1);
      return { i: i, y: i * FLOOR, w: w, x: i === 0 ? W / 2 - w / 2 : rand(14, W - 14 - w), vx: sp, c: i % 5 === 0 ? "#ff3b48" : "#d9a441" };
    }
    function reset() {
      st = { plats: [], px: W / 2 - 4, py: 0, vy: 0, on: null, cam: -60, score: 0, mode: "play", t: 0, fl: 0 };
      for (var i = 0; i < 10; i++) st.plats.push(plat(i));
      st.on = st.plats[0];
    }
    function press() {
      if (st.mode === "ready") { st.mode = "play"; return; }
      if (st.mode === "over") { if (st.t > 0.5) { reset(); } return; }
      if (st.on) { st.vy = 6.3; st.on = null; }
    }
    var last = 0;
    function frame(now) {
      var dt = Math.min(2.5, (now - last) / 16.67); last = now;
      update(dt); draw(); raf = requestAnimationFrame(frame);
    }
    function update(dt) {
      st.t += dt / 60;
      st.plats.forEach(function (p) {
        p.x += p.vx * dt;
        if (p.x < 12) { p.x = 12; p.vx = Math.abs(p.vx); } if (p.x + p.w > W - 12) { p.x = W - 12 - p.w; p.vx = -Math.abs(p.vx); }
      });
      if (st.mode !== "play") return;
      if (st.on) { st.px += st.on.vx * dt; st.py = st.on.y; }
      else {
        var prev = st.py; st.vy -= 0.35 * dt; st.py += st.vy * dt;
        if (st.vy < 0) st.plats.forEach(function (p) {
          if (!st.on && prev >= p.y && st.py <= p.y && st.px + 7 > p.x && st.px + 1 < p.x + p.w) {
            st.on = p; st.py = p.y; st.vy = 0;
            if (p.i > st.score) { st.score = p.i; st.fl = 1; if (p.i % 10 === 0) st.flash = 1; }
          }
        });
      }
      st.px = clamp(st.px, 12, W - 20);
      var top = st.plats[st.plats.length - 1].i; while (top < st.score + 9) st.plats.push(plat(++top));
      while (st.plats[0].i < st.score - 4) st.plats.shift();
      var target = (st.on ? st.on.y : Math.max(st.py, st.cam + 60)) - 90;
      if (st.on) st.cam += (target - st.cam) * 0.08 * dt;
      if (st.py < st.cam - 20) {
        st.mode = "over"; st.t = 0;
        if (st.score > best) { best = st.score; store("wa-best", best); st.nb = true; }
      }
      st.fl = Math.max(0, st.fl - 0.05 * dt); if (st.flash) st.flash = Math.max(0, st.flash - 0.02 * dt);
    }
    function sy(y) { return H - 30 - (y - st.cam); }
    function txt(s, x, y, c, sz, al) { ctx.fillStyle = c; ctx.font = "bold " + (sz || 8) + "px ui-monospace,Menlo,Consolas,monospace"; ctx.textAlign = al || "center"; ctx.fillText(s, x, y); }
    function draw() {
      var alt = clamp(st.cam / (FLOOR * 40), 0, 1);
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "rgb(" + (40 - alt * 34 | 0) + "," + (10 - alt * 6 | 0) + "," + (30 + alt * 20 | 0) + ")"); g.addColorStop(1, "rgb(" + (70 - alt * 55 | 0) + ",12,18)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // stars higher up
      ctx.fillStyle = "rgba(255,255,255," + (alt * 0.8).toFixed(2) + ")";
      for (var s = 0; s < 30; s++) { var sx = (s * 53) % (W - 30) + 15, syy = ((s * 97 - st.cam * 0.3) % H + H) % H; ctx.fillRect(sx, syy, 1, 1); }
      // shaft walls (bricks)
      var off = ((st.cam | 0) % 8 + 8) % 8;
      for (var y = -8; y < H + 8; y += 8) {
        var yy = y + off;
        for (var side = 0; side < 2; side++) {
          var x0 = side ? W - 12 : 0;
          ctx.fillStyle = "#2a0d12"; ctx.fillRect(x0, yy, 12, 7);
          ctx.fillStyle = "#3d151b"; ctx.fillRect(x0 + ((y / 8) % 2 ? 0 : 6), yy, 5, 7);
        }
      }
      // floor markers + cables + elevators
      st.plats.forEach(function (p) {
        var y = Math.round(sy(p.y));
        if (y < -10 || y > H + 10) return;
        ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.fillRect(12, y + 8, W - 24, 1);
        txt(String(p.i), 6, y + 4, "#ff8a90", 7);
        ctx.fillStyle = "rgba(160,160,160,.35)"; var cx1 = Math.round(p.x + 3), cx2 = Math.round(p.x + p.w - 4);
        ctx.fillRect(cx1, y - 22, 1, 22); ctx.fillRect(cx2, y - 22, 1, 22); ctx.fillRect(cx1, y - 22, cx2 - cx1 + 1, 1);
        ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), y, Math.round(p.w), 5);
        ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(Math.round(p.x), y + 4, Math.round(p.w), 1);
        ctx.fillStyle = "#fff8"; ctx.fillRect(Math.round(p.x) + 1, y, Math.round(p.w) - 2, 1);
      });
      // player
      var px = Math.round(st.px), py = Math.round(sy(st.py)) - 12, air = !st.on;
      ctx.fillStyle = "#1a0c0f"; ctx.fillRect(px + 1, py, 6, 2);               // hair
      ctx.fillStyle = "#f1c7a3"; ctx.fillRect(px + 1, py + 2, 6, 3);           // face
      ctx.fillStyle = "#000"; ctx.fillRect(px + 4, py + 3, 1, 1); ctx.fillRect(px + 6, py + 3, 1, 1);
      ctx.fillStyle = "#e11d2e"; ctx.fillRect(px, py + 5, 8, 4);               // shirt
      if (air) { ctx.fillRect(px - 1, py + 3, 1, 3); ctx.fillRect(px + 8, py + 3, 1, 3); }
      ctx.fillStyle = "#222"; if (air) { ctx.fillRect(px + 1, py + 9, 2, 2); ctx.fillRect(px + 5, py + 9, 2, 3); } else { ctx.fillRect(px + 1, py + 9, 2, 3); ctx.fillRect(px + 5, py + 9, 2, 3); }
      // HUD
      txt(String(st.score), W / 2, 26, "rgba(255,255,255," + (0.85 + st.fl * 0.15) + ")", 20 + st.fl * 6);
      txt(T("RÉCORD ", "BEST ") + best, W - 16, 12, "#ff8a90", 7, "right");
      if (st.flash) { ctx.fillStyle = "rgba(255,59,72," + (st.flash * 0.25).toFixed(2) + ")"; ctx.fillRect(0, 0, W, H); txt(T("¡PISO ", "FLOOR ") + st.score + "!", W / 2, H / 2 - 40, "#fff", 12); }
      if (st.mode === "ready") {
        ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(0, H / 2 - 40, W, 80);
        txt("WHAT'S ABOVE?", W / 2, H / 2 - 16, "#fff", 12);
        txt(T("Toca o ESPACIO para saltar", "Tap or SPACE to jump"), W / 2, H / 2 + 4, "#ff8a90", 7);
        txt(T("Sube de elevador en elevador", "Hop from lift to lift"), W / 2, H / 2 + 18, "#bbb", 7);
      }
      if (st.mode === "over") {
        ctx.fillStyle = "rgba(0,0,0,.65)"; ctx.fillRect(0, H / 2 - 50, W, 100);
        txt(T("¡TE CAÍSTE!", "YOU FELL!"), W / 2, H / 2 - 24, "#ff3b48", 13);
        txt(T("Piso ", "Floor ") + st.score + (st.nb ? T("  ¡RÉCORD!", "  NEW BEST!") : ""), W / 2, H / 2 - 4, "#fff", 9);
        txt(T("Toca para otra vez", "Tap to play again"), W / 2, H / 2 + 16, "#bbb", 7);
        txt(T("Juego completo en tiendas ↓", "Full game in stores ↓"), W / 2, H / 2 + 32, "#ff8a90", 7);
      }
    }
    addEventListener("keydown", function (e) {
      if (!ov) return;
      if (e.key === "Escape") close();
      else if (e.key === " " || e.key === "ArrowUp" || e.key === "w") { e.preventDefault(); press(); }
    });
    return { open: open };
  })();

  // triggers: Konami code, typing "hndrx", 5 taps on the footer logo
  (function triggers() {
    var K = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"], ki = 0, word = "";
    addEventListener("keydown", function (e) {
      if (e.target.closest && e.target.closest("input,textarea")) return;
      var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      ki = k === K[ki] ? ki + 1 : (k === K[0] ? 1 : 0);
      if (ki === K.length) { ki = 0; unlock(); }
      if (k.length === 1) { word = (word + k).slice(-5); if (word === "hndrx") { word = ""; unlock(); } }
    });
    var taps = 0, tt, fl = $("footer .fl img");
    if (fl) fl.addEventListener("click", function () { taps++; clearTimeout(tt); tt = setTimeout(function () { taps = 0; }, 1200); if (taps >= 5) { taps = 0; unlock(); } });
  })();
  function unlock() { toast(T("🎮 Código secreto desbloqueado", "🎮 Secret code unlocked")); setTimeout(game.open, 500); }

  /* =====================================================
     7. Hidden terminal
     ===================================================== */
  var term = (function () {
    var box, out, inp, hist = [], hi = 0, booted = false;
    var CMDS = ["help", "about", "whoami", "pikko", "projects", "ls", "ecosystem", "contact", "play", "matrix", "lang", "open", "date", "echo", "clear", "history", "sudo", "exit"];
    function build() {
      box = el("div", "term");
      box.innerHTML = '<div class="term-w" role="dialog" aria-label="Terminal"><div class="term-b"><i title="close"></i><i></i><i></i><span>guest@hndrx: ~</span></div><div class="term-o"></div><form class="term-i"><label for="tin">guest@hndrx:~$</label><input id="tin" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></form></div>';
      document.body.appendChild(box);
      out = $(".term-o", box); inp = $("input", box);
      $(".term-b i", box).onclick = close;
      $("form", box).onsubmit = function (e) { e.preventDefault(); run(inp.value); inp.value = ""; };
      inp.addEventListener("keydown", function (e) {
        if (e.key === "ArrowUp") { e.preventDefault(); if (hi > 0) inp.value = hist[--hi]; }
        else if (e.key === "ArrowDown") { e.preventDefault(); if (hi < hist.length - 1) inp.value = hist[++hi]; else { hi = hist.length; inp.value = ""; } }
        else if (e.key === "Tab") { e.preventDefault(); var v = inp.value.trim(), m = CMDS.filter(function (c) { return c.indexOf(v) === 0; }); if (m.length === 1) inp.value = m[0] + " "; else if (m.length) line(m.join("  "), "m"); }
        else if (e.key === "Escape") close();
      });
      box.addEventListener("click", function (e) { if (!e.target.closest("a") && !getSelection().toString()) inp.focus(); });
    }
    function line(s, cls) { var d = el("div", cls || ""); d.textContent = s; out.appendChild(d); out.scrollTop = out.scrollHeight; return d; }
    function link(label, href, pre) { var d = el("div"); if (pre) d.appendChild(document.createTextNode(pre)); var a = el("a"); a.textContent = label; a.href = href; if (/^http/.test(href)) { a.target = "_blank"; a.rel = "noopener"; } d.appendChild(a); out.appendChild(d); out.scrollTop = out.scrollHeight; }
    function typeLines(arr, i) { i = i || 0; if (i >= arr.length) return; line(arr[i][0], arr[i][1]); setTimeout(function () { typeLines(arr, i + 1); }, RM ? 0 : 110); }
    function open() {
      if (!box) build();
      box.classList.add("on"); box.style.display = "";
      setTimeout(function () { inp.focus(); }, 60);
      if (!booted) {
        booted = true;
        typeLines([["HNDRX OS v1.0 — " + new Date().toLocaleDateString(EN() ? "en-US" : "es-MX"), "m"], ["[ ok ] " + T("conectando con GRUPO CAROME…", "connecting to GRUPO CAROME…"), "g"], ["[ ok ] " + T("cargando pikko.exe", "loading pikko.exe"), "g"], [T("Bienvenido. Escribe 'help' para ver los comandos.", "Welcome. Type 'help' to see the commands."), ""]]);
      }
    }
    function close() { if (!box) return; box.classList.remove("on"); setTimeout(function () { if (!box.classList.contains("on")) box.style.display = "none"; }, 300); inp.blur(); }
    function isOpen() { return box && box.classList.contains("on"); }
    function run(raw) {
      var v = raw.trim(); line("guest@hndrx:~$ " + v, "p");
      if (!v) return;
      hist.push(v); hi = hist.length;
      var a = v.split(/\s+/), c = a[0].toLowerCase(), arg = (a[1] || "").toLowerCase();
      switch (c) {
        case "help": case "ayuda":
          [["about", T("quiénes somos", "who we are")], ["pikko", T("nuestro proyecto principal", "our main project")], ["projects", T("todo lo que hemos construido", "everything we've built")], ["ecosystem", T("el mapa del grupo", "the group map")],
           ["contact", T("cómo escribirnos", "how to reach us")], ["open <pikko|ya|viter>", T("abre un sitio", "opens a site")], ["lang <es|en>", T("cambia el idioma", "switch language")], ["play", "???"], ["matrix", T("no lo hagas", "don't")], ["clear · exit", ""]]
            .forEach(function (r) { line("  " + (r[0] + "                      ").slice(0, 22) + r[1]); });
          break;
        case "about": case "whoami":
          line(T("HNDRX crea y opera productos digitales en México y EE. UU.", "HNDRX builds and runs digital products in Mexico and the US."));
          line(T("Dos empresas: HNDRX LLC (EE. UU.) y GRUPO CAROME (México).", "Two companies: HNDRX LLC (US) and GRUPO CAROME (Mexico)."), "m");
          line(T("Enfoque actual: Pikko.", "Current focus: Pikko."), "g");
          break;
        case "pikko":
          line("pikko — " + T("subastas en vivo para coleccionistas en México", "live auctions for collectors in Mexico"), "g");
          line(T("  abre el 11 de diciembre · tarjeta, SPEI y OXXO · pago protegido", "  opens December 11 · card, SPEI and OXXO · protected payments"), "m");
          link("pikko.com.mx ↗", "https://pikko.com.mx", "  ");
          break;
        case "projects": case "ls": case "proyectos":
          line("drwx  pikko/          " + T("subastas en vivo (principal)", "live auctions (main)"), "g");
          line("drwx  ya-en-mexico/   " + T("marcas que llegan a México", "brands arriving in Mexico"));
          line("drwx  viter/          " + T("sitio web, equipo médico", "website, medical equipment"));
          line("-rw-  ziel-miami      " + T("tienda en línea (archivada)", "online store (archived)"), "m");
          line("-rwx  little-reef-world  " + T("juego: acuario", "game: aquarium"));
          line("-rwx  whats-above        " + T("juego: arcade retro", "game: retro arcade"));
          break;
        case "ecosystem": case "ecosistema":
          ["HNDRX", "├── 🇺🇸 HNDRX LLC", "│   ├── Ya en México", "│   ├── " + T("Desarrollo web", "Web development"), "│   ├── Little Reef World", "│   └── What's Above?", "└── 🇲🇽 GRUPO CAROME", "    └── Pikko  ★"].forEach(function (s) { line(s); });
          break;
        case "contact": case "contacto":
          link("info@hndrxtech.com", "mailto:info@hndrxtech.com", T("Escríbenos: ", "Email us: "));
          break;
        case "open": case "abrir":
          var urls = { pikko: "https://pikko.com.mx", ya: "https://yaenmexico.hndrxtech.com/", viter: "/viter/" };
          if (urls[arg]) { line(T("abriendo ", "opening ") + arg + "…", "g"); window.open(urls[arg], /^http/.test(urls[arg]) ? "_blank" : "_self"); }
          else line(T("uso: open pikko | ya | viter", "usage: open pikko | ya | viter"), "r");
          break;
        case "lang": case "idioma":
          var b = arg === "en" || arg === "es" ? $('.lang button[data-l="' + arg + '"]') : null;
          if (b) { b.click(); line(arg === "en" ? "Language: English" : "Idioma: español", "g"); } else line(T("uso: lang es | en", "usage: lang es | en"), "r");
          break;
        case "play": case "jugar": case "game":
          line(T("cargando whats-above.rom …", "loading whats-above.rom …"), "g");
          setTimeout(function () { close(); game.open(); }, 600);
          break;
        case "matrix":
          line(T("despierta, neo…", "wake up, neo…"), "g"); setTimeout(function () { close(); matrix(); }, 500);
          break;
        case "date": line(new Date().toString()); break;
        case "echo": line(v.slice(5)); break;
        case "history": hist.forEach(function (h, i) { line("  " + (i + 1) + "  " + h, "m"); }); break;
        case "clear": case "cls": out.innerHTML = ""; break;
        case "exit": case "salir": case "quit": close(); break;
        case "sudo":
          line(T("Permiso denegado. Buen intento 😏", "Permission denied. Nice try 😏"), "r"); break;
        case "rm":
          line(T("Borrando todo…", "Deleting everything…"), "r");
          document.body.classList.remove("shake"); void document.body.offsetWidth; document.body.classList.add("shake");
          setTimeout(function () { line(T("…es broma. El sitio sigue aquí.", "…just kidding. The site is still here."), "g"); }, 700);
          break;
        case "hola": case "hello": case "hi": line(T("¡Hola! 👋", "Hey! 👋")); break;
        case "hndrx": line("🔥"); break;
        default:
          line(T("comando no encontrado: ", "command not found: ") + c + T(". Escribe 'help'.", ". Type 'help'."), "r");
      }
    }
    addEventListener("keydown", function (e) {
      var typing = e.target.closest && e.target.closest("input,textarea,[contenteditable]");
      if ((e.key === "`" || e.key === "~" || e.key === "º" || e.key === "|") && !typing) { e.preventDefault(); isOpen() ? close() : open(); }
      else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); isOpen() ? close() : open(); }
    });
    ["#tbtn", "#thint"].forEach(function (s) { var b = $(s); if (b) b.addEventListener("click", function () { isOpen() ? close() : open(); }); });
    return { open: open, close: close };
  })();

  function matrix() {
    if (RM) return;
    var c = el("canvas", "matrix"), x = c.getContext("2d"); document.body.appendChild(c);
    var w = c.width = innerWidth, h = c.height = innerHeight, fs = 16, cols = Math.ceil(w / fs), drops = [];
    for (var i = 0; i < cols; i++) drops[i] = rand(-40, 0);
    var chars = "HNDRXアイウエオカキクケコサシスセソ0123456789PIKKO$#".split(""), t0 = performance.now();
    function f(now) {
      x.fillStyle = "rgba(6,3,4,.12)"; x.fillRect(0, 0, w, h);
      x.font = "bold " + fs + "px monospace";
      for (var i = 0; i < cols; i++) {
        var y = drops[i] * fs;
        x.fillStyle = Math.random() < 0.05 ? "#fff" : "#e11d2e"; x.fillText(pick(chars), i * fs, y);
        if (y > h && Math.random() > 0.975) drops[i] = 0; drops[i] += 1;
      }
      if (now - t0 < 6000) requestAnimationFrame(f);
      else { c.style.opacity = 0; setTimeout(function () { c.remove(); }, 1000); }
    }
    requestAnimationFrame(f);
    toast(T("Pulsa ` para volver a la terminal", "Press ` to return to the terminal"));
  }
  /* ---------- light / dark theme (dark by default) ---------- */
  (function theme() {
    var b = $("#thm"), meta = $('meta[name="theme-color"]'); if (!b) return;
    function paint() { if (meta) meta.content = LIGHT() ? "#f2ecea" : "#060304"; var img = $("#wm3d .wm"); if (img) img.style.filter = ""; }
    paint();
    b.addEventListener("click", function () {
      var go = function () {
        if (LIGHT()) document.documentElement.removeAttribute("data-theme"); else document.documentElement.setAttribute("data-theme", "light");
        store("theme", LIGHT() ? "light" : "dark"); paint();
      };
      if (document.startViewTransition && !RM) document.startViewTransition(go); else go();
    });
  })();

  /* ---------- Pikko stats: real numbers only, from /pikko-stats.json ---------- */
  (function stats() {
    var box = $("#pstats"); if (!box || !window.fetch) return;
    fetch("/pikko-stats.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || !d.show) return;
      box.hidden = false;
      var bs = $$("b[data-k]", box);
      function run() {
        bs.forEach(function (b) {
          var to = +d[b.dataset.k] || 0, t0 = performance.now();
          (function f(now) { var k = RM ? 1 : Math.min(1, (now - t0) / 1400); b.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))).toLocaleString("es-MX"); if (k < 1) requestAnimationFrame(f); })(t0);
        });
      }
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); run(); } }); io.observe(box);
    }).catch(function () {});
  })();

  /* ---------- contact form -> info@hndrxtech.com ---------- */
  (function contact() {
    var f = $("#cform"); if (!f) return;
    var msg = $(".cf-msg", f), btn = $(".cf-send", f);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(f), name = (fd.get("name") || "").trim(), email = (fd.get("email") || "").trim(), text = (fd.get("message") || "").trim();
      msg.textContent = "";
      if (fd.get("_honey")) return;
      if (!name || !text || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { msg.textContent = T("Llena tu nombre, un correo válido y tu mensaje.", "Please add your name, a valid email and your message."); return; }
      btn.disabled = true; btn.classList.add("busy");
      fetch("https://formsubmit.co/ajax/info@hndrxtech.com", {
        method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ name: name, email: email, message: text, _subject: "hndrxtech.com: mensaje de " + name, _template: "table", _captcha: "false" })
      }).then(function (r) { return r.json().then(function (j) { if (!r.ok || String(j.success) === "false") throw 0; }); })
        .then(function () { f.classList.add("sent"); f.reset(); setTimeout(function () { f.classList.remove("sent"); }, 7000); })
        .catch(function () {
          msg.textContent = T("No se pudo enviar. Escríbenos directo a ", "Couldn't send it. Email us at ");
          var a = el("a"); a.href = "mailto:info@hndrxtech.com?subject=" + encodeURIComponent("hndrxtech.com") + "&body=" + encodeURIComponent(text); a.textContent = "info@hndrxtech.com"; msg.appendChild(a);
        })
        .then(function () { btn.disabled = false; btn.classList.remove("busy"); });
    });
  })();
})();
