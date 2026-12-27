import { W, promptOf } from "./words.js?v=1798330360"; import { STICKER } from "./stickers.js?v=1798330360"; import { API, API_KEY } from "./config.js?v=1798330360"; import qrcode from "./qrcode.js?v=1798330360"; import * as Q from "./queue.js?v=1798330360"; import { makePlayer, makeKit } from "./movie.js?v=1798330360"; import { wildest } from "./wild.js?v=1798330360"; import { makeCamera } from "./camera.js?v=1798330360"; import { makeJam } from "./jam.js?v=1798330360";
// Browsers can hold on to an old copy for ten minutes. If there's a newer one, load it, once, and never in the middle of a party.
const fresh = async () => { const mine = new URL(import.meta.url).searchParams.get("v"); if (!mine || new URLSearchParams(location.search).has("p")) return; try { const v = (await (await fetch("v.txt?" + Date.now(), { cache: "no-store" })).text()).trim(); if (/^\d+$/.test(v) && +v > +mine && sessionStorage.getItem("ln-v") !== v) { sessionStorage.setItem("ln-v", v); await fetch(location.pathname, { cache: "reload" }); location.reload(); } } catch {} }; fresh(); document.addEventListener("visibilitychange", () => { if (!document.hidden && document.querySelector(".night")) fresh(); });
const app = document.getElementById("app"), MAX = 10000, TAP = 260;
const store = { get() { try { return JSON.parse(localStorage.ln) || {}; } catch { return mem; } }, set(x) { mem = x; try { localStorage.ln = JSON.stringify(x); } catch {} } }; let mem = {};
let S = { device: crypto.randomUUID(), parties: {}, ...store.get() }; store.set(S);
// Language follows the phone, every visit, unless someone taps the other language. Prices follow the country.
const phone = () => (navigator.languages?.length ? navigator.languages : [navigator.language || "en"]).map((l) => l.slice(0, 2).toLowerCase()).find((l) => W[l]) || "en";
const MX = /^America\/(Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ciudad_Juarez|Ojinaga|Mazatlan|Bahia_Banderas|Hermosillo|Tijuana|Ensenada|Santa_Isabel)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone), COST = MX ? { one: "$99 MXN", plan: "$199 MXN" } : { one: "$4.99", plan: "$9.99" };
const cash = (s) => s.replace(/\$(4\.99|99)(?![\d.])/g, () => COST.one).replace(/\$(9\.99|199)(?![\d.])/g, () => COST.plan); for (const l in W) { W[l].price = cash(W[l].price); W[l].plans = W[l].plans.map((r) => r.map(cash)); }
// The front page is the cartoon party; ?look=2 shows the 3D balloon room it replaced
const look = +(new URLSearchParams(location.search).get("look") || 1);
// Nothing says what anything costs until this is true. Turn it on together with PAYMENTS_ON on the server
const CHARGING = false;
let lang = S.pick || phone(), w = W[lang], timers = [], cam, player;
const setLang = (l) => { lang = l; w = W[l]; document.documentElement.lang = l; document.title = w.brand; };
setLang(lang);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const $ = (q) => app.querySelector(q);
async function call(action, body = {}) {
  let r; try { r = await fetch(API, { method: "POST", headers: { "content-type": "application/json", ...(API_KEY && { apikey: API_KEY }) }, body: JSON.stringify({ action, ...body }) }); } catch { throw { code: "net" }; }
  const j = await r.json().catch(() => ({ error: "server" })); if (!r.ok) throw { code: j.error || "server" }; return j;
}
let tt; const note = document.getElementById("toast"), toast = (m) => { const t = note; (document.querySelector("dialog[open]") || document.body).append(t); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2600); };
const AVATAR = API.replace(/api$/, "") + "avatar/";
const oops = (e) => { if (e?.code === "signed_out" && S.session) { delete S.session; delete S.me; store.set(S); route(); } if (!e?.code) console.error(e); toast(w.err[e?.code] || w.err.x); };
const link = (c) => `${location.origin}${location.pathname}?p=${c}`;
const auth = (c) => ({ code: c, guestKey: S.parties[c]?.key });
const show = (html, am) => { timers.forEach(clearInterval); timers = []; cam?.close(); cam = null; player?.close(); player = null; stage?.dispose(); stage = null; jam?.close(); jam = null; document.body.classList.toggle("am", !!am); app.innerHTML = html; scrollTo(0, 0); };
// The same header everywhere: way back or you on the left, where you are in the middle
const head = (left, title, right = "") => `<header class="hd">${left || "<span></span>"}<div>${title}</div>${right || "<span></span>"}</header>`;
const bar = (right = "") => `<div class="top"><img class="brand" src="img/logo-${lang}-s.webp" alt="${w.brand}">${right}</div>`;
const busy = async (b, f) => { b.disabled = true; try { await f(); } catch (e) { oops(e); } finally { b.disabled = false; } };
const fromUrl = () => new URLSearchParams(location.search).get("p")?.toUpperCase(); let at = fromUrl(), cold = true, jump = 0;
const go = (c) => { at = c; try { history.pushState(null, "", c ? `?p=${c}` : location.pathname); } catch {} route(); };
// Inside the iPhone/Android app: the app shares, vibrates, saves to Photos and sets the "movie is ready" alert.
const inApp = !!window.ReactNativeWebView, tellApp = (m) => { if (inApp) window.ReactNativeWebView.postMessage(JSON.stringify(m)); return inApp; }, buzz = (n) => tellApp({ t: "buzz", big: n > 20 }) || navigator.vibrate?.(n); if (inApp) document.documentElement.classList.add("app");
const hears = {}; window.fromApp = (m) => { if (m.signin) hears.signin?.(m.signin); else if (m.push) hears.push?.(m.push); else hears.save?.(m); };
const share = async (text) => { if (tellApp({ t: "share", text })) return; if (navigator.share) try { return await navigator.share({ text }); } catch (e) { if (e.name === "AbortError") return; } try { await navigator.clipboard.writeText(text); toast(w.copied); } catch { toast(text); } };

