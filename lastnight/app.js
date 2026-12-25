import { W } from "./words.js"; import { API, API_KEY } from "./config.js"; import qrcode from "./qrcode.js"; import * as Q from "./queue.js"; import { makePlayer } from "./movie.js"; import { wildest } from "./wild.js";
const app = document.getElementById("app"), MAX = 10000, TAP = 260;
const store = { get() { try { return JSON.parse(localStorage.ln) || {}; } catch { return mem; } }, set(x) { mem = x; try { localStorage.ln = JSON.stringify(x); } catch {} } }; let mem = {};
let S = { device: crypto.randomUUID(), parties: {}, ...store.get() }; store.set(S);
let lang = S.lang || (navigator.language?.startsWith("es") ? "es" : "en"), w = W[lang], timers = [], stream, player;
const setLang = (l) => { lang = S.lang = l; w = W[l]; store.set(S); document.documentElement.lang = l; document.title = w.brand; };
setLang(lang);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const $ = (q) => app.querySelector(q);
async function call(action, body = {}) {
  let r; try { r = await fetch(API, { method: "POST", headers: { "content-type": "application/json", ...(API_KEY && { apikey: API_KEY }) }, body: JSON.stringify({ action, ...body }) }); } catch { throw { code: "net" }; }
  const j = await r.json().catch(() => ({ error: "server" })); if (!r.ok) throw { code: j.error || "server" }; return j;
}
let tt; const toast = (m) => { const t = document.getElementById("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2600); };
const oops = (e) => { if (!e?.code) console.error(e); toast(w.err[e?.code] || w.err.x); };
const link = (c) => `${location.origin}${location.pathname}?p=${c}`;
const auth = (c) => ({ code: c, guestKey: S.parties[c]?.key });
const show = (html, am) => { timers.forEach(clearInterval); timers = []; stream?.getTracks().forEach((t) => t.stop()); stream = null; player?.close(); player = null; stage?.dispose(); stage = null; document.body.classList.toggle("am", !!am); app.innerHTML = html; scrollTo(0, 0); };
const bar = (right = "") => `<div class="top"><span class="brand"><img src="icon.svg" alt="">${w.brand}</span>${right}</div>`;
const busy = async (b, f) => { b.disabled = true; try { await f(); } catch (e) { oops(e); } finally { b.disabled = false; } };
const fromUrl = () => new URLSearchParams(location.search).get("p")?.toUpperCase(); let at = fromUrl();
const go = (c) => { at = c; try { history.pushState(null, "", c ? `?p=${c}` : location.pathname); } catch {} route(); };
const share = async (text) => { if (navigator.share) try { return await navigator.share({ text }); } catch (e) { if (e.name === "AbortError") return; } try { await navigator.clipboard.writeText(text); toast(w.copied); } catch { toast(text); } };

let stage;
function home() {
  const mine = Object.entries(S.parties).sort((a, b) => b[1].reveal - a[1].reveal).slice(0, 2);
  show(`<div class="land"><section class="night"><img class="still" src="img/night.webp" alt=""><canvas aria-hidden="true"></canvas><div class="flash"></div>
  <div class="over">${bar(`<button class="lang">${w.other}</button>`)}<h1>${w.hero}</h1>
  <div class="proof" hidden></div>
  <div class="deckline"><div class="pile" aria-hidden="true"></div><button class="snap" aria-label="${w.snap}"><span></span></button><p class="clock"><b>${w.clocks[0]}</b><small>${w.snap}</small></p></div>
  <div class="go">${mine.map(([c, p]) => `<button class="btn mine" data-c="${esc(c)}">${esc(p.title)}</button>`).join("")}<button class="btn" data-new>${w.start}</button><button class="link" id="code">${w.have}</button></div></div></section>
  <section class="band b1"><h2>${w.clocks[0]}</h2><p>${w.how[0]}</p></section><section class="band b2"><h2>${w.clocks[2]}</h2><p>${w.how[1]}</p></section><section class="band b3"><h2>${w.clocks[3]}</h2><p>${w.how[2]}</p><img src="img/ball.webp" width="480" height="600" loading="lazy" alt=""></section>
  <section class="band b4"><p>${w.price}</p><button class="btn" data-new>${w.start}</button><a href="privacy.html#${lang}">${w.rules}</a></section></div>`);
  $(".lang").onclick = () => { setLang(lang === "en" ? "es" : "en"); home(); }; app.querySelectorAll("[data-new]").forEach((b) => (b.onclick = create)); $("#code").onclick = askCode;
  app.querySelectorAll("[data-c]").forEach((b) => (b.onclick = () => go(b.dataset.c)));
  // The front page is a tiny party: three photos you can't see, then it's noon.
  const root = $(".night"), cv = $("canvas"), snap = $(".snap"), pile = $(".pile"), proof = $(".proof"), clock = $(".clock"), h1 = $("h1"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches, fl = $(".flash"), shots = []; let act = 0, wait = false; snap.disabled = true;
  import("./party.js").then((m) => { if ($("canvas") !== cv) return; stage = m.mount(cv, { still: calm }); root.classList.add("on"); snap.disabled = false; }).catch((e) => { console.warn(e); $(".deckline").hidden = true; });
  const flash = () => fl.animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: calm ? 1 : 420, easing: "ease-out" });
  const say = (i, t) => { clock.firstChild.textContent = w.clocks[i]; clock.lastChild.textContent = t; };
  const card = (src, i) => `<figure style="--i:${i}"><img src="${src}" alt=""><figcaption>${w.clocks[i]}</figcaption></figure>`;
  snap.onclick = () => {
    if (wait || !stage) return;
    if (act === 3) { act = 0; shots.length = 0; stage.act(0); pile.innerHTML = proof.innerHTML = ""; proof.hidden = true; h1.textContent = w.hero; root.classList.remove("noon"); say(0, w.snap); snap.ariaLabel = w.snap; return; }
    shots.push(stage.shoot()); flash(); navigator.vibrate?.(15); pile.insertAdjacentHTML("beforeend", `<img src="${shots.at(-1)}" style="--i:${act}" alt="">`);
    if (act < 2) { stage.act(++act); return say(act, act === 1 ? w.locked : w.snap2); }
    wait = true; say(2, w.locked); setTimeout(() => { if ($("canvas") !== cv) return; wait = false; act = 3; stage.act(3); flash(); root.classList.add("noon"); h1.textContent = w.this; proof.innerHTML = shots.map(card).join(""); proof.hidden = false; pile.innerHTML = ""; say(3, w.redo); snap.ariaLabel = w.redo; }, 900);
  };
}
function create() {
  const d = new Date(Date.now() - 6 * 36e5), iso = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, 0)}-${String(x.getDate()).padStart(2, 0)}`;
  const max = new Date(+d + 13 * 864e5);
  show(`<form class="page">${bar(`<button type="button" class="lang">${w.back}</button>`)}<h1 style="font-size:40px">${w.start}</h1>
  <label class="f">${w.ptitle}<input type="text" name="title" maxlength="40" placeholder="${w.ptitleEx}" autocomplete="off"></label>
  <label class="f">${w.yname}<input type="text" name="name" maxlength="24" autocomplete="given-name" value="${esc(S.name || "")}"></label>
  <label class="f">${w.date}<input type="date" name="date" value="${iso(d)}" min="${iso(d)}" max="${iso(max)}"></label>
  <label class="check"><input type="checkbox" name="adult"><span>${w.adult}</span></label>
  <button class="btn push">${w.make}</button><p class="fine">${w.price}</p></form>`);
  $(".lang").onclick = home;
  $("form").onsubmit = (e) => { e.preventDefault(); const f = e.target; busy($(".btn"), async () => {
    const [y, m, day] = f.date.value.split("-").map(Number), revealAt = +new Date(y, m - 1, day + 1, 12);
    if (!revealAt) throw { code: "bad_time" };
    const r = await call("create", { title: f.title.value, name: f.name.value, adult: f.adult.checked, revealAt, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, lang, device: S.device });
    S.name = f.name.value; S.parties[r.code] = { key: r.guestKey, title: f.title.value, reveal: revealAt }; store.set(S); go(r.code);
  }); };
}
function askCode() {
  show(`<form class="page">${bar(`<button type="button" class="lang">${w.back}</button>`)}<label class="f" style="margin-top:12vh">${w.code}<input type="text" name="c" maxlength="6" autocapitalize="characters" autocomplete="off" style="font:400 32px Dela;letter-spacing:.12em;text-transform:uppercase"></label><button class="btn">${w.join}</button></form>`);
  $(".lang").onclick = home; $("form").onsubmit = (e) => { e.preventDefault(); const c = e.target.c.value.trim().toUpperCase(); busy($(".btn"), async () => { await call("info", { code: c }); go(c); }); };
}
function join(p) {
  show(`<form class="page invited">${bar(`<button type="button" class="lang">${w.other}</button>`)}<p class="lede" style="margin-top:auto">${esc(w.joinTo(p.host))}</p><h1 style="font-size:clamp(42px,13vw,60px)">${esc(p.title)}</h1><p class="lede">${w.lede}</p>
  <label class="f">${w.yname}<input type="text" name="name" maxlength="24" autocomplete="given-name" value="${esc(S.name || "")}"></label>
  <label class="check"><input type="checkbox" name="adult"><span>${w.adult}</span></label><button class="btn">${w.join}</button><a class="fine" style="text-align:center" target="_blank" href="privacy.html#${lang}">${w.rules}</a></form>`);
  $(".lang").onclick = () => { setLang(lang === "en" ? "es" : "en"); join(p); };
  $("form").onsubmit = (e) => { e.preventDefault(); const f = e.target; busy($(".btn"), async () => {
    const r = await call("join", { code: p.code, name: f.name.value, adult: f.adult.checked }); S.name = f.name.value; S.parties[p.code] = { key: r.guestKey, title: p.title, reveal: p.revealAt }; store.set(S); route(); }); };
}
const flipIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9a8 8 0 0 1 14-3l2 2M20 4v4h-4M20 15a8 8 0 0 1-14 3l-2-2M4 20v-4h4"/></svg>`;
const qrIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2"/></svg>`;
const listIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h13v13H7zM4 8v12h12"/></svg>`;

