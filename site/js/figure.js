// The rotating figure: plain WebGL2, no library. One canvas lives for the whole visit and moves into each new drawing of Train.
import { MUSCLES, mname } from "./train.js"; import { cap } from "./core.js";

const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in float shade; layout(location=3) in uint mus;
uniform vec3 lo, size; uniform vec2 turn; uniform vec4 view; uniform vec4 col[23]; flat out uint id; out vec3 N, W; out float S; out vec4 C;
void main(){ vec3 q = lo + p * size - vec3(0., lo.y + size.y * .5, .1); float s = turn.x, c = turn.y; mat3 r = mat3(c,0.,-s, 0.,1.,0., s,0.,c);
  q = r * q; N = r * n; W = q; S = shade; id = mus; C = col[mus]; gl_Position = vec4(q.x * view.x, q.y * view.y, -q.z, 1.); }`;
const FS = `#version 300 es
precision highp float; flat in uint id; in vec3 N, W; in float S; in vec4 C; uniform bool pick; out vec4 o;
void main(){ if (pick) { o = vec4(float(id) / 255., 0., 0., 1.); return; }
  vec3 n = normalize(N); float key = max(dot(n, normalize(vec3(-.45, .6, .8))), 0.), fill = max(dot(n, normalize(vec3(.8, .1, .5))), 0.);
  float rim = pow(1. - max(n.z, 0.), 3.) * (.5 + .5 * n.y), hi = pow(max(dot(n, normalize(vec3(-.3, .4, 1.))), 0.), 28.);
  float ao = mix(.35, 1., S); vec3 c = C.rgb * ao * (.3 + .85 * key + .25 * fill) + C.rgb * C.a * .35 + vec3(1., .82, .72) * (hi * .13 * ao + rim * .16);
  o = vec4(pow(c, vec3(1. / 2.2)), 1.); }`;

const box = document.createElement("div"), files = {}, calm = matchMedia("(prefers-reduced-motion: reduce)");
box.className = "fig3";
box.innerHTML = `<canvas id="fig3d" tabindex="0" role="img"></canvas><p class="wait" role="status">Loading the figure</p><div class="turns"><button id="tfront" data-turn="front">Front</button><button id="tback" data-turn="back">Back</button><button id="tspin" data-turn="spin"></button></div>`;
const cv = box.firstChild, wait = box.children[1], spinBtn = box.querySelector("[data-turn=spin]");
let gl, U, mesh, sex, chosen = [], hover = 0, yaw = 0.45, goal = null, vel = 0, spin = !calm.matches, last = 0, raf = 0, drag = null, shown = false, dirty = true, onPick, failed = false;

const lin = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
function start() {
  gl = cv.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) throw Error("no WebGL2");
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(pr, x); }
  gl.linkProgram(pr); gl.useProgram(pr); U = (n) => gl.getUniformLocation(pr, n); const seen = {}, g = U; U = (n) => (seen[n] ??= g(n));
  gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.clearColor(0, 0, 0, 0);
}
async function model(who) {
  const buf = await (files[who] ??= fetch(`data/figure-${who}.bin`).then((r) => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).catch((e) => { delete files[who]; throw e; }));
  if (who !== sex) return;
  const [nv, nt] = new Uint32Array(buf, 0, 2), f = new Float32Array(buf, 8, 6), at = 32 + nv * 13, ix = at + (-at & 3);
  if (mesh) { gl.deleteVertexArray(mesh.va); mesh.bufs.forEach((b) => gl.deleteBuffer(b)); }
  const va = gl.createVertexArray(); gl.bindVertexArray(va);
  const put = (t, off, len) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, new Uint8Array(buf, off, len), gl.STATIC_DRAW); return b; };
  const bufs = [put(gl.ARRAY_BUFFER, 32, nv * 13), put(gl.ELEMENT_ARRAY_BUFFER, ix, nt * 12)];
  for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
  gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, 8, 0); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 4, nv * 8);
  gl.vertexAttribPointer(2, 1, gl.UNSIGNED_BYTE, true, 4, nv * 8 + 3); gl.vertexAttribIPointer(3, 1, gl.UNSIGNED_BYTE, 1, nv * 12);
  mesh = { va, bufs, n: nt * 3, lo: [...f.slice(0, 3)], size: [0, 1, 2].map((i) => f[3 + i] - f[i]) };
  wait.hidden = true; dirty = true; tick();
}
function paint(pick) {
  const w = cv.width, h = cv.height, half = mesh.size[1] / 2 * 1.04, k = Math.min(1 / half, w / h / 0.33);
  gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.bindVertexArray(mesh.va);
  gl.uniform3fv(U("lo"), mesh.lo); gl.uniform3fv(U("size"), mesh.size); gl.uniform2f(U("turn"), Math.sin(yaw), Math.cos(yaw));
  gl.uniform4f(U("view"), k * h / w, k, 0, 0); gl.uniform1i(U("pick"), pick ? 1 : 0);
  const c = new Float32Array(92), set = (i, hex, glow = 0) => c.set([...lin(hex), glow], i * 4);
  set(0, "#7d3a31"); set(20, "#cfc7b4"); set(21, "#b3a79a"); set(22, "#8b8f8a");
  MUSCLES.forEach((m, i) => (chosen.includes(m) ? set(i + 1, "#ff5a40", 1) : set(i + 1, hover === i + 1 ? "#c94a38" : "#97392d")));
  gl.uniform4fv(U("col"), c); gl.drawElements(gl.TRIANGLES, mesh.n, gl.UNSIGNED_INT, 0);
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
  if (failed || gl?.isContextLost() || (Date.now() < retry && !files[who])) return;
  const lose = (e) => { console.warn("3D figure off:", e.message); failed = true; if (box.parentNode === slot) slot.innerHTML = flat; };
  try { if (!gl) start(); } catch (e) { return lose(e); }
  slot.replaceChildren(box); label();
  cv.setAttribute("aria-label", `Rotating figure. ${chosen.length ? "Chosen: " + chosen.map(mname).join(", ") : "No muscle chosen"}. Front, Back and Spin turn it. Choose muscles with the named buttons after the heading.`);
  if (who !== sex || !mesh) { const had = mesh && sex; sex = who; if (!had) wait.hidden = false; model(who).catch((e) => { if (who !== sex) return; console.warn("3D figure off for now:", e.message); sex = null; retry = Date.now() + 15000; if (box.parentNode) box.parentNode.innerHTML = flat; }); }
  tick();
}