let stage, jam;
const loud = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path class="waves" d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/><path class="cross" d="m16 9.5 5 5M21 9.5l-5 5"/></svg>`;
const face = (me, size = 40) => `<span class="face" style="--s:${size}px">${me?.photo ? `<img src="${esc(me.photo)}" alt="">` : esc((me?.name || "?")[0].toUpperCase())}</span>`;
// Everyone needs an account to film. On the website Apple's and Google's own buttons sit on the page.
const GOOGLE_ID = "442025827707-kb60j4rm9jv1d5b51uipvqmr51kdqrul.apps.googleusercontent.com", APPLE_ID = "com.hndrxtech.lastnight.web";
const script = (src) => new Promise((ok, no) => { if (document.querySelector(`script[src="${src}"]`)?.dataset.on) return ok(); const s = document.createElement("script"); s.src = src; s.onload = () => { s.dataset.on = 1; ok(); }; s.onerror = () => { s.remove(); no({ code: "net" }); }; document.head.append(s); });
const sha = async (x) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(x)))].map((b) => b.toString(16).padStart(2, "0")).join("");
let next; // what they were doing when we asked for an account: "join", "create" or nothing
function account(p, what) {
  if (S.session && S.me) return true; next = what; if (S.session) return setup(), false;
  const odd = /Instagram|FBAN|FBAV|TikTok|musical_ly|Bytedance|Snapchat|Line\//i.test(navigator.userAgent); // Google won't sign anyone in inside these apps, and the camera is blocked there too
  show(`<div class="page invited sign">${bar(`<button class="lang">${w.back}</button>`)}<h1>${p ? esc(p.title) : w.start}</h1><p class="lede">${odd ? w.odd : w.signWhy}</p>${odd ? `<button class="btn" id="cp">${w.cpl}</button>` : `<div class="keys">${APPLE_ID ? `<button type="button" class="apple"><svg viewBox="0 0 24 24" width="20" aria-hidden="true"><path fill="currentColor" d="M17.05 12.54c-.03-2.6 2.12-3.85 2.22-3.91-1.21-1.77-3.1-2.01-3.77-2.04-1.6-.16-3.13.94-3.94.94-.82 0-2.07-.92-3.4-.9-1.75.03-3.37 1.02-4.27 2.59-1.82 3.16-.47 7.84 1.31 10.4.87 1.26 1.9 2.67 3.26 2.62 1.31-.05 1.8-.85 3.39-.85 1.58 0 2.03.85 3.41.82 1.41-.02 2.3-1.28 3.16-2.55 1-1.46 1.41-2.88 1.43-2.95-.03-.01-2.75-1.05-2.8-4.17ZM14.45 4.9c.72-.87 1.21-2.09 1.08-3.3-1.04.04-2.3.69-3.05 1.57-.67.77-1.26 2.01-1.1 3.2 1.16.09 2.35-.59 3.07-1.47Z"/></svg>${w.apple}</button>` : ""}<div class="goog"></div></div>`}<p class="fine" style="text-align:center">${w.terms} <a href="privacy.html#${lang}" target="_blank">${w.rules}</a></p></div>`);
  $(".lang").onclick = () => (p ? join(p) : home()); if (odd) { $("#cp").onclick = async () => { try { await navigator.clipboard.writeText(location.href); toast(w.copied); } catch { toast(location.href); } }; return false; }
  const got = async (x) => { try { const r = await call("signin", x); S.session = r.session; S.me = r.me; S.hint = x.name || S.name || ""; store.set(S); route(); } catch (e) { oops(e); } };
  const box = $(".goog"); script("https://accounts.google.com/gsi/client").then(() => { if ($(".goog") !== box) return; google.accounts.id.initialize({ client_id: GOOGLE_ID, callback: (r) => { let name = ""; try { name = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(r.credential.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)))).given_name || ""; } catch {} got({ provider: "google", token: r.credential, name }); }, ux_mode: "popup", use_fedcm_for_button: true }); google.accounts.id.renderButton(box, { theme: "outline", size: "large", shape: "pill", text: "continue_with", width: Math.min(400, box.clientWidth), locale: lang }); }).catch(oops);
  if (!APPLE_ID) return false;
  const apple = $(".apple"), nonce = crypto.randomUUID() + crypto.randomUUID(); apple.disabled = true; // the popup only opens if nothing is awaited between the tap and signIn()
  Promise.all([script(`https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/${lang === "es" ? "es_MX" : "en_US"}/appleid.auth.js`), sha(nonce)]).then(([, n]) => { AppleID.auth.init({ clientId: APPLE_ID, scope: "name", redirectURI: "https://hndrxtech.com/lastnight/", nonce: n, usePopup: true }); apple.disabled = false; }).catch(oops);
  apple.onclick = () => AppleID.auth.signIn().then((r) => got({ provider: "apple", token: r.authorization.id_token, nonce, name: r.user?.name?.firstName || "" })).catch((e) => { if (!/popup_closed|user_cancel|cancelled/i.test(e?.error || "")) { console.warn(e); toast(w.err.signin); } });
  return false;
}
// The app asks who you are first. The phone itself draws the Apple and Google buttons over the empty space at the bottom.
function enter() {
  show(`<section class="night enter"><canvas aria-hidden="true"></canvas><div class="over">${bar(`<button class="lang">${w.other}</button>`)}<h1><img src="img/logo-${lang}.webp" alt="${w.brand}"><span>${w.hero}</span></h1><p class="terms">${w.terms} <a href="privacy.html#${lang}">${w.rules}</a><br><button class="code">${w.review}</button></p></div></section>`);
  $(".code").onclick = () => { tellApp({ t: "auth", show: false }); show(`<div class="page">${bar(`<button class="lang">${w.back}</button>`)}<h1>${w.review}</h1><form class="page" style="padding:0"><label>${w.reviewL}<input name="c" type="text" autocomplete="off" autocapitalize="characters" required></label><button class="btn">${w.reviewGo}</button></form></div>`); $(".lang").onclick = enter; $("form").onsubmit = (e) => { e.preventDefault(); const v = e.target.c.value.trim().toUpperCase(); busy($(".btn"), async () => { const r = await call("signin", { provider: "review", token: v }); S.session = r.session; S.me = r.me; store.set(S); route(); }); }; };
  $(".lang").onclick = () => { setLang((S.pick = lang === "en" ? "es" : "en")); store.set(S); enter(); }; const cv = $("canvas"); $(".night").classList.add("on");
  import("./toon.js?v=1798330360").then(async (m) => { await m.load(lang); if ($("canvas") !== cv) return; m.rest(lang); stage = m.mount(cv, { lang, below: () => $("h1 span").getBoundingClientRect().bottom - cv.getBoundingClientRect().top }); let a = 0; timers.push(setInterval(() => stage?.act((a = (a + 1) % 3)), 3600)); }).catch(console.warn);
  hears.signin = async (x) => { tellApp({ t: "auth", show: false }); try { const r = await call("signin", x); S.session = r.session; S.me = r.me; S.hint = x.name || ""; store.set(S); route(); } catch (e) { oops(e); tellApp({ t: "auth", show: true, lang }); } };
  tellApp({ t: "auth", show: true, lang });
}
function setup(edit) {
  const me = S.me || {}; let photo;
  show(`<form class="page setup">${bar(edit ? `<button type="button" class="lang" id="bk">${w.back}</button>` : "")}<h1 style="font-size:40px">${edit ? w.edit : w.profT}</h1>
  <label class="pic">${face(me, 128)}<input type="file" accept="image/*"><b>${w.addPic}</b></label>
  <label class="f">${w.yname}<input type="text" name="name" maxlength="24" autocomplete="name" value="${esc(me.name || S.hint || "")}"></label>
  <label class="f">${w.username}<input type="text" name="user" maxlength="20" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="off" value="${esc(me.username || "")}"></label>
  ${edit ? "" : `<label class="f">${w.bday}<input type="date" name="bday" max="${new Date().toISOString().slice(0, 10)}"></label><p class="fine">${w.bdayWhy}</p>`}<button class="btn push">${w.save2}</button></form>`);
  if (edit) $("#bk").onclick = profile;
  $("input[type=file]").onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { const im = new Image(); im.src = URL.createObjectURL(f); await im.decode(); const c = document.createElement("canvas"), k = Math.max(192 / im.naturalWidth, 192 / im.naturalHeight), a = im.naturalWidth * k, b = im.naturalHeight * k; c.width = c.height = 192; c.getContext("2d").drawImage(im, (192 - a) / 2, (192 - b) / 2, a, b); let q = 0.85; do { photo = c.toDataURL("image/jpeg", q); q -= 0.15; } while (photo.length > 23000 && q > 0.2); $(".pic .face").innerHTML = `<img src="${photo}" alt="">`; URL.revokeObjectURL(im.src); } catch { toast(w.err.x); } };
  $("form").onsubmit = (e) => { e.preventDefault(); const f = e.target; busy($(".btn"), async () => {
    let adult = edit; if (!edit) { if (!f.bday.value) throw { code: "adult" }; const [y, m, d] = f.bday.value.split("-").map(Number); adult = new Date(y + 18, m - 1, d) <= new Date(); if (!adult) throw { code: "adult" }; }
    S.me = (await call("profile", { session: S.session, name: f.name.value, username: f.user.value, adult, photo })).me; store.set(S); edit ? profile() : route(); }); };
}
async function profile() {
  const a = await call("account", { session: S.session }).catch((e) => { oops(e); return null; }); if (!a) return; S.me = a.me; store.set(S);
  show(`<div class="page prof">${head(`<button class="round" id="bk" aria-label="${w.back}">${backIcon}</button>`, `<b>${w.prof}</b>`)}<div class="who">${face(a.me, 136)}<h1>${esc(a.me.name)}</h1><p>@${esc(a.me.username)}</p></div><ul class="stats">${[a.shots, a.hosted, a.joined].map((n, i) => `<li><b>${n}</b>${w.st[i]}</li>`).join("")}</ul>
  <ul class="plist">${a.parties.map((p) => `<li>${partyCard(p.code, p.title, p.reveal)}</li>`).join("")}</ul>
  <button class="btn alt" id="ed">${w.edit}</button><div class="two"><button class="link" id="lg">${w.other}</button><button class="link" id="so">${w.outT}</button><button class="link" id="del">${w.delT}</button></div></div>`);
  $("#bk").onclick = () => go(at || undefined); $("#ed").onclick = () => setup(true); $("#lg").onclick = () => { setLang((S.pick = lang === "en" ? "es" : "en")); store.set(S); profile(); }; app.querySelectorAll("[data-c]").forEach((b) => (b.onclick = () => { const p = a.parties.find((x) => x.code === b.dataset.c); S.parties[p.code] ??= { key: S.session, title: p.title, reveal: p.reveal }; store.set(S); go(p.code); }));
  a.parties.forEach((p) => fill(p.code, { key: S.session }, [...app.querySelectorAll(`[data-c="${p.code}"]`)]));
  const leave = () => { hub.asked = false; hub.x = 0; S = { device: crypto.randomUUID(), parties: {}, ...(S.pick && { pick: S.pick }) }; store.set(S); tellApp({ t: "signout" }); at = null; route(); };
  $("#so").onclick = (e) => busy(e.currentTarget, async () => { await call("signout", { session: S.session }); leave(); });
  $("#del").onclick = (e) => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = w.delSure; return; } busy(b, async () => { await call("forget", { session: S.session }); leave(); }); };
}
const ago = (t) => { const ms = t - Date.now(); return ms > 0 ? w.inHours(Math.ceil(ms / 36e5)) : w.ready; };
const partyCard = (c, title, t) => `<button class="pcard${t > Date.now() ? "" : " hot"}" data-c="${esc(c)}"><span><b>${esc(title)}</b><small class="when">${ago(t)}</small><small class="crew"></small></span><i>${t > Date.now() ? w.openP : w.watchP}</i></button>`;
const fill = async (c, p, boxes) => { let n; try { n = await call("info", { code: c, guestKey: p.key }); } catch (e) { if (e.code !== "no_party") return; delete S.parties[c]; store.set(S); return boxes.forEach((b) => (b.closest("li") || b).remove()); } // a host can move the time, so ask again; erased parties leave the list
  p.reveal = n.revealAt; store.set(S); const left = n.shots - (n.mine?.length || 0); boxes.forEach((b) => { const on = n.revealAt > Date.now(); b.classList.toggle("hot", !on); b.querySelector(".when").textContent = ago(n.revealAt); b.querySelector("i").textContent = on ? w.openP : w.watchP; b.querySelector(".crew").textContent = on ? `${w.people(n.guests)}. ${left > 0 ? w.left(left) : w.noLeft}.` : `${w.people(n.guests)}.`; }); };
// Signed in: your parties, big, one swipe apart. The cartoon is only for people who haven't come in yet.
const LOOKS = ["tod", "hunt", "never", "act", "potato"], lookOf = (c) => LOOKS[[...c].reduce((a, x) => a + x.charCodeAt(0), 0) % 5];
const alive = () => Object.entries(S.parties).filter(([, p]) => p.reveal > Date.now()).sort((a, b) => (b[0] === S.last) - (a[0] === S.last) || a[1].reveal - b[1].reveal)[0]?.[0];
const nav = (on) => `<nav class="tabs">${[['data-to="0" data-n="0"', homeIcon], ['data-to="1" data-n="1"', roomIcon], ['data-n="2" id="tcam"', camIcon], ["data-game", dieIcon], ['data-to="3" data-n="3"', listIcon]].map(([a, i], k) => `<button ${a}${on === k ? ' class="on"' : ""}>${i}<span>${w.tabs[k]}</span></button>`).join("")}</nav>`;
function hub(box, here, open) { const again = () => hub(box, here, open), $ = (q) => (box || app).querySelector(q), all = (q) => (box || app).querySelectorAll(q);
  const mine = Object.entries(S.parties).filter(([, p]) => p.reveal > Date.now() - 2 * 864e5).sort((a, b) => Math.abs(a[1].reveal - Date.now()) - Math.abs(b[1].reveal - Date.now())), many = mine.length > 1;
  // A list, like the chats in any messenger: who, what's happening, and a camera that takes you straight in
  const row = ([c, p]) => { const on = p.reveal > Date.now(), k = on ? lookOf(c) : "ready"; return `<button class="tkt" data-c="${esc(c)}"><span class="ic g-${k}">${STICKER[on ? k : "film"]}</span><span class="tx"><strong>${esc(p.title)}</strong><b class="cd" data-t="${p.reveal}"></b><small class="crew">&nbsp;</small></span>${on ? `<i class="snapto" role="button" aria-label="${w.open}">${camIcon2}</i>` : `<i class="see">${w.watchP}</i>`}</button>`; };
  const html = `<div class="page hub">${head(`<button class="me" id="me" aria-label="${w.prof}">${face(S.me, 44)}</button>`, `<b>${mine.length ? w.yours : w.noP}</b>`)}
  <div class="reel">${mine.map(row).join("")}${mine.length < 2 ? `<ul class="steps">${["cam", "lock", "film"].map((k, i) => `<li>${STICKER[k]}<span>${i === 2 ? w.noon3 : w.steps[i]}</span></li>`).join("")}</ul>` : ""}</div>
  <div class="acts"><div class="row"><button class="btn" data-new>${w.start}</button><button class="btn alt" id="code">${w.have}</button></div><a class="fine" href="privacy.html#${lang}">${w.rules}</a></div></div>`;
  if (box) box.innerHTML = html; else show(alive() ? `<div class="deck"><section class="pane">${html}</section></div>${nav(0)}` : html);
  $("#me").onclick = profile; $("[data-new]").onclick = create; $("#code").onclick = askCode; all("[data-c]").forEach((b) => (b.onclick = () => (b.dataset.c === here ? open() : (b.classList.add("going"), go(b.dataset.c))))); all(".snapto").forEach((x) => (x.onclick = (e) => { e.stopPropagation(); const c = x.closest("[data-c]").dataset.c; if (c === here) return open(2); jump = 2; x.closest(".tkt").classList.add("going"); go(c); }));
  const tick = () => all(".tkt .cd").forEach((b) => { const s = Math.ceil((b.dataset.t - Date.now()) / 1000), z = (x) => String(x).padStart(2, 0); b.textContent = s <= 0 ? w.ready : s < 172800 ? `${Math.floor(s / 3600)}:${z(Math.floor(s / 60) % 60)}:${z(s % 60)} ${w.until}` : w.inHours(Math.ceil(s / 3600)); }); tick(); if (box) { clearInterval(hub.t); } timers.push((hub.t = setInterval(tick, 1000)));
  const reel = $(".reel"); if (reel) { reel.scrollTop = hub.x || 0; reel.onscroll = () => (hub.x = reel.scrollTop); }
  mine.slice(0, 12).forEach(async ([c, p]) => { let n; try { n = await call("info", { code: c, guestKey: p.key }); } catch (e) { if (e.code === "no_party" || e.code === "not_guest") { delete S.parties[c]; store.set(S); if ($(`.tkt[data-c="${c}"]`)) again(); } return; }
    const b = $(`.tkt[data-c="${c}"]`); if (!b) return; if (n.revealAt !== p.reveal) { p.reveal = n.revealAt; store.set(S); b.querySelector(".cd").dataset.t = n.revealAt; } const left = n.shots - (n.mine || []).filter((x) => !(x.dare >= 100)).length;
    b.querySelector(".crew").textContent = `${w.people(n.guests)}${n.revealAt > Date.now() ? `, ${(left > 0 ? w.left(left) : w.noLeft).toLowerCase()}` : ""}`; });
  // Parties joined on another phone show up here too
  if (!hub.asked) { hub.asked = true; call("account", { session: S.session }).then((a) => { let n = 0; for (const p of a.parties) if (!S.parties[p.code]) { S.parties[p.code] = { key: S.session, title: p.title, reveal: p.reveal }; n++; } if (n) { store.set(S); if ($(".hub")) again(); } }).catch(() => {}); }
}
function home() {
  if (S.me) { const c = alive(); hub(); if (!c) return; const deck = $(".deck");
    // The party is right there: Home becomes its first page, so you can swipe between the two
    app.querySelectorAll(".tabs button").forEach((b, k) => k && (b.onclick = () => go(c)));
    return call("info", auth(c)).then((p) => $(".deck") === deck && !p.revealed && party(p, 0)).catch(() => {}); }
  const mine = Object.entries(S.parties).filter(([, p]) => p.reveal > Date.now() - 7 * 864e5).sort((a, b) => Math.abs(a[1].reveal - Date.now()) - Math.abs(b[1].reveal - Date.now())); // the one happening closest to now goes first
  show(`<div class="land"><section class="night"><img class="still" src="img/${look === 1 ? "night" : "room"}.webp" alt=""><canvas aria-hidden="true"></canvas><div class="flash"></div>
  <div class="over">${bar(S.me ? `<button class="lang" id="me" aria-label="${w.prof}">${face(S.me, 42)}</button>` : `<button class="lang">${w.other}</button>`)}<h1><img src="img/logo-${lang}.webp" alt="${w.brand}"><span>${w.hero}</span></h1>
  <button class="vol" aria-label="${w.music}" aria-pressed="${!S.quiet}" hidden>${loud}</button><div class="proof" hidden></div>
  <div class="deckline"><div class="pile" aria-hidden="true"></div><button class="snap" aria-label="${w.snap}"><span></span></button><p class="clock"><b>${w.clocks[0]}</b><small>${w.snap}</small></p></div>
  <div class="go">${mine.length ? `<div class="reel${mine.length > 1 ? " many" : ""}">${mine.map(([c, p]) => partyCard(c, p.title, p.reveal)).join("")}</div>${mine.length > 1 ? `<div class="dots" aria-hidden="true">${mine.map(() => "<i></i>").join("")}</div>` : ""}` : ""}<button class="btn" data-new>${w.start}</button><div class="two"><button class="link" id="code">${w.have}</button>${mine.length > 3 ? `<button class="link" id="mine">${w.yours} <b>${mine.length}</b></button>` : ""}</div>${inApp ? `<a class="fine" style="text-align:center;padding:6px" href="privacy.html#${lang}">${w.rules}</a>` : ""}</div></div></section>
  <section class="how">${[0, 2, 3].map((k, i) => `<div><b class="stamp">${w.clocks[k]}</b><p>${w.how[i]}</p></div>`).join("")}</section>
  <section class="noonpart"><div class="prints"><img src="img/${look === 1 ? "p" : "a"}1.webp" width="480" height="600" loading="lazy" alt=""><img src="img/${look === 1 ? "p" : "a"}2.webp" width="480" height="600" loading="lazy" alt=""></div>
  <div class="cost"><h2>${CHARGING ? w.plansT : w.wildT}</h2><ul>${!CHARGING ? w.games.map(([k, n, d]) => `<li class="gcard g-${k}">${STICKER[k]}<span><b>${n}</b><small>${d}</small></span></li>`).join("") : w.plans.map(([n, c, d]) => `<li><span><b>${n}</b><small>${d}</small></span><strong>${c}</strong></li>`).join("")}</ul><p>${CHARGING ? w.small : w.wildP}</p><button class="btn" data-new>${w.start}</button><a href="privacy.html#${lang}">${w.rules}</a></div></section>
  <dialog class="sheet"><div class="page"><div class="top"><h2 tabindex="-1" autofocus>${w.yours}</h2><button class="lang" id="shut">${w.close}</button></div><ul class="plist">${mine.map(([c, p]) => `<li>${partyCard(c, p.title, p.reveal)}</li>`).join("")}</ul></div></dialog></div>`);
  $(".over .lang").onclick = S.me ? profile : () => { setLang((S.pick = lang === "en" ? "es" : "en")); store.set(S); home(); }; app.querySelectorAll("[data-new]").forEach((b) => (b.onclick = create)); $("#code").onclick = askCode;
  app.querySelectorAll("[data-c]").forEach((b) => (b.onclick = () => go(b.dataset.c))); if ($("#mine")) $("#mine").onclick = () => { $(".sheet").showModal(); mine.forEach(([c, p]) => fill(c, p, [...app.querySelectorAll(`[data-c="${c}"]`)])); }; mine.slice(0, 12).forEach(([c, p]) => fill(c, p, [...app.querySelectorAll(`[data-c="${c}"]`)]));
  const reel = $(".reel.many"); if (reel) { const dots = [...app.querySelectorAll(".dots i")], mark = () => { const k = Math.round(reel.scrollLeft / (reel.scrollWidth / dots.length)); dots.forEach((d, i) => d.classList.toggle("on", i === k)); }; reel.onscroll = mark; mark(); }
  $("#shut").onclick = () => $(".sheet").close(); $(".sheet").onclick = (e) => e.target === $(".sheet") && $(".sheet").close();
  // The front page is a tiny party: three photos you can't see, then it's noon.
  const root = $(".night"), cv = $("canvas"), snap = $(".snap"), pile = $(".pile"), proof = $(".proof"), clock = $(".clock"), h1 = $("h1 span"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches, fl = $(".flash"), shots = []; let act = 0, wait = false; snap.disabled = true;
  (look === 1 ? import("./toon.js?v=1798330360") : import("./room.js?v=1798330360")).then(async (m) => { await m.load?.(lang, calm); if ($("canvas") !== cv) return; stage = m.mount(cv, { still: calm, lang, below: () => h1.getBoundingClientRect().bottom - cv.getBoundingClientRect().top, above: () => snap.getBoundingClientRect().top - cv.getBoundingClientRect().top, words: lang === "es" ? ["PERDÓN", "MÁ"] : ["SORRY", "MOM"] }); root.classList.add("on"); snap.disabled = false; }).catch((e) => { console.warn(e); $(".deckline").hidden = true; });
  const flash = () => fl.animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: calm ? 1 : 420, easing: "ease-out" });
  const say = (i, t) => { clock.firstChild.textContent = w.clocks[i]; clock.lastChild.textContent = t; };
  const card = (src, i) => `<figure style="--i:${i}"><img src="${src}" alt=""><figcaption class="stamp">${w.clocks[i]}</figcaption></figure>`;
  const vol = $(".vol"); vol.onclick = () => { S.quiet = !S.quiet; store.set(S); jam?.quiet(S.quiet); vol.setAttribute("aria-pressed", !S.quiet); };
  snap.onclick = () => {
    if (wait || !stage) return; if (!jam) try { jam = makeJam(S.quiet); vol.hidden = false; } catch (e) { console.warn(e); }
    if (act === 3) { act = 0; shots.length = 0; stage.act(0); jam?.act(0); pile.innerHTML = proof.innerHTML = ""; proof.hidden = true; h1.textContent = w.hero; root.classList.remove("noon"); say(0, w.snap); snap.ariaLabel = w.snap; return; }
    shots.push(stage.shoot()); flash(); buzz(15); pile.insertAdjacentHTML("beforeend", `<img src="${shots.at(-1)}" style="--i:${act}" alt="">`);
    if (act === 0 && look === 1) import("./toon.js?v=1798330360").then((m) => m.rest(lang, calm));
    if (act < 2) { stage.act(++act); jam?.act(act); return say(act, act === 1 ? w.locked : w.snap2); }
    wait = true; say(2, w.locked); setTimeout(() => { if ($("canvas") !== cv) return; wait = false; act = 3; stage.act(3); jam?.act(3); flash(); root.classList.add("noon"); h1.textContent = w.this; proof.innerHTML = shots.map(card).join(""); proof.hidden = false; pile.innerHTML = ""; say(3, w.redo); snap.ariaLabel = w.redo; }, 900);
  };
}
function create() {
  if (!account(null, "create")) return;
  const d = new Date(Date.now() - 6 * 36e5), iso = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, 0)}-${String(x.getDate()).padStart(2, 0)}`;
  const max = new Date(+d + 13 * 864e5);
  show(`<form class="page">${bar(`<button type="button" class="lang">${w.back}</button>`)}<h1 style="font-size:40px">${w.start}</h1>
  <label class="f">${w.ptitle}<input type="text" name="title" maxlength="40" placeholder="${w.ptitleEx}" autocomplete="off"></label>
  <label class="f">${w.date}<input type="date" name="date" value="${iso(d)}" min="${iso(d)}" max="${iso(max)}"></label>
  <button class="btn push">${w.make}</button>${inApp || !CHARGING ? "" : `<p class="fine">${w.price}</p>`}</form>`);
  $(".lang").onclick = home;
  $("form").onsubmit = (e) => { e.preventDefault(); const f = e.target; busy($(".btn"), async () => {
    const [y, m, day] = f.date.value.split("-").map(Number), revealAt = +new Date(y, m - 1, day + 1, 12);
    if (!revealAt) throw { code: "bad_time" };
    const r = await call("create", { title: f.title.value, session: S.session, revealAt, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, lang, device: S.device });
    S.parties[r.code] = { key: r.guestKey || S.session, title: f.title.value, reveal: revealAt }; store.set(S); go(r.code);
  }); };
}
function askCode() {
  show(`<form class="page">${bar(`<button type="button" class="lang">${w.back}</button>`)}<label class="f" style="margin-top:12vh">${w.code}<input type="text" name="c" maxlength="6" autocapitalize="characters" autocomplete="off" style="font-size:32px;letter-spacing:.16em;text-transform:uppercase"></label><button class="btn">${w.join}</button></form>`);
  $(".lang").onclick = home; $("form").onsubmit = (e) => { e.preventDefault(); const c = e.target.c.value.trim().toUpperCase(); busy($(".btn"), async () => { await call("info", { code: c }); go(c); }); };
}
function join(p) {
  const at0 = (t) => new Date(t).setHours(0, 0, 0, 0), days = Math.round((at0(p.revealAt) - at0(Date.now())) / 864e5), day = days < 2 ? String(Math.max(0, days)) : new Intl.DateTimeFormat(lang, { weekday: "long" }).format(p.revealAt);
  show(`<form class="page invited">${bar(`<button type="button" class="lang">${w.other}</button>`)}<p class="lede" style="margin-top:auto">${esc(w.joinTo(p.host))}</p><h1 style="font-size:clamp(42px,13vw,60px)">${esc(p.title)}</h1><ul class="steps">${["cam", "lock", "film"].map((k, i) => `<li>${STICKER[k]}<span>${i === 2 ? w.steps[2](day) : w.steps[i]}</span></li>`).join("")}</ul>
  <button class="btn">${w.join}</button>${!inApp && matchMedia("(pointer:coarse)").matches ? `<a class="link" id="toapp" style="text-align:center" href="lastnight://?p=${encodeURIComponent(p.code)}">${w.toApp}</a>` : ""}<a class="fine" style="text-align:center" target="_blank" href="privacy.html#${lang}">${w.rules}</a></form>`);
  $(".lang").onclick = () => { setLang((S.pick = lang === "en" ? "es" : "en")); store.set(S); join(p); };
  $("form").onsubmit = (e) => { e.preventDefault(); if (!account(p, "join")) return; busy($(".btn"), async () => {
    const r = await call("join", { code: p.code, session: S.session }); S.parties[p.code] = { key: r.guestKey || S.session, title: p.title, reveal: p.revealAt }; store.set(S); route(); }); };
}
// No zooming in or out: it is an app, and double taps switch the camera
addEventListener("gesturestart", (e) => e.preventDefault(), { passive: false }); addEventListener("touchmove", (e) => e.touches.length > 1 && e.preventDefault(), { passive: false });
// Coming back from the privacy page, the phone may show a frozen copy of this one
addEventListener("pageshow", (e) => e.persisted && !$(".deck") && route());
const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const flipIcon = icon("M4 9a8 8 0 0 1 14-3l2 2M20 4v4h-4M20 15a8 8 0 0 1-14 3l-2-2M4 20v-4h4"), roomIcon = icon("M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8"), listIcon = icon("M7 4h13v13H7zM4 8v12h12"), boltIcon = icon("M13 3 5 14h6l-1 7 8-11h-6z"), lockIcon = icon("M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"), swapIcon = icon("M4 8h13l-3-3M20 16H7l3 3"), backIcon = icon("M15 5l-7 7 7 7"), xIcon = icon("M6 6l12 12M18 6 6 18"), camIcon2 = icon("M4 8h3l1.5-2.5h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1ZM12 16.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z"), homeIcon = icon("M4 11l8-7 8 7v9h-5v-6H9v6H4z"), camIcon = icon("M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"), smileIcon = icon("M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM8.5 14.5q3.5 3.5 7 0M9 9.5h.01M15 9.5h.01"), plusIcon = icon("M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20a6.5 6.5 0 0 1 13 0M18.5 7.5v6M15.5 10.5h6");

