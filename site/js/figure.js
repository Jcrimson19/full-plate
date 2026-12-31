// The rotating figure you pick muscles on. One canvas lives for the whole visit and moves into each new drawing of Train.
import { MUSCLES, mname } from "./train.js"; import { cap } from "./core.js"; import { Rig, loadFigure, have, lin, BASE } from "./rig.js";

const box = document.createElement("div"), calm = matchMedia("(prefers-reduced-motion: reduce)");
box.className = "fig3";
box.innerHTML = `<canvas id="fig3d" tabindex="0" role="img"></canvas><p class="wait" role="status">Loading the figure</p><div class="turns"><button id="tfront" data-turn="front">Front</button><button id="tback" data-turn="back">Back</button><button id="tspin" data-turn="spin"></button></div>`;
const cv = box.firstChild, wait = box.children[1], spinBtn = box.querySelector("[data-turn=spin]");
let rig, gl, mesh, sex, chosen = [], hover = 0, yaw = 0.45, goal = null, vel = 0, spin = !calm.matches, last = 0, raf = 0, drag = null, shown = false, dirty = true, onPick, failed = false;

function start() { rig = new Rig(cv); gl = rig.gl; }
async function model(who) {
  const f = await loadFigure(who);
  if (who !== sex) return;
  rig.show(f); const { standLo: lo, standHi: hi } = f.info;
  mesh = { mid: [0, (lo[1] + hi[1]) / 2, 0.1], tall: hi[1] - lo[1] };
  wait.hidden = true; dirty = true; tick();
}
function paint(pick) {
  const w = cv.width, h = cv.height, half = mesh.tall / 2 * 1.04, k = Math.min(1 / half, w / h / 0.33);
  const c = new Float32Array(92), set = (i, hex, glow = 0) => c.set([...lin(hex), glow], i * 4);
  BASE.forEach(([i, hex]) => set(i, hex));
  MUSCLES.forEach((m, i) => (chosen.includes(m) ? set(i + 1, "#ff5a40", 1) : set(i + 1, hover === i + 1 ? "#c94a38" : "#97392d")));
  rig.draw({ yaw, mid: mesh.mid, zoom: [k * h / w, k], colors: c, pick });
}
let pb = null; // pick target without antialiasing
function pickInto() {
  pb ??= { f: gl.createFramebuffer(), c: gl.createRenderbuffer(), d: gl.createRenderbuffer() };
  gl.bindFramebuffer(gl.FRAMEBUFFER, pb.f);
  if (pb.w === cv.width && pb.h === cv.height) return;
  pb.w = cv.width; pb.h = cv.height;
  gl.bindRenderbuffer(gl.RENDERBUFFER, pb.c); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, pb.w, pb.h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, pb.c);
  gl.bindRenderbuffer(gl.RENDERBUFFER, pb.d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, pb.w, pb.h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, pb.d);
}
// Which muscle is under a point; looks a little around it so a near miss still counts
function hit(e, reach) {
  if (!mesh) return 0;
  const r = cv.getBoundingClientRect(), s = cv.width / r.width, x = (e.clientX - r.left) * s, y = cv.height - (e.clientY - r.top) * s, R = Math.ceil(reach * s), d = 2 * R + 1, px = new Uint8Array(d * d * 4);
  pickInto(); paint(true); gl.readPixels(Math.round(x) - R, Math.round(y) - R, d, d, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  let best = 0, far = 1e9;
  for (let j = 0; j < d; j++) for (let i = 0; i < d; i++) { const v = px[(j * d + i) * 4], q = (i - R) ** 2 + (j - R) ** 2; if (px[(j * d + i) * 4 + 3] === 255 && v > 0 && v < 18 && q < far && q <= R * R) { best = v; far = q; } }
  return best;
}
function tick() { if (!raf && shown && mesh && !gl.isContextLost()) { last = performance.now(); raf = requestAnimationFrame(step); } }
function step(t) {
  raf = 0; const dt = Math.min(0.05, (t - last) / 1000); last = t;
  if (!shown || !mesh || !box.isConnected) return;
  if (goal !== null) { const d = Math.atan2(Math.sin(goal - yaw), Math.cos(goal - yaw)); yaw += calm.matches ? d : d * Math.min(1, dt * 7); if (Math.abs(d) < 0.004) { yaw = goal; goal = null; } dirty = true; }
  else if (!drag && Math.abs(vel) > 0.05) { yaw += vel * dt; vel *= Math.exp(-dt * 4); dirty = true; }
  else if (spin && !drag) { yaw += dt * 0.35; dirty = true; }
  if (dirty) { dirty = false; paint(false); }
  if (spin || drag || goal !== null || Math.abs(vel) > 0.05) raf = requestAnimationFrame(step);
}
const label = () => { spinBtn.textContent = spin ? "Stop" : "Spin"; };
const look = (name) => { spin = false; vel = 0; goal = name === "back" ? Math.PI : 0; label(); dirty = true; tick(); };

box.addEventListener("click", (e) => { const v = e.target.dataset.turn; if (!v) return; if (v === "spin") { spin = !spin; goal = null; label(); dirty = true; tick(); } else look(v); });
cv.addEventListener("pointerdown", (e) => { if (e.button || drag) return; goal = null; vel = 0; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, px: e.clientX, t: e.timeStamp, moved: false }; if (e.pointerType === "mouse") cv.setPointerCapture(e.pointerId); tick(); });
cv.addEventListener("pointermove", (e) => {
  if (!drag) { if (e.pointerType === "mouse") { const h = hit(e, 0); cv.style.cursor = h ? "pointer" : "grab"; cv.title = h ? cap(mname(MUSCLES[h - 1])) : ""; if (h !== hover) { hover = h; dirty = true; tick(); } } return; }
  if (e.pointerId !== drag.id) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 7) { drag.moved = true; drag.px = e.clientX; cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; }
  if (drag.moved) { const d = (e.clientX - drag.px) * 0.011; yaw += d; vel = d / Math.max(0.008, (e.timeStamp - drag.t) / 1000); drag.px = e.clientX; drag.t = e.timeStamp; dirty = true; tick(); }
});
const end = (e) => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (e.type === "pointerup") { spin = false; label(); } cv.style.cursor = "grab";
  if (e.type === "pointercancel" || calm.matches || e.timeStamp - d.t > 80) vel = 0; vel = Math.max(-6, Math.min(6, vel));
  if (e.type === "pointerup" && !d.moved) { vel = 0; const h = hit(e, 14); if (h) onPick(MUSCLES[h - 1]); } dirty = true; tick(); };
cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end); cv.addEventListener("lostpointercapture", (e) => { if (drag?.id === e.pointerId) drag = null; });
cv.addEventListener("pointerleave", () => { if (hover && !drag) { hover = 0; dirty = true; tick(); } });
cv.addEventListener("keydown", (e) => { const d = { ArrowLeft: -0.3, ArrowRight: 0.3 }[e.key]; if (d) { e.preventDefault(); spin = false; goal = (goal ?? yaw) + d; label(); tick(); } });
cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); mesh = pb = null; lostT = setTimeout(() => { if (box.parentNode) box.parentNode.innerHTML = flat; }, 3000); });
cv.addEventListener("webglcontextrestored", () => { clearTimeout(lostT); try { start(); if (home?.isConnected && !box.isConnected) home.replaceChildren(box); model(sex).catch(() => {}); } catch { failed = true; if (box.parentNode) box.parentNode.innerHTML = flat; } });
new ResizeObserver(() => { const s = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * s), h = Math.round(cv.clientHeight * s); if (w && h && (w !== cv.width || h !== cv.height)) { cv.width = w; cv.height = h; dirty = true; if (mesh) paint(false); tick(); } }).observe(cv);
new IntersectionObserver((l) => { shown = l.at(-1).isIntersecting; dirty = true; tick(); }).observe(cv);

let lostT = 0, home = null, flat = "", retry = 0;
// Put the figure into `slot`. Leaves the flat map that is already in the slot when 3D cannot run.
export function mount(slot, muscles, who, pick) {
  if (!slot) return;
  flat = slot.innerHTML; home = slot; chosen = muscles; onPick = pick; dirty = true;
  if (failed || gl?.isContextLost() || (Date.now() < retry && !have(who))) return;
  const lose = (e) => { console.warn("3D figure off:", e.message); failed = true; if (box.parentNode === slot) slot.innerHTML = flat; };
  try { if (!rig) start(); } catch (e) { return lose(e); }
  slot.replaceChildren(box); label();
  cv.setAttribute("aria-label", `Rotating figure. ${chosen.length ? "Chosen: " + chosen.map(mname).join(", ") : "No muscle chosen"}. Front, Back and Spin turn it. Choose muscles with the named buttons after the heading.`);
  if (who !== sex || !mesh) { const had = mesh && sex; sex = who; if (!had) wait.hidden = false; model(who).catch((e) => { if (who !== sex) return; console.warn("3D figure off for now:", e.message); sex = null; retry = Date.now() + 15000; if (box.parentNode) box.parentNode.innerHTML = flat; }); }
  tick();
}