async function party(p) {
  const code = p.code, skew = p.now - Date.now(); let facing = "environment", rec = false, mine = p.mine, waiting = [];
  const qr = qrcode(0, "M"); qr.addData(link(code)); qr.make();
  show(`<div class="deck"><section class="pane"><div class="page">${bar(`<button class="lang" data-to="1">${w.back}</button>`)}<h2 style="font-size:32px">${w.invite}</h2><p class="lede">${w.scan}</p>
  <div class="qr">${qr.createSvgTag({ scalable: true, margin: 0 })}</div><p class="code">${code}</p><div class="row"><a class="btn alt" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(w.invMsg(p.title, link(code)))}">${w.wa}</a><button class="btn" id="share">${w.share}</button></div>
  <p class="fine" style="text-align:center"><span id="ppl"></span></p></div></section>
  <section class="pane cam"><video playsinline muted autoplay></video><div class="cambar"><div><b>${esc(p.title)}</b><span class="cd"></span></div><button class="round" id="flip" aria-label="Flip camera">${flipIcon}</button></div>
  <div class="camfoot"><p class="hint">${w.hint}</p><button class="round" data-to="0" aria-label="${w.invite}">${qrIcon}</button><button class="shutter" aria-label="Film"><svg viewBox="0 0 98 98" aria-hidden="true"><circle cx="49" cy="49" r="45" fill="none" stroke="#fff4e455" stroke-width="5"/><circle class="ring" cx="49" cy="49" r="45" fill="none" stroke="#ff3d8b" stroke-width="6" stroke-dasharray="283" stroke-dashoffset="283"/></svg><span></span></button><button class="round" data-to="2" aria-label="${w.mine}">${listIcon}</button></div>
  <div class="gate"><div class="page">${bar(`<button class="lang" id="out">${w.back}</button>`)}<h1 style="margin-top:auto;font-size:clamp(40px,12vw,56px)">${esc(p.title)}</h1><p class="lede" id="why">${w.camWhy}</p><button class="btn" id="open">${w.open}</button><button class="link" data-to="0">${w.invite}</button></div></div></section>
  <section class="pane"><div class="page">${bar(`<button class="lang" data-to="1">${w.back}</button>`)}<h2 style="font-size:32px">${w.mine}</h2><ul class="shots"></ul><p class="fine">${w.mineNote}</p><p class="push"><span class="big count cd2"></span><br><span class="fine">${w.until}</span></p></div></section></div>`);
  const deck = $(".deck"), video = $("video"), to = (i, smooth = true) => deck.scrollTo({ left: i * deck.clientWidth, behavior: smooth && !matchMedia("(prefers-reduced-motion:reduce)").matches ? "smooth" : "instant" });
  to(1, false); app.querySelectorAll("[data-to]").forEach((b) => (b.onclick = () => to(+b.dataset.to)));
  const time = new Intl.DateTimeFormat(lang, { timeZone: p.tz, hour: "numeric", minute: "2-digit" });
  const left = () => p.shots - mine.length - waiting.filter((x) => !mine.some((m) => m.id === x.id)).length;
  const paint = () => {
    $(".shutter span").textContent = Math.max(0, left()); $(".shutter").disabled = left() <= 0;
    const rows = [...mine, ...waiting.filter((x) => !mine.some((m) => m.id === x.id)).map((x) => ({ id: x.id, at: x.takenAt, wait: true }))].sort((a, b) => b.at - a.at);
    $(".shots").innerHTML = rows.map((r) => `<li><span><b>${time.format(r.at)}</b> <small>${r.gone ? w.gone : r.wait || waiting.some((x) => x.id === r.id) ? w.sending : w.saved}</small></span>${r.gone ? "" : `<button data-del="${r.id}">${w.del}</button>`}</li>`).join("") || `<li><small>${w.mineNone}</small></li>`;
    $("#ppl").textContent = w.people(p.guests);
  };
  $(".shots").onclick = (e) => { const b = e.target.closest("[data-del]"); if (!b) return; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = w.sure; return; }
    busy(b, async () => { const id = b.dataset.del; if (mine.some((m) => m.id === id)) await call("remove", { ...auth(code), clipId: id }); await Q.del(id); await sync(); }); };
  const sync = async () => { waiting = (await Q.all().catch(() => [])).filter((x) => x.code === code); try { const n = await call("info", auth(code)); mine = n.mine; p.guests = n.guests; } catch {} if ($(".deck") === deck) paint(); };
  const flush = () => Q.flush(call, sync).catch(() => {});
  const tick = () => { const ms = p.revealAt - Date.now() - skew; if (ms <= 0) return route(); const h = Math.floor(ms / 36e5), z = (n) => String(n).padStart(2, 0), s = `${h}:${z(Math.floor(ms / 6e4) % 60)}:${z(Math.floor(ms / 1e3) % 60)}`; $(".cd").textContent = `${s} ${w.until}`; $(".cd2").textContent = s; };
  $("#share").onclick = () => share(w.invMsg(p.title, link(code))); $("#out").onclick = () => go();
  const cam = async () => { stream?.getTracks().forEach((t) => t.stop()); stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } }); video.srcObject = stream; video.classList.toggle("front", facing === "user"); await video.play(); };
  $("#open").onclick = (e) => busy(e.currentTarget, async () => { try { await cam(); $(".gate")?.remove(); } catch (x) { console.warn(x); $("#why").textContent = w.camNo; } });
  $("#flip").onclick = async () => { if (rec) return; facing = facing === "user" ? "environment" : "user"; try { await cam(); } catch { facing = facing === "user" ? "environment" : "user"; cam().catch(() => {}); } };
  const thumb = (cw, ch, q) => { const c = document.createElement("canvas"); c.width = cw; c.height = ch; const k = Math.max(cw / video.videoWidth, ch / video.videoHeight), a = video.videoWidth * k, b = video.videoHeight * k; c.getContext("2d").drawImage(video, (cw - a) / 2, (ch - b) / 2, a, b); return c; };
  const keep = async (x) => { await Q.put({ id: crypto.randomUUID(), code, guestKey: S.parties[code].key, ...x }); waiting = (await Q.all()).filter((y) => y.code === code); $(".hint")?.remove(); paint(); toast(left() > 0 ? w.locked : w.none); flush(); };
  const sh = $(".shutter"), ring = $(".ring"); let release = null;
  // Recording starts the instant you press. Let go quickly and it becomes a photo instead.
  const press = async () => {
    if (rec || left() <= 0 || !stream) return; rec = true; const takenAt = Date.now() + skew; let up = false, wake; const lifted = new Promise((ok) => (wake = ok)); release = () => { up = true; wake(); };
    let ear, meter, anim;
    try {
      if (stream.getTracks().some((t) => t.readyState === "ended")) { await cam(); if (up) return; }
      const type = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp8,opus", "video/webm"].find((x) => MediaRecorder.isTypeSupported(x));
      const r = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 2.4e6, audioBitsPerSecond: 96e3 }), parts = [], loud = [];
      r.ondataavailable = (e) => e.data.size && parts.push(e.data);
      const over = new Promise((ok, no) => { r.onstop = ok; r.onerror = no; }), t0 = performance.now(); r.start(); deck.style.overflowX = "hidden";
      await Promise.race([lifted, new Promise((ok) => setTimeout(ok, TAP))]);
      if (up) {
        r.stop(); await over; sh.animate([{ transform: "scale(.88)" }, { transform: "none" }], 180); navigator.vibrate?.(15);
        const vw = video.videoWidth, vh = video.videoHeight, k = Math.min(1, 1600 / Math.max(vw, vh)), jpg = await new Promise((ok) => thumb(Math.round(vw * k), Math.round(vh * k)).toBlob(ok, "image/jpeg", 0.86)); if (!jpg) throw { code: "x" };
        return await keep({ takenAt, mime: "image/jpeg", dur: 0, peak: 0, wild: 30, tiny: thumb(24, 32).toDataURL("image/jpeg", 0.7), bytes: await jpg.arrayBuffer() });
      }
      sh.classList.add("rec"); navigator.vibrate?.(30); anim = ring.animate([{ strokeDashoffset: 283 }, { strokeDashoffset: 0 }], { duration: MAX - TAP, fill: "forwards" });
      try { ear = new (window.AudioContext || window.webkitAudioContext)(); ear.resume?.(); const an = ear.createAnalyser(); an.fftSize = 1024; ear.createMediaStreamSource(new MediaStream(stream.getAudioTracks())).connect(an); const d = new Uint8Array(1024), eye = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); eye.canvas.width = 24; eye.canvas.height = 32; let last;
        meter = setInterval(() => { an.getByteTimeDomainData(d); let e = 0; for (const v of d) e += (v - 128) ** 2; eye.drawImage(video, 0, 0, 24, 32); const px = eye.getImageData(0, 0, 24, 32).data; let mv = 0; if (last) for (let i = 1; i < px.length; i += 4) mv += Math.abs(px[i] - last[i]); last = px; loud.push([performance.now() - t0, Math.sqrt(e / 1024), mv / 768]); }, 100); } catch {}
      let tiny = null; setTimeout(() => { try { tiny = thumb(24, 32).toDataURL("image/jpeg", 0.7); } catch {} }, 150);
      await Promise.race([lifted, new Promise((ok) => setTimeout(ok, MAX - TAP))]);
      const dur = Math.round(performance.now() - t0); tiny ??= thumb(24, 32).toDataURL("image/jpeg", 0.7); r.stop(); await over;
      const { peak, wild } = wildest(loud, dur);
      const blob = new Blob(parts, { type: type.split(";")[0] }); if (!blob.size) throw { code: "x" };
      await keep({ takenAt, mime: blob.type, dur, peak, wild, tiny, bytes: await blob.arrayBuffer() });
    } catch (e) { oops(e); } finally { rec = false; release = null; clearInterval(meter); ear?.close(); anim?.cancel(); sh.classList.remove("rec"); deck.style.overflowX = ""; }
  };
  sh.onpointerdown = (e) => { if (e.button) return; e.preventDefault(); try { sh.setPointerCapture(e.pointerId); } catch {} press(); };
  sh.onpointerup = sh.onpointercancel = () => release?.(); sh.oncontextmenu = (e) => e.preventDefault();
  sh.onkeydown = (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); press(); } }; sh.onkeyup = (e) => { if (e.key === " " || e.key === "Enter") release?.(); };
  paint(); tick(); sync(); flush(); timers.push(setInterval(tick, 1000), setInterval(sync, 20000), setInterval(flush, 8000));
}
async function morning(p) {
  await Q.flush(call).catch(() => {});
  const c = await call("cover", auth(p.code)), time = c.latest && new Intl.DateTimeFormat(lang, { timeZone: c.tz, hour: "numeric", minute: "2-digit" }).format(c.latest);
  if (!c.clips) { show(`<div class="page">${bar()}<h1 class="hero">${w.nothing}</h1><button class="btn">${w.back}</button></div>`, 1); $(".btn").onclick = () => go(); return; }
  const names = c.cast.slice(0, 2).join(", ");
  show(`<div class="page">${bar(`<button class="lang">${w.back}</button>`)}<div class="poster">${c.tiny ? `<img src="${esc(c.tiny)}" alt="">` : ""}<h1>${esc(c.title)}</h1><p>${esc(w.starring(names, c.guests - Math.min(2, c.cast.length)))}</p><p class="late">${esc(w.facts(c.clips, time))}</p>${c.top ? `<p>${esc(w.top(c.top.name, c.top.n))}</p>` : ""}</div>
  <button class="btn" id="un">${c.unlocked || c.free ? w.watch : w.unlock(c.price)}</button><p class="fine" style="text-align:center">${c.unlocked ? "" : c.free ? w.freeNote(c.price) : w.unlockNote}</p><p class="fine" style="text-align:center"><b>${w.goneOn(new Intl.DateTimeFormat(lang, { timeZone: c.tz, month: "long", day: "numeric" }).format(c.goneAt))}</b></p><button class="link" id="tell">${w.tell}</button></div>`, 1);
  $(".lang").onclick = () => go(); $("#tell").onclick = () => share(w.tellMsg(c.title, link(p.code)));
  $("#un").onclick = (e) => busy(e.currentTarget, async () => { const r = await call("unlock", auth(p.code)); if (!r.unlocked) return toast(w.soonPay); await watch(p); });
}
async function watch(p) {
  const m = await call("movie", auth(p.code)); if (!m.clips.length) return morning(p);
  show(`<div class="stage"><canvas></canvas><button class="btn" id="play" style="position:absolute;width:auto;min-width:220px" disabled>${w.loading(0, m.clips.length)}</button><div class="ctl"><button class="pill" id="done">${w.done}</button><button class="pill" id="take" hidden>${w.take}</button><button class="pill" id="save" hidden></button></div></div>`);
  const b = $("#play"), save = $("#save"), take = $("#take"), cv = $("canvas"); let now = null, asking = false; $("#done").onclick = () => morning(p).catch(oops);
  const pl = await makePlayer(cv, m, w, (a, n) => (b.textContent = w.loading(a, n))); if ($("canvas") !== cv) return pl.close(); player = pl; window.__player = pl;
  b.disabled = false; b.textContent = w.play; b.onclick = () => { b.hidden = true; save.hidden = true; asking = false; pl.play(); };
  pl.onClip = (c) => { now = c; take.hidden = !c; take.textContent = w.take; }; pl.onEnd = () => { b.hidden = false; b.textContent = w.again; take.hidden = true; if (!pl.file) { save.hidden = false; save.disabled = true; save.textContent = w.preparing; } };
  pl.onFile = () => { save.hidden = false; save.disabled = false; save.textContent = w.save; };
  cv.onclick = () => { if (asking) { asking = false; take.textContent = w.take; pl.resume(); } };
  take.onclick = async () => { if (!now) return; if (!asking) { asking = true; await pl.pause(); take.textContent = w.takeSure; return; } busy(take, async () => { await call("remove", { ...auth(p.code), clipId: now.id }); await watch(p); }); };
  save.onclick = async () => { if (navigator.canShare?.({ files: [pl.file] })) try { return await navigator.share({ files: [pl.file] }); } catch (e) { if (e.name === "AbortError") return; } const a = document.createElement("a"); a.href = URL.createObjectURL(pl.file); a.download = pl.file.name; a.click(); };
}
async function route() {
  const c = at; if (!c) return home();
  try { const p = await call("info", S.parties[c] ? auth(c) : { code: c }); if (!S.parties[c]) { if (p.revealed) throw { code: "over" }; return join(p); } return await (p.revealed ? morning(p) : party(p)); }
  catch (e) { oops(e); if (e.code === "net" || e.code === "server") { show(`<div class="page">${bar()}<h1 class="hero">${w.err[e.code]}</h1><button class="btn">OK</button></div>`); $(".btn").onclick = route; } else { at = null; try { history.replaceState(null, "", location.pathname); } catch {} home(); } }
}
onpopstate = () => { at = fromUrl(); route(); }; addEventListener("online", () => Q.flush(call).catch(() => {}));
addEventListener("demo-noon", route);
route();