// People without a photo are remembered, so nobody asks for it twice
const noPic = new Set(), mini = (x) => (x.pic && !noPic.has(x.id) ? `<img class="mini" src="${AVATAR}${x.id}" data-p="${x.id}" alt="">` : ""); addEventListener("error", (e) => { const id = e.target?.dataset?.p; if (id) { noPic.add(id); e.target.remove(); } }, true);
const isGame = (x) => x.dare >= 100, prompt = (d) => promptOf(w, d);
const dieIcon = icon("M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"), exIcon = icon("M6 6l12 12M18 6 6 18");
async function party(p, start = 1) {
  const code = p.code, skew = p.now - Date.now(), calm = matchMedia("(prefers-reduced-motion:reduce)").matches; let rec = false, locked = false, waiting = [], off = 0, flash = false, dare = Math.floor(Math.random() * w.dares.length), onDare = false, tip = 0, where = start, seen = new Set((p.feed || []).map((x) => x.id));
  const qr = qrcode(0, "M"); qr.addData(link(code)); qr.make();
  S.last = code; store.set(S);
  show(`<div class="deck"><section class="pane homep"></section><section class="pane"><div class="page room">${head(`<button class="round" data-to="0" aria-label="${w.back}">${backIcon}</button>`, `<b>${esc(p.title)}</b><small><span class="cd2"></span> ${w.until}</small>`, `<button class="round" data-inv aria-label="${w.invite}">${plusIcon}</button>`)}
  <div class="row"><button class="btn" data-cam>${w.open}</button><button class="btn alt" data-inv>${w.invite}</button></div>
  <button class="play" data-game><em></em><span><b></b><small></small></span><i></i></button><section class="ask"></section><h2>${w.here}</h2><ul class="cast"></ul><h2>${w.tonight}</h2><ul class="feed"></ul></div></section>
  <section class="pane cam"><canvas></canvas><div class="glow"></div><div class="cambar"><button class="me" aria-label="${w.prof}">${face(S.me, 44)}</button><div class="mid2"><button class="chip" data-to="1"><b>${esc(p.title)}</b><span class="cd"></span></button><span class="tick" role="status"></span></div><div class="side"><button id="flip" aria-label="${w.flip}">${flipIcon}</button><button id="bolt" aria-label="${w.flash}" aria-pressed="false">${boltIcon}</button></div></div>
  <div class="camfoot"><button class="zoom" hidden></button><div class="dare"><button class="do"><small></small><span></span></button><button class="other" aria-label="${w.dareNew}">${swapIcon}</button></div><p class="hint">${w.hint}</p>
  <div class="slot"><button class="round" data-to="3" aria-label="${w.mine}">${listIcon}</button><span class="round hold" aria-hidden="true">${lockIcon}</span></div><button class="shutter" aria-label="${w.hint}"><svg viewBox="0 0 98 98" aria-hidden="true"><circle cx="49" cy="49" r="45" fill="none" stroke="#ffffff66" stroke-width="5"/><circle class="ring" cx="49" cy="49" r="45" fill="none" stroke="#ff3b30" stroke-width="6" stroke-dasharray="283" stroke-dashoffset="283"/></svg><span></span></button><button class="round" id="dares" aria-label="${w.dare}" aria-pressed="false">${smileIcon}</button></div>
  <div class="gate"><div class="page">${bar()}<h1 style="margin-top:auto;font-size:clamp(40px,12vw,56px)">${esc(p.title)}</h1><p class="lede" id="why">${w.camWhy}</p><button class="btn" id="open">${w.open}</button><button class="link" data-inv>${w.invite}</button></div></div></section>
  <section class="pane"><div class="page">${head(`<button class="round" data-to="2" aria-label="${w.back}">${backIcon}</button>`, `<b>${w.mine}</b>`)}<ul class="shots"></ul><p class="fine">${w.mineNote}</p></div></section></div>
  ${nav(start)}
  <dialog class="sheet"><div class="page"><div class="top"><h2 tabindex="-1" autofocus>${w.invite}</h2><button class="lang" id="shut">${w.close}</button></div><p class="lede">${w.scan}</p><div class="qr">${qr.createSvgTag({ scalable: true, margin: 0 })}</div><p class="code">${code}</p><div class="row"><a id="wa" class="btn alt" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(w.invMsg(p.title, link(code)))}">${w.wa}</a><button class="btn" id="share">${w.share}</button></div></div></dialog><dialog class="game"></dialog>`);
  app.querySelectorAll(".me").forEach((b) => (b.onclick = profile)); const tabs = $(".tabs"), lit = () => tabs.querySelectorAll("[data-n]").forEach((b) => { const on = +b.dataset.n === where; b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); }), addr = () => { at = where ? code : null; try { history.replaceState(null, "", at ? `?p=${code}` : location.pathname); } catch {} }, dot = (sel, on) => tabs.querySelector(sel).classList.toggle("dot", on);
  const deck = $(".deck"), view = $("canvas"), pane = $(".cam"), sheet = $(".sheet"), eye = (cam = makeCamera(view)), to = (i, smooth = true) => deck.scrollTo({ left: i * deck.clientWidth, behavior: smooth && !calm ? "smooth" : "instant" });
  app.querySelectorAll("[data-to]").forEach((b) => (b.onclick = () => to(+b.dataset.to))); app.querySelectorAll("[data-inv]").forEach((b) => (b.onclick = () => sheet.showModal()));
  // On a phone, open the WhatsApp app itself: Safari can swallow the web link in a new tab. Computers keep the web link.
  if (matchMedia("(pointer:coarse)").matches) { const b = $("#wa"); b.removeAttribute("target"); b.href = `${inApp ? "https://wa.me/" : "whatsapp://send"}?text=${encodeURIComponent(w.invMsg(p.title, link(code)))}`; b.addEventListener("click", () => setTimeout(() => { if (!document.hidden && document.hasFocus()) toast(w.waNo); }, 2500)); }
  $("#shut").onclick = () => sheet.close(); sheet.onclick = (e) => e.target === sheet && sheet.close(); $("#share").onclick = () => share(w.invMsg(p.title, link(code))); hub($(".homep"), code, (n = 1) => to(n));
  const time = new Intl.DateTimeFormat(lang, { timeZone: p.tz, hour: "numeric", minute: "2-digit" }), mine = () => p.mine;
  const unsent = () => waiting.filter((x) => !mine().some((m) => m.id === x.id)), left = () => p.shots - [...mine(), ...unsent()].filter((x) => !isGame(x)).length, proofs = () => 10 - [...mine(), ...unsent()].filter(isGame).length; let game = null; // the proof being filmed right now: { dare, who, name }
  // ---- the party screen
  // Six secret votes, one at a time: tap a name, see it lock, the next one slides in. Any of them can be changed until noon.
  let cur = -1, hold = 0; const sent = {}, all = w.asks.length, open = (from = 0) => { for (let i = 0; i < all; i++) { const k = (from + i) % all; if (p.votes?.[k] == null) return k; } return -1; };
  const ask = (again) => { if (hold) return; const others = (p.cast || []).filter((x) => x.id !== p.me.id), box = $(".ask"), n = w.asks.filter((_, i) => p.votes?.[i] != null).length, full = (i) => `${w.likely} ${w.asks[i]}`, name = (id) => esc(others.find((x) => x.id === id)?.name || "?"), few = others.length < 2;
    if (!few && cur < 0 && n < all) cur = open(); const q = cur, pick = p.votes?.[q];
    const top = `<div class="vtop"><b>${w.voteT}</b><span>${few ? "" : q < 0 ? w.voteN(all, all) : w.voteN(q + 1, all)}</span></div>`, dots = few ? "" : `<div class="segs">${w.asks.map((_, i) => `<button data-q="${i}" class="${p.votes?.[i] != null ? "in" : ""}${i === q ? " cur" : ""}" aria-label="${esc(full(i))}"${i === q ? ' aria-current="step"' : ""}><s></s></button>`).join("")}</div>`;
    const html = top + dots + (few ? `<h2>${full(2)}</h2><p class="why">${w.voteWait}</p>` : q < 0 ? `<h2>${w.voteDone}</h2><ul class="picks">${w.asks.map((_, i) => `<li><button data-q="${i}"><span>${full(i)}</span><b>${name(p.votes[i])}</b></button></li>`).join("")}</ul><p class="why">${w.voteDoneWhy}</p>`
      : `<h2>${full(q)}</h2><div class="names${pick != null ? " done" : ""}">${others.map((x) => `<button data-v="${x.id}" aria-pressed="${pick === x.id}">${mini(x)}${esc(x.name)}</button>`).join("")}</div><p class="why" role="status">${pick != null ? w.votedFor(name(pick)) : w.voteTap}</p>${pick != null || n < all - 1 || q !== open() ? `<button class="vnext">${pick != null ? w.voteNext : w.voteSkip}</button>` : ""}`);
    if (box.dataset.h === html) return; box.dataset.h = html; box.innerHTML = html; if (again && !calm) box.querySelectorAll("h2,.names,.picks").forEach((x) => x.animate([{ transform: "translateX(40px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "ease-out" }));
    const move = () => { cur = open(q + 1); if (cur === q && p.votes?.[q] == null) cur = q; ask(true); };
    box.querySelectorAll("[data-q]").forEach((b) => (b.onclick = () => { cur = +b.dataset.q; ask(true); })); if ($(".vnext")) $(".vnext").onclick = () => { cur = pick != null ? open(q + 1) : (() => { for (let i = 1; i < all; i++) if (p.votes?.[(q + i) % all] == null) return (q + i) % all; return q; })(); ask(true); };
    box.querySelectorAll("[data-v]").forEach((b) => (b.onclick = () => { if (hold) return; const was = p.votes?.[q], id = b.dataset.v; p.votes = { ...p.votes, [q]: id }; sent[q] = id; buzz(25);
      ask(); $(`.ask [data-v="${id}"]`)?.animate(calm ? [] : [{ transform: "scale(.92)" }, { transform: "scale(1.08)" }, { transform: "none" }], { duration: 320, easing: "ease-out" });
      hold = setTimeout(() => { hold = 0; if ($(".ask") === box) move(); }, 1100);
      call("vote", { ...auth(code), q, target: id }).catch((e) => { clearTimeout(hold); hold = 0; delete sent[q]; p.votes = { ...p.votes }; if (was == null) delete p.votes[q]; else p.votes[q] = was; cur = q; oops(e); if ($(".ask") === box) ask(); }); })); };
  // Party games. Through the night a random guest gets picked to start one (the host always can), and every phone finds out. Proof goes in the movie, on top of the 10 shots.
  const box = $(".game"), used = new Set(), gname = (k) => w.games.find((g) => g[0] === k)?.[1], gwhy = (k) => w.games.find((g) => g[0] === k)?.[2], live = () => p.game && Date.now() + skew - p.game.at < 36e5;
  const TONE = { tod: "red", hunt: "org", never: "blue", potato: "yel", act: "pur", anon: "pnk" }; let victim, prev, tickGame = null, bomb = 0, guest;
  const fresh = (base, list) => { let free = list.map((_, i) => base + i).filter((i) => !used.has(i)); if (!free.length) { list.forEach((_, i) => used.delete(base + i)); free = list.map((_, i) => base + i); } const d = free[Math.floor(Math.random() * free.length)]; used.add(d); return d; };
  const on = (q, f) => box.querySelectorAll(q).forEach((b) => (b.onclick = () => f(b)));
  const scene = (tone, html, title) => { clearTimeout(bomb); tickGame = null; box.className = "game " + tone; box.innerHTML = `<div class="page"><div class="top"><b>${title || w.gamesT}</b><button class="round" id="quit" aria-label="${w.close}">${xIcon}</button></div><div class="mid">${html}</div></div>`; if (!box.open) box.showModal(); snug(); if (!calm) box.querySelector(".mid").animate([{ transform: "translateY(24px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 220, easing: "ease-out" }); on("#quit", () => box.close()); };
  // Every game screen fits the phone: the drawing gives way first, then the big text gets smaller
  const snug = () => { const mid = box.querySelector(".mid"), hero = box.querySelector(".hero"); if (!mid) return; let z = 1; box.style.setProperty("--z", 1); if (hero) hero.hidden = false; const over = () => mid.scrollHeight > mid.clientHeight + 1 || [...mid.children].find((x) => x.offsetHeight)?.getBoundingClientRect().top < mid.getBoundingClientRect().top - 1; if (hero && hero.clientHeight < 64) hero.hidden = true; while (over() && z > 0.56) box.style.setProperty("--z", (z -= 0.04)); };
  // The keyboard covers half the screen, so what you're writing moves above it
  const vv = window.visualViewport, room = () => { if (!vv || !box.isConnected) return; const typing = box.contains(document.activeElement) && document.activeElement.matches("textarea"); box.classList.toggle("typing", typing); box.style.setProperty("--vh", typing ? vv.height + "px" : "100dvh"); box.style.setProperty("--vt", typing ? vv.offsetTop + "px" : "0px"); snug(); };
  if (vv) { const r = () => (box.isConnected ? room() : (vv.removeEventListener("resize", r), vv.removeEventListener("scroll", r))); vv.addEventListener("resize", r); vv.addEventListener("scroll", r); } box.addEventListener("focusin", room); box.addEventListener("focusout", () => setTimeout(room, 250)); addEventListener("resize", () => box.open && snug());
  box.onclose = () => { clearTimeout(bomb); tickGame = null; };
  const begin = async (k) => { const n = k === "hunt" ? fresh(300, w.hunts) - 300 : k === "never" ? fresh(500, w.nevers) - 500 : 0; try { const r = await call("game", { ...auth(code), k, n }); p.game = r.game; known = r.game.id; p.turn = false; paint(); enterGame(); } catch (e) { oops(e); } };
  const runs = () => p.me.isHost || p.turn || (p.game?.by === p.me.id && Date.now() + skew - p.game.at < 9e5), starter = () => p.game?.name || p.host;
  const chosen = () => { if (rec || game || (box.open && live())) return toast(w.pickedS); buzz(90); scene("yel", `<div class="hero">${STICKER.star}</div><p>${w.pickedT}</p><h1>${w.pickedH}</h1><p>${w.pickedP}</p><button class="btn" id="pk">${w.pickG}</button><button class="link" id="ps">${w.passT}</button>`); on("#pk", menu); on("#ps", () => { p.turn = false; box.close(); paint(); call("pass", auth(code)).catch(() => {}); }); };
  const games = () => { if (p.turn) return menu(); if (live()) return enterGame(); runs() ? menu() : scene("yel", `<h1>${w.gamesT}</h1><p>${esc(w.gamesGuest(p.host))}</p>`); };
  const menu = () => { scene("ink", `<h1>${w.pickG}</h1>${(p.cast || []).length < 2 ? `<p><b>${w.gameWait}</b></p><button class="btn" data-ask>${w.invite}</button>` : `<div class="glist">${w.games.map(([k, n, l]) => `<button data-g="${k}" class="gcard g-${k}">${STICKER[k]}<span><b>${n}</b><small>${l}</small></span></button>`).join("")}</div>`}`); on("[data-g]", (b) => busy(b, () => begin(b.dataset.g))); on("[data-ask]", () => { box.close(); sheet.showModal(); }); };
  const invited = () => { if (!live() || p.game.by === p.me.id || (!p.game.by && p.me.isHost)) return; known = p.game.id; if (rec || game) return toast(w.startedG(starter())); if (box.open && guest === p.game.k) return enterGame(); guest = p.game.k; buzz(60); scene(TONE[p.game.k], `<div class="hero">${STICKER[p.game.k]}</div><p>${esc(w.startedG(starter()))}</p><h1>${gname(p.game.k)}</h1><p>${gwhy(p.game.k)}</p><button class="btn" id="in">${w.joinG}</button><button class="link" id="no">${w.notNow}</button>`); on("#in", enterGame); on("#no", () => { guest = null; box.close(); }); };
  const enterGame = () => { guest = p.game.k; ({ tod: () => pickOne("tod"), act: () => pickOne("act"), hunt, never, potato, anon })[p.game.k](); };
  const below = (again) => (runs() ? `${again ? `<button class="btn alt2" id="round">${w.nextR}</button>` : ""}<button class="link" id="menu">${w.otherG}</button>` : again ? `<p class="why">${esc(w.waitFor(starter()))}</p>` : ""), belowOn = () => { on("#round", (b) => busy(b, () => begin(p.game.k))); on("#menu", menu); };
  const film = (dare, who, name) => { if (proofs() <= 0) return toast(w.proofNo); game = { dare, who, name }; onDare = false; box.close(); $(".fin")?.remove(); to(2); paint(); $(".hint").textContent = w.holdD; $(".hint").classList.remove("off"); eye.aim("environment").then(wake).catch(oops); };
  const chicken = () => { const k = 100 + Object.keys(p.votes || {}).filter((i) => i >= 100 && i < 200).length; p.votes = { ...p.votes, [k]: victim.id }; sent[k] = victim.id; p.chickens = { ...p.chickens, [victim.id]: (p.chickens?.[victim.id] || 0) + 1 }; buzz(60); if (k < 200) call("vote", { ...auth(code), q: k, target: victim.id }).catch(() => {}); if (guest !== "potato") return pickOne("tod", w.isChick(esc(victim.name)), w.chickWhy, "ink"); scene("ink", `<h1>${w.isChick(esc(victim.name))}</h1><p>${w.chickWhy}</p><button class="btn" id="more1">${w.nextR}</button>${below()}`, gname("potato")); on("#more1", potato); belowOn(); };
  // Truth or Dare and Act it out: the phone goes around and picks people
  const pickOne = (k, h, l, tone) => { const cast = p.cast || [], n = proofs(), hens = cast.filter((c) => p.chickens?.[c.id]);
    scene(tone || (k === "act" ? "pur" : "yel"), `${h ? "" : `<div class="hero">${STICKER[k]}</div>`}<h1>${h || gname(k)}</h1><p>${l || (k === "tod" ? w.gameHow : gwhy(k))}</p>${k === "tod" && hens.length ? `<p class="hens"><b>${w.tonightC}</b> ${hens.map((c) => esc(c.name) + w.times(p.chickens[c.id])).join(", ")}</p>` : ""}${n > 0 || k === "tod" ? `<button class="btn" id="spin">${h ? w.spinAgain : w.spin}</button><p class="why">${n > 0 ? w.proofLeft(n) : w.proofNo}</p>` : `<p><b>${w.proofNo}</b></p>`}${below()}`, gname(k)); belowOn();
    on("#spin", () => { const pool = cast.filter((c) => c.id !== prev || cast.length < 3); victim = pool[Math.floor(Math.random() * pool.length)]; prev = victim.id; scene(k === "act" ? "pur" : "yel", `<p>${w.spinning}</p><h1 class="wheel" aria-live="polite">&nbsp;</h1>`, gname(k)); const h1 = box.querySelector(".wheel"); let i = Math.floor(Math.random() * cast.length), gap = 60;
      const turn = () => { if (!h1.isConnected || !box.open) return; if (gap > 420 || calm) { h1.textContent = victim.name; buzz(60); if (!calm) h1.animate([{ transform: "scale(1.5)" }, { transform: "none" }], { duration: 260, easing: "ease-out" }); return setTimeout(() => h1.isConnected && box.open && (k === "act" ? secret() : choose()), 900); } h1.textContent = cast[i++ % cast.length].name; buzz(8); gap *= 1.17; setTimeout(turn, gap); }; turn(); }); };
  const choose = () => { scene("yel", `<p>${w.turn}</p><h1>${esc(victim.name)}</h1><div class="two2"><button data-k="t">${w.truth}</button><button data-k="d">${w.dareW}</button></div>`, gname("tod")); on("[data-k]", (b) => { buzz(25); task(b.dataset.k); }); };
  const task = (k, second) => { const mine = victim.id === p.me.id, d = fresh(k === "d" ? 100 : 200, k === "d" ? w.td.d : w.td.t); scene(k === "d" ? "red" : "blue", `<div class="hero">${STICKER[k === "d" ? "cam" : "tod"]}</div><p>${esc(w.forWho(d, victim.name))}</p><h1 class="ask1">${esc(prompt(d))}</h1><p>${esc(k === "t" ? w.aloud : mine ? w.filmHow[0] : w.filmHow[1](victim.name))}</p>${k === "d" && proofs() > 0 ? `<button class="btn" id="film">${w.film}</button>` : `<button class="btn" id="said">${k === "d" ? w.didIt : w.saidIt}</button>`}${second ? "" : `<button class="link" id="other1">${w.reroll}</button>`}<button class="link" id="hen">${esc(mine ? w.outMe : w.backOut(victim.name))}</button>`, gname(guest) || gname("tod")); on("#other1", () => task(k, true)); on("#film", () => film(d, victim.id, victim.name)); on("#said", () => (guest === "potato" ? potato() : pickOne("tod"))); on("#hen", chicken); };
  const secret = () => { scene("pur", `<h1 class="ask1">${esc(w.actGive(victim.name))}</h1><button class="btn" id="see">${w.actSee}</button>`, gname("act")); const word = (second) => { const d = fresh(400, w.acts); scene("yel", `<h1 class="ask1">${esc(prompt(d))}</h1><button class="btn" id="ok">${w.actOk}</button>${second ? "" : `<button class="link" id="other1">${w.reroll}</button>`}`, gname("act")); on("#other1", () => word(true)); on("#ok", () => { scene("pur", `<p>${w.actBack}</p><h1 class="ask1">${esc(w.actFilm(victim.name))}</h1><button class="btn" id="film">${w.film}</button>`, gname("act")); on("#film", () => film(d, victim.id, victim.name)); }); }; on("#see", () => word()); };
  // The hunt: one mission, every phone, three minutes
  const hunt = () => { const d = 300 + p.game.n, end = p.game.at + 18e4; scene("org", `<div class="hero">${STICKER.hunt}</div><p class="clock2"></p><p>${w.huntT}</p><h1 class="ask1">${esc(prompt(d))}</h1><ul class="got"></ul><button class="btn" id="film">${w.huntGo}</button>${below(true)}`, gname("hunt")); on("#film", () => film(d, p.me.id, p.me.name)); belowOn();
    tickGame = () => { const s = Math.ceil((end - Date.now() - skew) / 1000), got = (p.feed || []).filter((x) => x.dare === d).reverse(), c = box.querySelector(".clock2"); if (!c) return; c.textContent = s > 0 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, 0)}` : w.huntOver; box.querySelector("#film").hidden = s <= 0; box.querySelector(".got").innerHTML = got.length ? got.map((x, i) => `<li>${esc((i ? w.gotIt : w.firstIt)(x.by))}</li>`).join("") : `<li>${w.huntNone}</li>`; }; tickGame(); };
  const never = () => { const q = 200 + p.game.n, mineIs = () => p.votes?.[q] != null; let done = mineIs();
    const draw = () => { scene("blue", `<div class="hero">${STICKER.never}</div><p>${w.neverT}</p><h1 class="ask1">${esc(w.nevers[p.game.n])}</h1>${done ? `<p class="big2"></p>${below(true)}` : `<div class="two2"><button data-y="1">${w.iHave}</button><button data-y="">${w.iNever}</button></div>`}`, gname("never")); belowOn();
      on("[data-y]", (b) => { done = true; buzz(25); if (b.dataset.y) { p.votes = { ...p.votes, [q]: p.me.id }; sent[q] = p.me.id; p.have = { ...p.have, [q]: (p.have?.[q] || 0) + 1 }; call("vote", { ...auth(code), q, target: p.me.id }).catch(oops); } draw(); }); tickGame = () => { const b = box.querySelector(".big2"); if (b) b.textContent = w.haveN(p.have?.[q] || 0, (p.cast || []).length); }; tickGame(); }; draw(); };
  const potato = () => { const c = w.cats[fresh(900, w.cats) - 900]; scene("yel", `<div class="hero">${STICKER.potato}</div><h1 class="ask1">${esc(c)}</h1><p>${w.potHow}</p><button class="btn" id="lit">${w.potGo}</button>${below()}`, gname("potato")); belowOn();
    on("#lit", () => { const end = performance.now() + 12e3 + Math.random() * 25e3, all = end - performance.now(); let a; try { a = new (window.AudioContext || window.webkitAudioContext)(); } catch {} const beep = (f, l) => { if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = "square"; o.frequency.value = f; g.gain.setValueAtTime(0.12, a.currentTime); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + l); o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + l); };
      scene("yel", `<p>${esc(c)}</p><div class="hero shake">${STICKER.potato}</div><h1 class="wheel">${w.pass}</h1>`, gname("potato")); const h1 = box.querySelector(".wheel"); const step = () => { if (!h1.isConnected || !box.open) return a?.close(); const left = end - performance.now(); if (left <= 0) { beep(70, 0.9); buzz(200); setTimeout(() => a?.close(), 1200); scene("ink", `<h1>${w.boom}</h1><p>${w.who}</p><div class="names">${(p.cast || []).map((x) => `<button data-v="${x.id}">${esc(x.name)}</button>`).join("")}</div>`, gname("potato")); return on("[data-v]", (b) => { victim = p.cast.find((x) => x.id === b.dataset.v); task("d"); }); } beep(880, 0.05); buzz(8); if (!calm) h1.animate([{ transform: "scale(1.08)" }, { transform: "none" }], { duration: 120 }); bomb = setTimeout(step, 130 + (900 * left) / all); }; step(); }); };
  // Everybody writes yes or no questions, everybody answers, and nobody's name is on any of it
  const anon = () => { const id = p.game.id, gone = (anon[id] ??= new Set()); let st, sig, end = 0, asking = 0, last = 0;
    const get = async (x) => { if (asking && !x) return; asking++; last = Date.now(); try { const r = await call("anon", { ...auth(code), ...x }); if (box.open && guest === "anon" && p.game.id === id) { st = r; end = Date.now() + r.left; draw(); } } finally { asking--; } };
    const go2 = (q, x, before) => on(q, (b) => busy(b, async () => { const v = x(b); if (v) { before?.(b); await get(v); } }));
    const draw = () => { const list = (st?.list || []).filter((a) => st.phase === "end" || !gone.has(a.id)), now = `${st?.phase}${st?.mine}${st?.phase === "end" ? list.length : list[0]?.id}`; if (now === sig) return tick2(); sig = now; const run = (t) => (runs() ? `<button class="btn alt2" id="nx">${t}</button>` : ""), title = gname("anon");
      if (!st) scene("pnk", `<div class="hero">${STICKER.anon}</div>`, title);
      else if (st.phase === "write") scene("pnk", `<div class="hero">${STICKER.anon}</div><p class="clock2"></p><h1 class="ask1">${st.mine ? (st.mine > 1 ? w.anSent2 : w.anSent) : w.anAsk}</h1>${st.mine < 2 ? `<p class="anh">${w.anHow}</p>` : ""}${st.mine < 2 ? `<form id="af"><textarea maxlength="90" rows="2" enterkeyhint="send" aria-label="${w.anAsk}" placeholder="${w.anEx}"></textarea><button class="btn">${w.anSend}</button></form>` : ""}<p class="why big3"></p>${run(w.anVote)}`, title);
      else if (st.phase === "vote" && list.length) scene("pnk", `<p class="clock2"></p><p>${w.anLeft(list.length)}</p><h1 class="ask1">${esc(list[0].text)}</h1><div class="two2"><button data-y="1">${w.yes}</button><button data-y="">${w.no}</button></div><button class="link" id="dr">${w.anDrop}</button><p class="why">${w.anSafe}</p>`, title);
      else if (st.phase === "vote") scene("pnk", `<div class="hero">${STICKER.anon}</div><p class="clock2"></p><h1>${w.anDone}</h1><p>${w.anWait}</p>${run(w.anShow)}`, title);
      else scene("pnk", `<h1>${list.length ? w.anRes : w.anNone}</h1>${list.length ? `<ul class="bars">${list.map((a) => `<li><b>${esc(a.text)}</b><span><i style="width:${(100 * a.yes) / a.of}%"></i></span><small>${w.anOf(a.yes, a.of)}</small></li>`).join("")}</ul>` : `<p>${w.anFew}</p>`}<p class="why">${w.anSafe}</p>${below(true)}`, title);
      belowOn(); go2("#nx", () => ({ next: true })); go2("#dr", () => ({ id: list[0].id, drop: true }), () => gone.add(list[0].id)); on("[data-y]", (b) => { const a = list[0]; gone.add(a.id); buzz(25); draw(); get({ id: a.id, yes: !!b.dataset.y }).catch((e) => { gone.delete(a.id); oops(e); }); });
      const f = box.querySelector("#af"); if (f) f.lastChild.onmousedown = (e) => e.preventDefault(); if (f) f.onsubmit = (e) => { e.preventDefault(); const text = f.firstChild.value.trim(); if (text) busy(f.lastChild, async () => { await get({ text }); buzz(40); }); };
      tickGame = tick2; tick2(); };
    const tick2 = () => { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)), c = box.querySelector(".clock2"), n = box.querySelector(".big3"); if (c && st) c.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, 0)}`; if (n && st) n.textContent = w.anIn(st.n); if (st?.phase !== "end" && Date.now() - last > (s ? 4000 : 900)) get().catch(() => {}); };
    draw(); get().catch(oops); };
  const played = () => { const k = p.game?.k; guest ||= k; if (k === "tod" || k === "act") pickOne(k, w.proofIn, w.proofWhy); else if (live()) enterGame(); };
  app.querySelectorAll("[data-game]").forEach((b) => (b.onclick = games)); timers.push(setInterval(() => box.open && tickGame?.(), 1000));
  const line = (x) => (isGame(x) ? w.gameDid : w.did)(x.me ? w.you : x.by, x);
  const paint = () => {
    $(".shutter span").textContent = game ? "" : Math.max(0, left()); $(".shutter").disabled = left() <= 0 && !game; $(".shutter").classList.toggle("proof", !!game);
    const rows = [...mine(), ...unsent().map((x) => ({ id: x.id, at: x.takenAt, dare: x.dare, wait: true }))].sort((a, b) => b.at - a.at);
    $(".shots").innerHTML = rows.map((r) => `<li><span><b>${time.format(r.at)}</b> <small>${r.gone ? w.gone : r.wait || waiting.some((x) => x.id === r.id) ? w.sending : w.saved}</small>${r.dare != null ? `<br><small>${esc(prompt(r.dare))}</small>` : ""}</span></li>`).join("") || `<li><small>${w.mineNone}</small></li>`;
    const people = (p.cast || []).map((x) => `<li>${mini(x)}${esc(x.name)} <b>${x.n}</b></li>`).join(""); if ($(".cast").dataset.h !== people) { $(".cast").dataset.h = people; $(".cast").innerHTML = people; }
    $(".feed").innerHTML = (p.feed || []).map((x) => `<li${x.dare != null || x.wild ? ' class="hot"' : ""}><span>${esc(line(x))}${x.dare != null ? `<small>${esc(prompt(x.dare))}</small>` : ""}</span><time>${time.format(x.at)}</time></li>`).join("") || `<li>${w.quiet}</li>`;
    const pc = $(".play"), on = live(), sk = on ? p.game.k : "potato"; if (pc.dataset.k !== sk) { pc.dataset.k = sk; pc.querySelector("em").innerHTML = STICKER[sk]; } const host = runs(); pc.classList.toggle("turn", !!p.turn); pc.querySelector("b").textContent = p.turn ? w.pickedS : on ? w.nowG(gname(p.game.k)) : w.gamesT; pc.querySelector("small").textContent = p.turn ? w.pickedP : on ? gwhy(p.game.k) : host ? w.gamesHost : w.gamesGuest(p.host); pc.querySelector("i").textContent = p.turn ? w.play : on ? w.joinG : w.play; pc.querySelector("i").hidden = !on && !host; tickGame?.();
    dot("[data-game]", !!p.turn || !!on && p.game.at + 6e5 > Date.now() + skew); ask(); drawDare(); finish();
  };
  // Out of shots: the camera goes off and this screen takes its place.
  const finish = () => {
    if (rec) return; const out = left() <= 0 && !game, at = $(".fin"); $("[data-cam]").hidden = out; $(".room .row").classList.toggle("one", out);
    if (!out) { if (at) { at.remove(); if (where === 2) wake(); } return; }
    if (!at) { $(".gate")?.remove(); eye.close(); pane.insertAdjacentHTML("beforeend", `<div class="gate fin"><div class="page">${bar()}<h1>${w.finTop(p.shots)}</h1><p class="lede">${w.finWhy}</p><p class="big cd3"></p><p class="lede" id="sending" role="status"></p><button class="btn" id="toroom">${w.finGo}</button><button class="btn alt" id="more">${w.invite}</button></div></div>`);
      $("#toroom").onclick = () => to(1); $("#more").onclick = () => sheet.showModal(); tick(); if (!calm) $(".fin").animate([{ opacity: 0 }, { opacity: 1 }], 350); }
    const n = unsent().length; $("#sending").textContent = n ? w.finSend(n) : "";
  };
  const drawDare = () => { const b = $(".do"), o = $(".other"), k = $("#dares"); $(".dare").hidden = !game && !onDare; k.hidden = !!game; k.setAttribute("aria-pressed", onDare); $(".dare").classList.toggle("must", !!game); o.innerHTML = game ? exIcon : swapIcon; o.ariaLabel = game ? w.noProof : w.dareNew; if (game) { b.firstChild.textContent = w.forWho(game.dare, game.name); b.lastChild.textContent = prompt(game.dare); b.classList.add("on"); return; } b.firstChild.textContent = onDare ? w.dareOn : w.dare; b.lastChild.textContent = w.dares[dare]; b.classList.toggle("on", onDare); b.setAttribute("aria-pressed", onDare); };
  // The face next to the shutter works like a filter: tap it and the next shot is a dare, tap again to drop it
  const another = () => { dare = (dare + 1 + Math.floor(Math.random() * (w.dares.length - 1))) % w.dares.length; drawDare(); };
  $("#dares").onclick = () => { onDare = !onDare; buzz(15); onDare ? another() : drawDare(); }; $(".do").onclick = () => !game && another(); $(".other").onclick = () => { if (game) { game = null; paint(); return games(); } another(); };
  let last = 0; const sync = async () => { last = Date.now(); waiting = (await Q.all().catch(() => [])).filter((x) => x.code === code); try { const n = await call("info", auth(code)); if (n.revealAt !== p.revealAt) tellApp({ t: "party", code, title: p.title, at: n.revealAt }); Object.assign(p, { mine: n.mine, guests: n.guests, revealAt: n.revealAt, cast: n.cast, feed: n.feed, votes: { ...n.votes, ...sent }, chickens: n.chickens, have: n.have, game: n.game, turn: n.turn }); } catch {} if ($(".deck") !== deck) return; paint();
    const fresh = (p.feed || []).filter((x) => !seen.has(x.id)); fresh.forEach((x) => seen.add(x.id)); const x = fresh.find((y) => !y.me); if (x) { if (where !== 1) dot('[data-n="1"]', true); const k = $(".tick"); k.textContent = line(x); if (!calm) k.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none", offset: 0.06 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], 6000).onfinish = () => (k.textContent = ""); else setTimeout(() => (k.textContent = ""), 6000); } };
  // Ask the server often while someone is looking at the party, rarely otherwise, never with the phone put away.
  // The host can start a game at any time, so ask often, but with the smallest question there is
  let known = p.game?.id, asked = Date.now(); const listen = async () => { if (document.hidden || Date.now() - asked < 1e4) return; asked = Date.now(); const r = await call("ping", auth(code)).catch(() => null); if (r && $(".deck") === deck) { const me = !!r.t && r.t === p.me.id; if (me !== !!p.turn) { p.turn = me; paint(); if (me) chosen(); } } if (r && $(".deck") === deck && r.g && r.g !== known) { await sync(); invited(); } };
  const poll = () => { if (!document.hidden && Date.now() - last > (where < 2 ? 2e4 : 9e4)) sync(); }; deck.onscroll = () => { const n = Math.round(deck.scrollLeft / deck.clientWidth); if (n !== where) { where = n; lit(); addr(); if (n === 1) { dot('[data-n="1"]', false); poll(); } eyes(); } };
  const ms24 = () => p.revealAt - Date.now() - skew < 864e5; const flush = () => Q.flush(call, sync).catch(() => {});
  const tick = () => { const ms = p.revealAt - Date.now() - skew; if (ms <= 0) return route(); const h = Math.floor(ms / 36e5), z = (n) => String(n).padStart(2, 0), s = `${h}:${z(Math.floor(ms / 6e4) % 60)}:${z(Math.floor(ms / 1e3) % 60)}`; $(".chip .cd").textContent = `${s} ${w.until}`; $(".cd2").textContent = s; const c3 = $(".cd3"); if (c3) c3.textContent = s; };
  // ---- the camera
  // The camera is only on while you're looking at it
  const eyes = () => { clearTimeout(off); if (where === 2) { if (S.cam && !rec && (left() > 0 || game)) wake(); } else off = setTimeout(() => !rec && where !== 2 && eye.close(), 2000); };
  const wake = async () => { try { if (!eye.on) await eye.open(); if ($(".deck") !== deck) return false; $(".gate")?.remove(); lamp(); if (!S.cam) { S.cam = 1; store.set(S); } return true; } catch (x) { console.warn(x); if ($(".deck") !== deck) return false; const y = $("#why"); if (y) y.textContent = w.camNo; else toast(w.camNo); return false; } };
  $("#open").onclick = (e) => busy(e.currentTarget, wake); $("#tcam").onclick = () => to(2); $("[data-cam]").onclick = (e) => busy(e.currentTarget, async () => { to(2); await wake(); });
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
  const keep = async (x) => { const won = game, d = won ? won.dare : onDare ? dare : null; await Q.put({ id: crypto.randomUUID(), code, guestKey: S.parties[code].key, dare: d, who: won?.who, ...x }); game = null; if (!won) onDare = false; waiting = (await Q.all()).filter((y) => y.code === code); $(".hint").textContent = w.tips[tip++ % w.tips.length]; if (mine().length > 2) $(".hint").classList.add("off"); paint(); if (won) { flush(); toast(w.proofIn); return played(); } if (left() > 0) toast(w.locked); flush(); };
  const sh = $(".shutter"), ring = $(".ring"), foot = $(".camfoot"), wait = (ms) => new Promise((ok) => setTimeout(ok, ms)); let release = null;
  // Recording starts the instant you press. Let go quickly and it becomes a photo instead.
  const press = async () => {
    if (rec || (left() <= 0 && !game)) return; rec = true; const takenAt = Date.now() + skew; let up = false, wakeUp; const lifted = new Promise((ok) => (wakeUp = ok)); release = () => { up = true; wakeUp(); };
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
    } catch (e) { oops(e); } finally { rec = locked = false; release = null; clearInterval(meter); ear?.close(); anim?.cancel(); if (view.captureStream) tape?.getVideoTracks().forEach((t) => t.stop()); sh.classList.remove("rec"); foot.classList.remove("rolling", "locked"); sh.style.transform = ""; deck.style.overflowX = ""; glow(false); eye.setZoom(1); zoomed(); finish(); }
  };
  // While filming: slide up to zoom, slide left onto the lock to let go of the button.
  let sx = 0, sy = 0, held = false;
  sh.onpointerdown = (e) => { if (e.button) return; e.preventDefault(); if (locked) return release?.(); try { sh.setPointerCapture(e.pointerId); } catch {} sx = e.clientX; sy = e.clientY; base = eye.zoom; held = true; press(); };
  sh.onpointermove = (e) => { if (!held || !rec || locked) return; const up = sy - e.clientY; if (Math.abs(up) > 18) { eye.setZoom(base * 2 ** ((up - 18 * Math.sign(up)) / 90)); zoomed(); }
    if (sh.classList.contains("rec")) { const dx = Math.min(0, e.clientX - sx); sh.style.transform = `translateX(${Math.max(-60, dx * 0.6)}px)`; if (dx < -80 && Math.abs(up) < 90) { locked = true; held = false; sh.style.transform = ""; foot.classList.add("locked"); buzz(30); } } };
  sh.onpointerup = sh.onpointercancel = () => { held = false; if (!locked) release?.(); }; sh.oncontextmenu = (e) => e.preventDefault();
  sh.onkeydown = (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); press(); } }; sh.onkeyup = (e) => { if (e.key === " " || e.key === "Enter") release?.(); };
  document.onvisibilitychange = () => { if (document.hidden) return release?.(); if ($(".deck") !== deck) return; asked = 0; listen(); poll(); if (where === 2 && !$(".gate") && !eye.on && !rec) wake(); };
  tellApp({ t: "party", code, title: p.title, at: p.revealAt }); if (S.session) { hears.push = (token) => call("push", { session: S.session, token }).catch(() => {}); tellApp({ t: "push" }); } if (p.turn) setTimeout(chosen, 600); else if (live() && Date.now() + skew - p.game.at < 6e5) setTimeout(invited, 600); lit(); paint(); tick(); sync(); flush(); if (mine().length > 2) $(".hint").classList.add("off");
  // Opening the app in the middle of a party goes straight to the camera, once it has been allowed
  if (cold && S.cam && p.guests > 1 && left() > 0 && ms24()) where = 2; if (jump) where = jump; cold = false; jump = 0; to(where, false); lit(); addr(); eyes();
  timers.push(setInterval(tick, 1000), setInterval(poll, 3000), setInterval(listen, 2500), setInterval(flush, 8000));
}
async function morning(p) {
  await Q.flush(call).catch(() => {});
  const c = await call("cover", auth(p.code)), time = c.latest && new Intl.DateTimeFormat(lang, { timeZone: c.tz, hour: "numeric", minute: "2-digit" }).format(c.latest);
  if (!c.clips) { show(`<div class="page">${bar()}<h1 class="hero">${w.nothing}</h1><button class="btn">${w.back}</button></div>`, 1); $(".btn").onclick = () => go(); return; }
  const names = c.cast.slice(0, 2).join(", ");
  show(`<div class="page">${bar(`<button class="lang">${w.back}</button>`)}<div class="poster">${c.tiny ? `<img src="${esc(c.tiny)}" alt="">` : ""}<h1>${esc(c.title)}</h1><p>${esc(w.starring(names, c.guests - Math.min(2, c.cast.length)))}</p><p class="late">${esc(w.facts(c.clips, time))}</p>${c.top ? `<p>${esc(w.top(c.top.name, c.top.n))}</p>` : ""}</div>
  <button class="btn" id="un">${w.watch}</button><button class="btn alt" id="keep">${c.save || inApp ? w.save : w.unlock(COST.one)}</button><p class="fine" style="text-align:center">${c.unlocked ? w.keptNote : inApp || !CHARGING ? "" : c.pays ? w.unlockNote : w.freeNote(COST.one)}</p>${c.goneAt ? `<p class="fine" style="text-align:center"><b>${w.goneOn(new Intl.DateTimeFormat(lang, { timeZone: c.tz, month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }).format(c.goneAt))}</b></p>` : ""}<button class="link" id="tell">${w.tell}</button>${S.hide?.[p.code]?.length ? `<button class="link" id="unhide">${w.unhide}</button>` : ""}</div>`, 1);
  $(".lang").onclick = () => go(); $("#tell").onclick = () => share(w.tellMsg(c.title, link(p.code)));
  // The sound has to start inside the tap, so the kit is made before anything loads
  const start = (keep) => (e) => { if (keep && c.save && films[p.code]) return handOver(films[p.code]); const kit = makeKit(); busy(e.currentTarget, async () => { if (keep && !(await call("unlock", auth(p.code))).unlocked) { kit.ac.close(); return toast(w.soonPay); } await watch(p, kit, keep); }); };
  if ($("#unhide")) $("#unhide").onclick = () => { delete S.hide[p.code]; delete films[p.code]; store.set(S); morning(p).catch(oops); };
  $("#un").onclick = start(false); $("#keep").onclick = start(true);
}
const films = {}; // finished movies, so saving twice doesn't mean making it twice
async function handOver(f) {
  if (inApp) { const size = 6e5; hears.save = (r) => toast(r.text); tellApp({ t: "save-start", mp4: f.type.includes("mp4") });
    for (let i = 0; i < f.size; i += size) { const b = new Uint8Array(await f.slice(i, i + size).arrayBuffer()); let s = ""; for (let k = 0; k < b.length; k += 32768) s += String.fromCharCode(...b.subarray(k, k + 32768)); tellApp({ t: "save-part", data: btoa(s) }); await new Promise((ok) => setTimeout(ok, 0)); }
    return tellApp({ t: "save-end" }); }
  if (navigator.canShare?.({ files: [f] })) try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === "AbortError") return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
}
async function watch(p, kit, keep) {
  const m = await call("movie", auth(p.code)), gone = S.hide?.[p.code] || []; if (!m.clips.length) return morning(p);
  // People you've hidden are left out of your copy of the movie, on your phone only
  if (gone.length) { const out = m.clips.filter((c) => gone.includes(c.g)).map((c) => c.by); m.clips = m.clips.filter((c) => !gone.includes(c.g)); const left = new Set(m.clips.map((c) => c.by)); m.cast = m.cast.filter((n) => !out.includes(n) || left.has(n)); if (!m.clips.length) { toast(w.hidAll); return morning(p); } }
  show(`<div class="stage"><canvas></canvas><button class="btn" id="play" style="position:absolute;width:auto;min-width:220px" disabled>${w.loading(0, m.clips.length)}</button><div class="making" hidden><b></b><i><s></s></i><span>${w.makingWhy}</span></div><div class="ctl"><button class="pill" id="done">${w.done}</button><button class="pill" id="flag" hidden>${w.flag}</button><button class="pill" id="save" hidden></button></div><dialog class="sheet"><div class="page"><h2>${w.flagT}</h2><button class="btn" id="tellus">${w.flagGo}</button><div id="who" style="display:grid;gap:12px"></div><button class="link" id="shut">${w.back}</button></div></dialog></div>`);
  const b = $("#play"), save = $("#save"), cv = $("canvas"), bar = $(".making"); let now = null, lock = null; $("#done").onclick = () => morning(p).catch(oops);
  m.lang = lang; m.code = p.code; m.spot = m.cast.indexOf(S.me?.name); m.seed = p.code + (S.me?.username || S.parties[p.code]?.key); const pl = await makePlayer(cv, m, w, (a, n) => (b.textContent = a < 0 ? w.editing : w.loading(a, n)), kit); if ($("canvas") !== cv) return pl.close(); player = pl; window.__player = pl;
  const flag = $("#flag"), sheet = $(".sheet"); let at = null, was = false;
  flag.onclick = () => { if (!now) return; at = now; was = pl.going; if (was) pl.pause(); $("#who").innerHTML = (at.who || []).map((x) => `<button class="btn alt" data-g="${esc(x.g)}">${esc(w.hideP(x.by))}</button>`).join(""); sheet.querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => { const h = (S.hide ??= {}), l = (h[p.code] ??= []); if (!l.includes(b.dataset.g)) l.push(b.dataset.g); store.set(S); delete films[p.code]; toast(w.hid); morning(p).catch(oops); })); sheet.showModal(); };
  sheet.onclose = () => { if (was && $("canvas") === cv) pl.resume(); }; $("#shut").onclick = () => sheet.close();
  $("#tellus").onclick = () => { location.href = `mailto:info@hndrxtech.com?subject=${encodeURIComponent(`${w.flag}: ${p.code}`)}&body=${encodeURIComponent(w.flagMsg(p.code, at.id))}`; };
  // Put the phone away and the movie waits for you
  let away = false; document.onvisibilitychange = () => { if ($("canvas") !== cv) return; if (document.hidden) { if (pl.going) { away = true; pl.pause(); } } else if (away) { away = false; pl.resume(); } };
  const roll = (quiet) => { b.hidden = save.hidden = true; bar.hidden = !quiet; pl.play({ quiet }); navigator.wakeLock?.request("screen").then((l) => (lock = l)).catch(() => {}); };
  b.disabled = false; b.textContent = w.play; b.onclick = () => roll(false); save.onclick = () => handOver(films[p.code]);
  pl.onTick = (q) => { if (bar.hidden) return; bar.firstChild.textContent = w.making(Math.floor(q * 100)); bar.querySelector("s").style.width = `${q * 100}%`; };
  pl.onClip = (c) => { now = c; flag.hidden = !c || !bar.hidden; };
  pl.onEnd = () => { lock?.release().catch(() => {}); flag.hidden = true; if (!bar.hidden) return; b.hidden = false; b.textContent = w.again; if (!m.save) return; save.hidden = false; if (!pl.file) { save.disabled = true; save.textContent = w.preparing; } };
  pl.onFile = () => { films[p.code] = pl.file; save.disabled = false; save.textContent = w.save; if (bar.hidden) { save.hidden = false; return; }
    // Phones want a fresh tap before they'll save a file. Computers and the app don't.
    bar.hidden = true; b.hidden = false; b.textContent = inApp || matchMedia("(pointer:coarse)").matches ? w.keepIt : w.save; b.onclick = () => handOver(pl.file); toast(w.ready); if (inApp || !matchMedia("(pointer:coarse)").matches) handOver(pl.file); };
  if (keep) roll(true);
}
async function route() {
  if (inApp && !S.session) return enter(); if (S.session && !S.me) return setup();
  const c = at, want = next; next = null; if (!c) return want === "create" ? create() : home();
  // Joined on another phone or in the app? The account remembers.
  if (S.me && !S.parties[c]) { const p = await call("info", { code: c, guestKey: S.session }).catch(() => null); if (p) { S.parties[c] = { key: S.session, title: p.title, reveal: p.revealAt }; store.set(S); } }
  try { const p = await call("info", S.parties[c] ? auth(c) : { code: c }); if (S.parties[c]) { S.parties[c].reveal = p.revealAt; store.set(S); } if (!S.parties[c]) { if (p.revealed) throw { code: "over" }; join(p); if (want === "join" && S.me) app.querySelector("form").requestSubmit(); return; } return await (p.revealed ? morning(p) : party(p)); }
  catch (e) { oops(e); if (e.code === "net" || e.code === "server") { show(`<div class="page">${bar()}<h1 class="hero">${w.err[e.code]}</h1><button class="btn">OK</button></div>`); $(".btn").onclick = route; } else { at = null; try { history.replaceState(null, "", location.pathname); } catch {} home(); } }
}
onpopstate = () => { at = fromUrl(); route(); }; addEventListener("online", () => Q.flush(call).catch(() => {}));
addEventListener("demo-noon", route);
route();
