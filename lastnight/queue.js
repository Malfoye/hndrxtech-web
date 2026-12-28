// Clips wait on the phone until they are safely uploaded, so bad party signal never loses one.
// Nothing here may wait forever: a phone that just woke up can leave storage or the network hanging
const limit = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no({ code: "net" }), ms))]);
const open = () => limit(new Promise((ok, no) => {
  const r = indexedDB.open("lastnight", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("q", { keyPath: "id" });
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
}), 5000);
const run = async (mode, f) => { const d = await open(); return new Promise((ok, no) => {
  const t = d.transaction("q", mode), r = f(t.objectStore("q"));
  t.oncomplete = () => { d.close(); ok(r?.result); }; t.onerror = t.onabort = () => { d.close(); no(t.error); }; }); };
export const put = (x) => run("readwrite", (s) => s.put(x));
export const all = () => run("readonly", (s) => s.getAll());
export const del = (id) => run("readwrite", (s) => s.delete(id));
let busy = false;
export async function flush(call, onChange) {
  if (busy) return; busy = true; let failed = 0;
  try {
    for (const c of await all()) {
      try {
        const who = { code: c.code, guestKey: c.guestKey, clipId: c.id };
        // iPhones can lose a stored Blob, so the clip is kept as raw bytes.
        const blob = new Blob([c.bytes], { type: c.mime });
        const r = await call("shot", { ...who, takenAt: c.takenAt, mime: c.mime, tiny: c.tiny, dur: c.dur, peak: c.peak, wild: c.wild, dare: c.dare, who: c.who, bytes: blob.size });
        if (!r.done) {
          const u = await fetch(r.upload, { method: "PUT", body: blob, headers: { "content-type": r.mime }, signal: AbortSignal.timeout?.(3e4 + blob.size / 20) });
          if (!u.ok) throw { code: "net" };
          await call("sent", who);
        }
        await del(c.id); onChange?.();
      } catch (e) {
        if (["no_shots", "over", "too_big", "not_guest", "no_party"].includes(e.code)) { await del(c.id); onChange?.(); }
        else if (navigator.onLine === false || ++failed > 1) break; // no signal: try again later. One bad clip does not hold back the rest
      }
    }
  } finally { busy = false; }
}
