import { W } from "./words.js?v=1798167938"; import { API, API_KEY } from "./config.js?v=1798167938"; import qrcode from "./qrcode.js?v=1798167938"; import * as Q from "./queue.js?v=1798167938"; import { makePlayer } from "./movie.js?v=1798167938"; import { wildest } from "./wild.js?v=1798167938"; import { makeCamera } from "./camera.js?v=1798167938";
const app = document.getElementById("app"), MAX = 10000, TAP = 260;
const store = { get() { try { return JSON.parse(localStorage.ln) || {}; } catch { return mem; } }, set(x) { mem = x; try { localStorage.ln = JSON.stringify(x); } catch {} } }; let mem = {};
let S = { device: crypto.randomUUID(), parties: {}, ...store.get() }; store.set(S);
// Language follows the phone, every visit, unless someone taps the other language. Prices follow the country.
const phone = () => (navigator.languages?.length ? navigator.languages : [navigator.language || "en"]).map((l) => l.slice(0, 2).toLowerCase()).find((l) => W[l]) || "en";
const MX = /^America\/(Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ciudad_Juarez|Ojinaga|Mazatlan|Bahia_Banderas|Hermosillo|Tijuana|Ensenada|Santa_Isabel)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone), COST = MX ? { one: "$99 MXN", plan: "$199 MXN" } : { one: "$4.99", plan: "$9.99" };
const cash = (s) => s.replace(/\$(4\.99|99)(?![\d.])/g, () => COST.one).replace(/\$(9\.99|199)(?![\d.])/g, () => COST.plan); for (const l in W) { W[l].price = cash(W[l].price); W[l].plans = W[l].plans.map((r) => r.map(cash)); }
let lang = S.pick || phone(), w = W[lang], timers = [], cam, player;
const setLang = (l) => { lang = l; w = W[l]; document.documentElement.lang = l; document.title = w.brand; };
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
const show = (html, am) => { timers.forEach(clearInterval); timers = []; cam?.close(); cam = null; player?.close(); player = null; stage?.dispose(); stage = null; document.body.classList.toggle("am", !!am); app.innerHTML = html; scrollTo(0, 0); };
const bar = (right = "") => `<div class="top"><span class="brand">${w.brand}</span>${right}</div>`;
const busy = async (b, f) => { b.disabled = true; try { await f(); } catch (e) { oops(e); } finally { b.disabled = false; } };
const fromUrl = () => new URLSearchParams(location.search).get("p")?.toUpperCase(); let at = fromUrl();
const go = (c) => { at = c; try { history.pushState(null, "", c ? `?p=${c}` : location.pathname); } catch {} route(); };
// Inside the iPhone/Android app: the app shares, vibrates, saves to Photos and sets the "movie is ready" alert.
const inApp = !!window.ReactNativeWebView, tellApp = (m) => { if (inApp) window.ReactNativeWebView.postMessage(JSON.stringify(m)); return inApp; }, buzz = (n) => tellApp({ t: "buzz", big: n > 20 }) || navigator.vibrate?.(n); if (inApp) document.documentElement.classList.add("app");
const share = async (text) => { if (tellApp({ t: "share", text })) return; if (navigator.share) try { return await navigator.share({ text }); } catch (e) { if (e.name === "AbortError") return; } try { await navigator.clipboard.writeText(text); toast(w.copied); } catch { toast(text); } };

