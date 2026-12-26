// The camera. What you see is drawn to a canvas and the canvas is what gets recorded,
// so zooming and switching between front and back both work in the middle of a video.
const W = 720, H = 1280, MAX_ZOOM = 6;
const gum = (c) => navigator.mediaDevices.getUserMedia(c);
export function makeCamera(canvas) {
  const video = document.createElement("video"), g = canvas.getContext("2d", { alpha: false }); video.playsInline = video.muted = video.autoplay = true; video.setAttribute("playsinline", ""); video.style.cssText = "position:absolute;width:1px;height:1px;opacity:0;pointer-events:none"; canvas.after(video);
  canvas.width = W; canvas.height = H;
  let facing = "environment", eye = null, mic = null, raf = 0, z = 1, want = 1, swap = null, life = 0, opening = null;
  const crop = (cw, ch) => { const vw = video.videoWidth, vh = video.videoHeight, k = Math.max(cw / vw, ch / vh) * z, w = cw / k, h = ch / k; return [(vw - w) / 2, (vh - h) / 2, w, h]; };
  const draw = () => { raf = requestAnimationFrame(draw); z += (want - z) * 0.35; if (!swap && video.readyState >= 2 && video.videoWidth) g.drawImage(video, ...crop(W, H), 0, 0, W, H); };
  const look = () => ({ facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } });
  const wear = async (t) => { eye = t; video.srcObject = new MediaStream([t]); await video.play(); canvas.classList.toggle("front", facing === "user"); };
  const self = {
    get on() { return eye?.readyState === "live" && mic?.readyState === "live"; }, get facing() { return facing; }, get mic() { return mic; }, get zoom() { return want; },
    get torch() { return !!eye?.getCapabilities?.().torch; },
    // Leaving while the camera is still starting must not leave it on
    open() { return (opening ??= (async () => { const mine = life; eye?.stop(); mic?.stop(); const s = await gum({ audio: { echoCancellation: false, noiseSuppression: false }, video: look() }); if (mine !== life) return s.getTracks().forEach((t) => t.stop()); mic = s.getAudioTracks()[0]; await wear(s.getVideoTracks()[0]); if (mine !== life) return; cancelAnimationFrame(raf); draw(); })().finally(() => (opening = null))); },
    // Phones only allow one camera at a time: let go of one, then take the other. The microphone never stops.
    flip() { return (swap ??= (async () => { const was = facing; eye?.stop(); facing = was === "user" ? "environment" : "user"; want = z = 1;
      try { await wear((await gum({ video: look() })).getVideoTracks()[0]); } catch (e) { facing = was; await wear((await gum({ video: look() })).getVideoTracks()[0]); } })().finally(() => (swap = null))); },
    // Picks front or back, whether or not the camera is already running
    async aim(f) { if (f === facing) return; if (self.on) await self.flip(); else { facing = f; want = z = 1; } },
    setZoom(x) { want = Math.min(MAX_ZOOM, Math.max(1, x)); return want; },
    light(on) { return eye?.applyConstraints({ advanced: [{ torch: on }] }).catch(() => {}); },
    tape() { if (!canvas.captureStream) return new MediaStream([eye, mic]); return new MediaStream([canvas.captureStream(30).getVideoTracks()[0], mic]); },
    still(cw, ch) { const c = document.createElement("canvas"); c.width = cw; c.height = ch; c.getContext("2d").drawImage(video, ...crop(cw, ch), 0, 0, cw, ch); return c; },
    // Sharpest portrait photo the lens can give
    photo() { const [, , w, h] = crop(9, 16), k = Math.min(1, 1920 / h); return self.still(Math.max(540, Math.round(w * k)), Math.max(960, Math.round(h * k))); },
    close() { life++; cancelAnimationFrame(raf); eye?.stop(); mic?.stop(); video.srcObject = null; },
  };
  return self;
}