let stage;
function home() {
  const mine = Object.entries(S.parties).sort((a, b) => b[1].reveal - a[1].reveal).slice(0, 2);
  show(`<div class="land"><section class="night"><img class="still" src="img/night.webp" alt=""><canvas aria-hidden="true"></canvas><div class="flash"></div>
  <div class="over">${bar(`<button class="lang">${w.other}</button>`)}<h1>${w.hero}</h1>
  <div class="proof" hidden></div>
  <div class="deckline"><div class="pile" aria-hidden="true"></div><button class="snap" aria-label="${w.snap}"><span></span></button><p class="clock"><b>${w.clocks[0]}</b><small>${w.snap}</small></p></div>
  <div class="go">${mine.map(([c, p]) => `<button class="btn mine" data-c="${esc(c)}">${esc(p.title)}</button>`).join("")}<button class="btn" data-new>${w.start}</button><button class="link" id="code">${w.have}</button>${inApp ? `<a class="fine" style="text-align:center;padding:6px" href="privacy.html#${lang}">${w.rules}</a>` : ""}</div></div></section>
  ${inApp ? "" : `<section class="story"><h2>${w.storyT}</h2><div class="reel"><video src="video/story-${lang}.mp4" poster="video/story-${lang}.jpg" playsinline muted loop preload="none" aria-label="${w.storyT}"></video><button class="pill" aria-pressed="false">${w.sound}</button></div></section>`}
  <section class="how">${[0, 2, 3].map((k, i) => `<div><b class="stamp">${w.clocks[k]}</b><p>${w.how[i]}</p></div>`).join("")}</section>
  <section class="noonpart"><div class="prints"><img src="img/p1.webp" width="480" height="600" loading="lazy" alt=""><img src="img/p2.webp" width="480" height="600" loading="lazy" alt=""></div>
  <div class="cost"><h2>${w.plansT}</h2><ul>${w.plans.map(([n, c, d]) => `<li><span><b>${n}</b><small>${d}</small></span><strong>${c}</strong></li>`).join("")}</ul><p>${w.small}</p><button class="btn" data-new>${w.start}</button><a href="privacy.html#${lang}">${w.rules}</a></div></section></div>`);
  $(".lang").onclick = () => { setLang((S.pick = lang === "en" ? "es" : "en")); store.set(S); home(); }; app.querySelectorAll("[data-new]").forEach((b) => (b.onclick = create)); $("#code").onclick = askCode;
  app.querySelectorAll("[data-c]").forEach((b) => (b.onclick = () => go(b.dataset.c)));
  // The story plays by itself, silently, only while it's on screen. One tap turns on the sound and starts it over.
  const film = $(".reel video"), noise = $(".reel button"); if (film) {
    const seen = new IntersectionObserver(([e]) => { if (!film.isConnected) return seen.disconnect(); if (e.isIntersecting && (!film.muted || !matchMedia("(prefers-reduced-motion:reduce)").matches)) film.play().catch(() => {}); else film.pause(); }, { threshold: 0.45 }); seen.observe(film);
    film.onclick = noise.onclick = () => { film.muted = !film.muted; if (!film.muted) film.currentTime = 0; film.play().catch(() => {}); noise.textContent = film.muted ? w.sound : w.mute; noise.setAttribute("aria-pressed", !film.muted); };
  }
  // The front page is a tiny party: three photos you can't see, then it's noon.
  const root = $(".night"), cv = $("canvas"), snap = $(".snap"), pile = $(".pile"), proof = $(".proof"), clock = $(".clock"), h1 = $("h1"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches, fl = $(".flash"), shots = []; let act = 0, wait = false; snap.disabled = true;
  import("./party.js?v=1798167938").then((m) => { if ($("canvas") !== cv) return; stage = m.mount(cv, { still: calm }); root.classList.add("on"); snap.disabled = false; }).catch((e) => { console.warn(e); $(".deckline").hidden = true; });
  const flash = () => fl.animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: calm ? 1 : 420, easing: "ease-out" });
  const say = (i, t) => { clock.firstChild.textContent = w.clocks[i]; clock.lastChild.textContent = t; };
  const card = (src, i) => `<figure style="--i:${i}"><img src="${src}" alt=""><figcaption class="stamp">${w.clocks[i]}</figcaption></figure>`;
  snap.onclick = () => {
    if (wait || !stage) return;
    if (act === 3) { act = 0; shots.length = 0; stage.act(0); pile.innerHTML = proof.innerHTML = ""; proof.hidden = true; h1.textContent = w.hero; root.classList.remove("noon"); say(0, w.snap); snap.ariaLabel = w.snap; return; }
    shots.push(stage.shoot()); flash(); buzz(15); pile.insertAdjacentHTML("beforeend", `<img src="${shots.at(-1)}" style="--i:${act}" alt="">`);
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
  <button class="btn push">${w.make}</button>${inApp ? "" : `<p class="fine">${w.price}</p>`}</form>`);
  $(".lang").onclick = home;
  $("form").onsubmit = (e) => { e.preventDefault(); const f = e.target; busy($(".btn"), async () => {
    const [y, m, day] = f.date.value.split("-").map(Number), revealAt = +new Date(y, m - 1, day + 1, 12);
    if (!revealAt) throw { code: "bad_time" };
    const r = await call("create", { title: f.title.value, name: f.name.value, adult: f.adult.checked, revealAt, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, lang, device: S.device });
    S.name = f.name.value; S.parties[r.code] = { key: r.guestKey, title: f.title.value, reveal: revealAt }; store.set(S); go(r.code);
  }); };
}
function askCode() {
  show(`<form class="page">${bar(`<button type="button" class="lang">${w.back}</button>`)}<label class="f" style="margin-top:12vh">${w.code}<input type="text" name="c" maxlength="6" autocapitalize="characters" autocomplete="off" style="font-size:32px;letter-spacing:.16em;text-transform:uppercase"></label><button class="btn">${w.join}</button></form>`);
  $(".lang").onclick = home; $("form").onsubmit = (e) => { e.preventDefault(); const c = e.target.c.value.trim().toUpperCase(); busy($(".btn"), async () => { await call("info", { code: c }); go(c); }); };
}
function join(p) {
  show(`<form class="page invited">${bar(`<button type="button" class="lang">${w.other}</button>`)}<p class="lede" style="margin-top:auto">${esc(w.joinTo(p.host))}</p><h1 style="font-size:clamp(42px,13vw,60px)">${esc(p.title)}</h1><p class="lede">${w.lede}</p>
  <label class="f">${w.yname}<input type="text" name="name" maxlength="24" autocomplete="given-name" value="${esc(S.name || "")}"></label>
  <label class="check"><input type="checkbox" name="adult"><span>${w.adult}</span></label><button class="btn">${w.join}</button><a class="fine" style="text-align:center" target="_blank" href="privacy.html#${lang}">${w.rules}</a></form>`);
  $(".lang").onclick = () => { setLang((S.pick = lang === "en" ? "es" : "en")); store.set(S); join(p); };
  $("form").onsubmit = (e) => { e.preventDefault(); const f = e.target; busy($(".btn"), async () => {
    const r = await call("join", { code: p.code, name: f.name.value, adult: f.adult.checked }); S.name = f.name.value; S.parties[p.code] = { key: r.guestKey, title: p.title, reveal: p.revealAt }; store.set(S); route(); }); };
}
const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const flipIcon = icon("M4 9a8 8 0 0 1 14-3l2 2M20 4v4h-4M20 15a8 8 0 0 1-14 3l-2-2M4 20v-4h4"), roomIcon = icon("M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8"), listIcon = icon("M7 4h13v13H7zM4 8v12h12"), boltIcon = icon("M13 3 5 14h6l-1 7 8-11h-6z"), lockIcon = icon("M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"), swapIcon = icon("M4 8h13l-3-3M20 16H7l3 3");

async function party(p) {
  const code = p.code, skew = p.now - Date.now(), calm = matchMedia("(prefers-reduced-motion:reduce)").matches; let rec = false, locked = false, waiting = [], flash = false, dare = Math.floor(Math.random() * w.dares.length), onDare = false, tip = 0, where = 0, seen = new Set((p.feed || []).map((x) => x.id)), skip = new Set();
  const qr = qrcode(0, "M"); qr.addData(link(code)); qr.make();
  show(`<div class="deck"><section class="pane"><div class="page room">${bar(`<button class="lang" id="out">${w.back}</button>`)}<h1>${esc(p.title)}</h1><p class="lede"><b class="cd2"></b> ${w.until}</p>
  <div class="row"><button class="btn" data-cam>${w.open}</button><button class="btn alt" data-inv>${w.invite}</button></div>
  <section class="ask"></section><h2>${w.here}</h2><ul class="cast"></ul><h2>${w.tonight}</h2><ul class="feed"></ul></div></section>
  <section class="pane cam"><canvas></canvas><div class="glow"></div><div class="cambar"><div><b>${esc(p.title)}</b><span class="cd"></span><span class="tick" role="status"></span></div><div class="side"><button class="round" id="flip" aria-label="${w.flip}">${flipIcon}</button><button class="round" id="bolt" aria-label="${w.flash}" aria-pressed="false">${boltIcon}</button></div></div>
  <div class="camfoot"><button class="zoom" hidden></button><div class="dare"><button class="do"><small></small><span></span></button><button class="other" aria-label="${w.dareNew}">${swapIcon}</button></div><p class="hint">${w.hint}</p>
  <div class="slot"><button class="round" data-to="0" aria-label="${w.party}">${roomIcon}</button><span class="round hold" aria-hidden="true">${lockIcon}</span></div><button class="shutter" aria-label="${w.hint}"><svg viewBox="0 0 98 98" aria-hidden="true"><circle cx="49" cy="49" r="45" fill="none" stroke="#ffffff66" stroke-width="5"/><circle class="ring" cx="49" cy="49" r="45" fill="none" stroke="#ff3b30" stroke-width="6" stroke-dasharray="283" stroke-dashoffset="283"/></svg><span></span></button><button class="round" data-to="2" aria-label="${w.mine}">${listIcon}</button></div>
  <div class="gate"><div class="page">${bar(`<button class="lang" data-to="0">${w.back}</button>`)}<h1 style="margin-top:auto;font-size:clamp(40px,12vw,56px)">${esc(p.title)}</h1><p class="lede" id="why">${w.camWhy}</p><button class="btn" id="open">${w.open}</button><button class="link" data-inv>${w.invite}</button></div></div></section>
  <section class="pane"><div class="page">${bar(`<button class="lang" data-to="1">${w.back}</button>`)}<h2 style="font-size:32px">${w.mine}</h2><ul class="shots"></ul><p class="fine">${w.mineNote}</p></div></section></div>
  <dialog class="sheet"><div class="page"><div class="top"><h2>${w.invite}</h2><button class="lang" id="shut">${w.close}</button></div><p class="lede">${w.scan}</p><div class="qr">${qr.createSvgTag({ scalable: true, margin: 0 })}</div><p class="code">${code}</p><div class="row"><a class="btn alt" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(w.invMsg(p.title, link(code)))}">${w.wa}</a><button class="btn" id="share">${w.share}</button></div></div></dialog>`);
  const deck = $(".deck"), view = $("canvas"), pane = $(".cam"), sheet = $(".sheet"), eye = (cam = makeCamera(view)), to = (i, smooth = true) => deck.scrollTo({ left: i * deck.clientWidth, behavior: smooth && !calm ? "smooth" : "instant" });
  app.querySelectorAll("[data-to]").forEach((b) => (b.onclick = () => to(+b.dataset.to))); app.querySelectorAll("[data-inv]").forEach((b) => (b.onclick = () => sheet.showModal()));
  $("#shut").onclick = () => sheet.close(); sheet.onclick = (e) => e.target === sheet && sheet.close(); $("#share").onclick = () => share(w.invMsg(p.title, link(code))); $("#out").onclick = () => go();
  const time = new Intl.DateTimeFormat(lang, { timeZone: p.tz, hour: "numeric", minute: "2-digit" }), mine = () => p.mine;
  const unsent = () => waiting.filter((x) => !mine().some((m) => m.id === x.id)), left = () => p.shots - mine().length - unsent().length;
  // ---- the party screen
  const ask = () => { const others = (p.cast || []).filter((x) => x.id !== p.me.id), box = $(".ask"), q = w.asks.findIndex((_, i) => p.votes?.[i] == null && !skip.has(i));
    const html = others.length < 2 ? `<p>${w.voteWait}</p>` : q < 0 ? `<p>${w.voted}</p>` : `<small>${w.likely}</small><h2>${w.asks[q]}</h2><div class="names">${others.map((x) => `<button data-v="${x.id}">${esc(x.name)}</button>`).join("")}</div>`;
    if (box.dataset.h === html) return; box.dataset.h = html; box.innerHTML = html;
    box.querySelectorAll("[data-v]").forEach((b) => (b.onclick = () => busy(b, async () => { await call("vote", { ...auth(code), q, target: b.dataset.v }); p.votes = { ...p.votes, [q]: b.dataset.v }; buzz(15); ask(); if (!calm) box.animate([{ transform: "rotate(-2deg) scale(.96)" }, { transform: "none" }], { duration: 260, easing: "ease-out" }); }))); };
  const line = (x) => w.did(x.me ? w.you : x.by, x);
  const paint = () => {
    $(".shutter span").textContent = Math.max(0, left()); $(".shutter").disabled = left() <= 0;
    const rows = [...mine(), ...unsent().map((x) => ({ id: x.id, at: x.takenAt, dare: x.dare, wait: true }))].sort((a, b) => b.at - a.at);
    $(".shots").innerHTML = rows.map((r) => `<li><span><b>${time.format(r.at)}</b> <small>${r.gone ? w.gone : r.wait || waiting.some((x) => x.id === r.id) ? w.sending : w.saved}</small>${r.dare != null ? `<br><small>${esc(w.dares[r.dare] || "")}</small>` : ""}</span>${r.gone ? "" : `<button data-del="${r.id}">${w.del}</button>`}</li>`).join("") || `<li><small>${w.mineNone}</small></li>`;
    $(".cast").innerHTML = (p.cast || []).map((x) => `<li>${esc(x.name)} <b>${x.n}</b></li>`).join("");
    $(".feed").innerHTML = (p.feed || []).map((x) => `<li${x.dare != null || x.wild ? ' class="hot"' : ""}><span>${esc(line(x))}${x.dare != null ? `<small>${esc(w.dares[x.dare] || "")}</small>` : ""}</span><time>${time.format(x.at)}</time></li>`).join("") || `<li>${w.quiet}</li>`;
    ask(); drawDare();
  };
  const drawDare = () => { const b = $(".do"); b.firstChild.textContent = onDare ? w.dareOn : w.dare; b.lastChild.textContent = w.dares[dare]; b.classList.toggle("on", onDare); b.setAttribute("aria-pressed", onDare); };
  $(".do").onclick = () => { onDare = !onDare; drawDare(); }; $(".other").onclick = () => { dare = (dare + 1 + Math.floor(Math.random() * (w.dares.length - 1))) % w.dares.length; onDare = false; drawDare(); };
  $(".shots").onclick = (e) => { const b = e.target.closest("[data-del]"); if (!b) return; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = w.sure; return; }
    busy(b, async () => { const id = b.dataset.del; if (mine().some((m) => m.id === id)) await call("remove", { ...auth(code), clipId: id }); await Q.del(id); await sync(); }); };
  let last = 0; const sync = async () => { last = Date.now(); waiting = (await Q.all().catch(() => [])).filter((x) => x.code === code); try { const n = await call("info", auth(code)); if (n.revealAt !== p.revealAt) tellApp({ t: "party", code, title: p.title, at: n.revealAt }); Object.assign(p, { mine: n.mine, guests: n.guests, revealAt: n.revealAt, cast: n.cast, feed: n.feed, votes: { ...n.votes } }); } catch {} if ($(".deck") !== deck) return; paint();
    const fresh = (p.feed || []).filter((x) => !seen.has(x.id)); fresh.forEach((x) => seen.add(x.id)); const x = fresh.find((y) => !y.me); if (x) { const k = $(".tick"); k.textContent = line(x); if (!calm) k.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none", offset: 0.06 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], 6000).onfinish = () => (k.textContent = ""); else setTimeout(() => (k.textContent = ""), 6000); } };
  // Ask the server often while someone is looking at the party, rarely otherwise, never with the phone put away.
  const poll = () => { if (!document.hidden && Date.now() - last > (where === 0 ? 12e3 : 4e4)) sync(); }; deck.onscroll = () => { const n = Math.round(deck.scrollLeft / deck.clientWidth); if (n !== where) { where = n; if (n === 0) poll(); } };
  const flush = () => Q.flush(call, sync).catch(() => {});
  const tick = () => { const ms = p.revealAt - Date.now() - skew; if (ms <= 0) return route(); const h = Math.floor(ms / 36e5), z = (n) => String(n).padStart(2, 0), s = `${h}:${z(Math.floor(ms / 6e4) % 60)}:${z(Math.floor(ms / 1e3) % 60)}`; $(".cd").textContent = `${s} ${w.until}`; $(".cd2").textContent = s; };
  // ---- the camera
  const wake = async () => { try { if (!eye.on) await eye.open(); $(".gate")?.remove(); lamp(); return true; } catch (x) { console.warn(x); const y = $("#why"); if (y) y.textContent = w.camNo; else toast(w.camNo); return false; } };
  $("#open").onclick = (e) => busy(e.currentTarget, wake); $("[data-cam]").onclick = (e) => busy(e.currentTarget, async () => { to(1); await wake(); });
  const lamp = () => { const b = $("#bolt"); b.hidden = eye.facing === "environment" && !eye.torch; b.setAttribute("aria-pressed", flash); };
  $("#bolt").onclick = () => { flash = !flash; lamp(); if (rec) glow(flash); };
  const glow = (on, full) => { if (eye.facing === "user") { pane.classList.toggle("lit", on); pane.classList.toggle("full", !!(on && full)); } else { pane.classList.remove("lit", "full"); eye.light(on); } };
  const flip = async () => { if (rec) glow(false); try { await eye.flip(); } catch (e) { console.warn(e); toast(w.camNo); } zoomed(); lamp(); if (rec && flash) glow(true); };
  $("#flip").onclick = flip; const zoomed = () => { const b = $(".zoom"), z = eye.zoom; b.hidden = z < 1.05; b.textContent = `${z.toFixed(1)}×`; }; $(".zoom").onclick = () => { eye.setZoom(1); zoomed(); };
  // Pinch to zoom, double tap to switch cameras. Both work while filming.
  const pts = new Map(); let gap = 0, base = 1, tapAt = 0, tapX = 0, tapY = 0, pinched = false;
  view.onpointerdown = (e) => { pts.set(e.pointerId, e); if (pts.size === 2) { const [a, b] = [...pts.values()]; gap = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); base = eye.zoom; pinched = true; } else pinched = false; tapX = e.clientX; tapY = e.clientY; };
  view.onpointermove = (e) => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e); if (pts.size === 2) { const [a, b] = [...pts.values()]; eye.setZoom((base * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)) / gap); zoomed(); } };
  view.onpointerup = (e) => { pts.delete(e.pointerId); if (pinched || Math.hypot(e.clientX - tapX, e.clientY - tapY) > 24) return; const n = performance.now(); if (n - tapAt < 320) { tapAt = 0; flip(); } else tapAt = n; }; view.onpointercancel = (e) => pts.delete(e.pointerId);
  view.onwheel = (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); eye.setZoom(eye.zoom * Math.exp(-e.deltaY / 400)); zoomed(); } };
  const keep = async (x) => { const d = onDare ? dare : null; await Q.put({ id: crypto.randomUUID(), code, guestKey: S.parties[code].key, dare: d, ...x }); if (onDare) $(".other").click(); waiting = (await Q.all()).filter((y) => y.code === code); $(".hint").textContent = w.tips[tip++ % w.tips.length]; paint(); toast(left() > 0 ? w.locked : w.none); flush(); };
  const sh = $(".shutter"), ring = $(".ring"), foot = $(".camfoot"), wait = (ms) => new Promise((ok) => setTimeout(ok, ms)); let release = null;
  // Recording starts the instant you press. Let go quickly and it becomes a photo instead.
  const press = async () => {
    if (rec || left() <= 0) return; rec = true; const takenAt = Date.now() + skew; let up = false, wakeUp; const lifted = new Promise((ok) => (wakeUp = ok)); release = () => { up = true; wakeUp(); };
    let ear, meter, anim, tape;
    try {
      if (!eye.on) { if (!(await wake()) || up) return; }
      const type = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp8,opus", "video/webm"].find((x) => MediaRecorder.isTypeSupported(x)); tape = eye.tape();
      const r = new MediaRecorder(tape, { mimeType: type, videoBitsPerSecond: 3.2e6, audioBitsPerSecond: 96e3 }), parts = [], loud = [];
      r.ondataavailable = (e) => e.data.size && parts.push(e.data);
      const over = new Promise((ok, no) => { r.onstop = ok; r.onerror = no; }), t0 = performance.now(); r.start(); deck.style.overflowX = "hidden";
      await Promise.race([lifted, wait(TAP)]);
      if (up) {
        r.stop(); await over; if (flash) { glow(true, true); await wait(350); }
        const shot = eye.photo(), small = eye.still(24, 32); glow(false); sh.animate([{ transform: "scale(.88)" }, { transform: "none" }], 180); $(".glow").animate([{ opacity: 0.85 }, { opacity: 0 }], 200); buzz(15);
        const jpg = await new Promise((ok) => shot.toBlob(ok, "image/jpeg", 0.86)); if (!jpg) throw { code: "x" };
        return await keep({ takenAt, mime: "image/jpeg", dur: 0, peak: 0, wild: 30, tiny: small.toDataURL("image/jpeg", 0.7), bytes: await jpg.arrayBuffer() });
      }
      sh.classList.add("rec"); foot.classList.add("rolling"); $(".hint").textContent = w.tips[0]; if (flash) glow(true); buzz(30); anim = ring.animate([{ strokeDashoffset: 283 }, { strokeDashoffset: 0 }], { duration: MAX - TAP, fill: "forwards" });
      try { ear = new (window.AudioContext || window.webkitAudioContext)(); ear.resume?.(); const an = ear.createAnalyser(); an.fftSize = 1024; ear.createMediaStreamSource(new MediaStream([eye.mic])).connect(an); const d = new Uint8Array(1024), peek = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); peek.canvas.width = 24; peek.canvas.height = 32; let last;
        meter = setInterval(() => { an.getByteTimeDomainData(d); let e = 0; for (const v of d) e += (v - 128) ** 2; peek.drawImage(view, 0, 0, 24, 32); const px = peek.getImageData(0, 0, 24, 32).data; let mv = 0; if (last) for (let i = 1; i < px.length; i += 4) mv += Math.abs(px[i] - last[i]); last = px; loud.push([performance.now() - t0, Math.sqrt(e / 1024), mv / 768]); }, 100); } catch {}
      let tiny = null; try { tiny = eye.still(24, 32).toDataURL("image/jpeg", 0.7); } catch {}
      await Promise.race([lifted, wait(MAX - TAP)]);
      const dur = Math.round(performance.now() - t0); r.stop(); await over;
      const { peak, wild } = wildest(loud, dur);
      const blob = new Blob(parts, { type: type.split(";")[0] }); if (!blob.size) throw { code: "x" };
      await keep({ takenAt, mime: blob.type, dur, peak, wild, tiny, bytes: await blob.arrayBuffer() });
    } catch (e) { oops(e); } finally { rec = locked = false; release = null; clearInterval(meter); ear?.close(); anim?.cancel(); if (view.captureStream) tape?.getVideoTracks().forEach((t) => t.stop()); sh.classList.remove("rec"); foot.classList.remove("rolling", "locked"); sh.style.transform = ""; deck.style.overflowX = ""; glow(false); eye.setZoom(1); zoomed(); }
  };
  // While filming: slide up to zoom, slide left onto the lock to let go of the button.
  let sx = 0, sy = 0, held = false;
  sh.onpointerdown = (e) => { if (e.button) return; e.preventDefault(); if (locked) return release?.(); try { sh.setPointerCapture(e.pointerId); } catch {} sx = e.clientX; sy = e.clientY; base = eye.zoom; held = true; press(); };
  sh.onpointermove = (e) => { if (!held || !rec || locked) return; const up = sy - e.clientY; if (Math.abs(up) > 18) { eye.setZoom(base * 2 ** ((up - 18 * Math.sign(up)) / 90)); zoomed(); }
    if (sh.classList.contains("rec")) { const dx = Math.min(0, e.clientX - sx); sh.style.transform = `translateX(${Math.max(-60, dx * 0.6)}px)`; if (dx < -80 && Math.abs(up) < 90) { locked = true; held = false; sh.style.transform = ""; foot.classList.add("locked"); buzz(30); } } };
  sh.onpointerup = sh.onpointercancel = () => { held = false; if (!locked) release?.(); }; sh.oncontextmenu = (e) => e.preventDefault();
  sh.onkeydown = (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); press(); } }; sh.onkeyup = (e) => { if (e.key === " " || e.key === "Enter") release?.(); };
  document.onvisibilitychange = () => { if (document.hidden) return release?.(); if ($(".deck") !== deck) return; poll(); if (!$(".gate") && !eye.on && !rec) wake(); };
  tellApp({ t: "party", code, title: p.title, at: p.revealAt }); paint(); tick(); sync(); flush(); timers.push(setInterval(tick, 1000), setInterval(poll, 3000), setInterval(flush, 8000));
}
async function morning(p) {
  await Q.flush(call).catch(() => {});
  const c = await call("cover", auth(p.code)), time = c.latest && new Intl.DateTimeFormat(lang, { timeZone: c.tz, hour: "numeric", minute: "2-digit" }).format(c.latest);
  if (!c.clips) { show(`<div class="page">${bar()}<h1 class="hero">${w.nothing}</h1><button class="btn">${w.back}</button></div>`, 1); $(".btn").onclick = () => go(); return; }
  const names = c.cast.slice(0, 2).join(", ");
  show(`<div class="page">${bar(`<button class="lang">${w.back}</button>`)}<div class="poster">${c.tiny ? `<img src="${esc(c.tiny)}" alt="">` : ""}<h1>${esc(c.title)}</h1><p>${esc(w.starring(names, c.guests - Math.min(2, c.cast.length)))}</p><p class="late">${esc(w.facts(c.clips, time))}</p>${c.top ? `<p>${esc(w.top(c.top.name, c.top.n))}</p>` : ""}</div>
  <button class="btn" id="un">${c.unlocked || c.free ? w.watch : w.unlock(COST.one)}</button><p class="fine" style="text-align:center">${c.unlocked ? "" : c.free ? (inApp ? "" : w.freeNote(COST.one)) : w.unlockNote}</p><p class="fine" style="text-align:center"><b>${w.goneOn(new Intl.DateTimeFormat(lang, { timeZone: c.tz, month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }).format(c.goneAt))}</b></p><button class="link" id="tell">${w.tell}</button></div>`, 1);
  $(".lang").onclick = () => go(); $("#tell").onclick = () => share(w.tellMsg(c.title, link(p.code)));
  $("#un").onclick = (e) => busy(e.currentTarget, async () => { const r = await call("unlock", auth(p.code)); if (!r.unlocked) return toast(w.soonPay); await watch(p); });
}
async function watch(p) {
  const m = await call("movie", auth(p.code)); if (!m.clips.length) return morning(p);
  show(`<div class="stage"><canvas></canvas><button class="btn" id="play" style="position:absolute;width:auto;min-width:220px" disabled>${w.loading(0, m.clips.length)}</button><div class="ctl"><button class="pill" id="done">${w.done}</button><button class="pill" id="flag" hidden>${w.flag}</button><button class="pill" id="take" hidden>${w.take}</button><button class="pill" id="save" hidden></button></div></div>`);
  const b = $("#play"), save = $("#save"), take = $("#take"), cv = $("canvas"); let now = null, asking = false; $("#done").onclick = () => morning(p).catch(oops);
  m.lang = lang; const pl = await makePlayer(cv, m, w, (a, n) => (b.textContent = w.loading(a, n))); if ($("canvas") !== cv) return pl.close(); player = pl; window.__player = pl;
  b.disabled = false; b.textContent = w.play; b.onclick = () => { b.hidden = true; save.hidden = true; asking = false; pl.play(); };
  const flag = $("#flag"); flag.onclick = () => { if (now) location.href = `mailto:info@hndrxtech.com?subject=${encodeURIComponent(`${w.flag}: ${p.code}`)}&body=${encodeURIComponent(w.flagMsg(p.code, now.id))}`; };
  pl.onClip = (c) => { now = c; take.hidden = flag.hidden = !c; take.textContent = w.take; }; pl.onEnd = () => { b.hidden = false; b.textContent = w.again; take.hidden = flag.hidden = true; if (!pl.file) { save.hidden = false; save.disabled = true; save.textContent = w.preparing; } };
  pl.onFile = () => { save.hidden = false; save.disabled = false; save.textContent = w.save; };
  cv.onclick = () => { if (asking) { asking = false; take.textContent = w.take; pl.resume(); } };
  take.onclick = async () => { if (!now) return; if (!asking) { asking = true; await pl.pause(); take.textContent = w.takeSure; return; } busy(take, async () => { await call("remove", { ...auth(p.code), clipId: now.id }); await watch(p); }); };
  save.onclick = async () => {
    if (inApp) { save.disabled = true; const f = pl.file, size = 6e5; window.fromApp = (r) => { save.disabled = false; toast(r.text); }; tellApp({ t: "save-start", mp4: f.type.includes("mp4") });
      for (let i = 0; i < f.size; i += size) { const b = new Uint8Array(await f.slice(i, i + size).arrayBuffer()); let s = ""; for (let k = 0; k < b.length; k += 32768) s += String.fromCharCode(...b.subarray(k, k + 32768)); tellApp({ t: "save-part", data: btoa(s) }); await new Promise((ok) => setTimeout(ok, 0)); }
      return tellApp({ t: "save-end" }); }
    if (navigator.canShare?.({ files: [pl.file] })) try { return await navigator.share({ files: [pl.file] }); } catch (e) { if (e.name === "AbortError") return; } const a = document.createElement("a"); a.href = URL.createObjectURL(pl.file); a.download = pl.file.name; a.click(); };
}
async function route() {
  const c = at; if (!c) return home();
  try { const p = await call("info", S.parties[c] ? auth(c) : { code: c }); if (!S.parties[c]) { if (p.revealed) throw { code: "over" }; return join(p); } return await (p.revealed ? morning(p) : party(p)); }
  catch (e) { oops(e); if (e.code === "net" || e.code === "server") { show(`<div class="page">${bar()}<h1 class="hero">${w.err[e.code]}</h1><button class="btn">OK</button></div>`); $(".btn").onclick = route; } else { at = null; try { history.replaceState(null, "", location.pathname); } catch {} home(); } }
}
onpopstate = () => { at = fromUrl(); route(); }; addEventListener("online", () => Q.flush(call).catch(() => {}));
addEventListener("demo-noon", route);
route();
