// Draws the jointed figure with plain WebGL2, no library. figure.js uses it for the muscle picker, moves.js for the exercise demos.
const VS = `#version 300 es
precision highp float; precision highp sampler2D;
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in float shade; layout(location=3) in uvec4 j; layout(location=4) in vec4 w; layout(location=5) in uint mus;
uniform sampler2D bones; uniform vec3 lo, size, mid; uniform mat3 turn; uniform vec2 zoom; uniform vec4 col[23]; flat out uint id; out vec3 N, W; out float S; out vec4 C;
void main(){ vec4 a = vec4(0.), b = vec4(0.), c = vec4(0.); for (int i = 0; i < 4; i++) if (w[i] > 0.) { int y = int(j[i]); a += w[i] * texelFetch(bones, ivec2(0, y), 0); b += w[i] * texelFetch(bones, ivec2(1, y), 0); c += w[i] * texelFetch(bones, ivec2(2, y), 0); }
  vec4 v = vec4(lo + p * size, 1.); vec3 q = turn * (vec3(dot(a, v), dot(b, v), dot(c, v)) - mid);
  N = turn * vec3(dot(a.xyz, n), dot(b.xyz, n), dot(c.xyz, n)); W = q; S = shade; id = mus; C = col[mus]; gl_Position = vec4(q.xy * zoom, -q.z * .4, 1.); }`;
const FS = `#version 300 es
precision highp float; flat in uint id; in vec3 N, W; in float S; in vec4 C; uniform bool pick; out vec4 o;
void main(){ if (pick) { o = vec4(float(id) / 255., 0., 0., 1.); return; }
  vec3 n = normalize(N); float key = max(dot(n, normalize(vec3(-.45, .6, .8))), 0.), fill = max(dot(n, normalize(vec3(.8, .1, .5))), 0.);
  float rim = pow(1. - max(n.z, 0.), 3.) * (.5 + .5 * n.y), hi = pow(max(dot(n, normalize(vec3(-.3, .4, 1.))), 0.), 28.);
  float ao = mix(.35, 1., S); vec3 c = C.rgb * ao * (.3 + .85 * key + .25 * fill) + C.rgb * C.a * .35 + vec3(1., .82, .72) * (hi * .13 * ao + rim * .16);
  o = vec4(pow(c, vec3(1. / 2.2)), 1.); }`;
// Floor, bars and walls
const PVS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; uniform vec3 mid, spot; uniform mat3 turn, lie; uniform vec2 zoom; out vec3 N, L;
void main(){ vec3 q = turn * (lie * p + spot - mid); N = turn * lie * n; L = p; gl_Position = vec4(q.xy * zoom, -q.z * .4, 1.); }`;
const PFS = `#version 300 es
precision highp float; in vec3 N, L; uniform vec4 col; uniform vec3 fade; out vec4 o;
void main(){ vec3 n = normalize(N); float k = .35 + .65 * abs(dot(n, normalize(vec3(-.45, .6, .8)))), a = col.a; if (fade.z > 0.) { a *= 1. - smoothstep(.55, 1., distance(L.xz, fade.xy) / fade.z); k = 1.; } o = vec4(col.rgb * k * a, a); }`;

const got = {}; // files, each asked for once; a failed one may be asked for again
const file = (name) => (got[name] ??= fetch("data/" + name).then((r) => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then((buf) => { const n = new Uint32Array(buf, 0, 1)[0]; return { info: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), buf, at: 4 + n }; }).catch((e) => { delete got[name]; throw e; }));
export const loadFigure = (who) => file(`figure-${who}.bin`).then((f) => { if (!f.info.rest) { f.info.rest = 1; f.info.invs = new Float32Array(f.info.inv.flat()); f.info.ats = new Float32Array(f.info.at.flat()); } return f; });
export const have = (who) => !!got[`figure-${who}.bin`];
export const loadMove = (clip, who) => file(`move-${clip}-${who}.bin`).then((f) => { if (!f.root) { const { frames, moving, still } = f.info; f.root = new Float32Array(f.buf, f.at, frames * 3); let o = f.at + frames * 12; f.turns = new Int16Array(f.buf, o, frames * moving.length * 4); o += f.turns.byteLength; f.held = new Int16Array(f.buf, o, still.length * 4); } return f; });

// 3 rows of 4 per joint: the joint's place in this pose times the inverse of its place in the model
export function bonesOf(info, q, root, out = new Float32Array(info.parent.length * 12), W = new Float32Array(info.parent.length * 12)) {
  const T = info.ats, I = info.invs;
  for (let i = 0; i < info.parent.length; i++) {
    const [x, y, z, w] = [q[i * 4], q[i * 4 + 1], q[i * 4 + 2], q[i * 4 + 3]], p = info.parent[i], o = i * 12;
    const m = [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), T[i * 3] + (p < 0 ? root[0] : 0), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), T[i * 3 + 1] + (p < 0 ? root[1] : 0), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y), T[i * 3 + 2] + (p < 0 ? root[2] : 0)];
    mul(W, o, p < 0 ? null : W, p * 12, m, 0); mul(out, o, W, o, I, o);
  }
  return out;
}
function mul(O, o, A, a, B, b) { for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) O[o + r * 4 + c] = A ? A[a + r * 4] * B[b + c] + A[a + r * 4 + 1] * B[b + 4 + c] + A[a + r * 4 + 2] * B[b + 8 + c] + (c === 3 ? A[a + r * 4 + 3] : 0) : B[b + r * 4 + c]; }

export const lin = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
export const BASE = [[0, "#7d3a31"], [20, "#cfc7b4"], [21, "#b3a79a"], [22, "#8b8f8a"]];

export class Rig {
  constructor(cv) {
    const gl = (this.gl = cv.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true })); this.cv = cv;
    if (!gl) throw Error("no WebGL2");
    this.body = this.program(VS, FS); this.solid = this.program(PVS, PFS);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.clearColor(0, 0, 0, 0); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tex); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); this.props = [];
  }
  program(v, f) {
    const gl = this.gl, pr = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(pr, x); }
    gl.linkProgram(pr); const seen = {}; return { pr, u: (n) => (seen[n] ??= gl.getUniformLocation(pr, n)) };
  }
  show({ info, buf, at }) { // puts one body on the graphics card
    const gl = this.gl, nv = info.vertices; this.drop(this.mesh);
    const va = gl.createVertexArray(); gl.bindVertexArray(va);
    const put = (t, off, len) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, new Uint8Array(buf, off, len), gl.STATIC_DRAW); return b; }, ix = at + nv * 21 + (-nv & 3);
    const bufs = [put(gl.ARRAY_BUFFER, at, nv * 21), put(gl.ELEMENT_ARRAY_BUFFER, ix, info.triangles * 12)];
    for (let i = 0; i < 6; i++) gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, 8, 0); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 4, nv * 8); gl.vertexAttribPointer(2, 1, gl.UNSIGNED_BYTE, true, 4, nv * 8 + 3);
    gl.vertexAttribIPointer(3, 4, gl.UNSIGNED_BYTE, 4, nv * 12); gl.vertexAttribPointer(4, 4, gl.UNSIGNED_BYTE, true, 4, nv * 16); gl.vertexAttribIPointer(5, 1, gl.UNSIGNED_BYTE, 1, nv * 20);
    this.mesh = { va, bufs, n: info.triangles * 3, lo: info.lo, size: info.hi.map((v, i) => v - info.lo[i]) };
    this.pose(bonesOf(info, info.stand.flat(), info.standAt));
  }
  drop(m) { if (m) { this.gl.deleteVertexArray(m.va); m.bufs.forEach((b) => this.gl.deleteBuffer(b)); } }
  pose(b) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 3, b.length / 12, 0, gl.RGBA, gl.FLOAT, b); }
  scene(props, floor) { // props: boxes and cylinders from the clip; floor: [x, z, radius]
    this.props.forEach((m) => this.drop(m)); const S = [];
    if (floor) { const [x, z, r] = floor, v = [], y = -0.004; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) v.push(x + a * r, y, z + b * r, 0, 1, 0); S.push({ v, col: [0.95, 0.93, 0.9, 0.09], fade: [x, z, r], see: true }); }
    const LOOK = { steel: { col: [0.72, 0.75, 0.74, 1] }, wood: { col: [0.6, 0.47, 0.33, 1] }, foam: { col: [0.36, 0.45, 0.52, 1] }, pad: { col: [0.3, 0.34, 0.34, 1] }, iron: { col: [0.5, 0.53, 0.54, 1] } }, O = [0, 0, 0];
    for (const p of props) {
      if (p.kind === "dumbbell") { S.push({ v: rod(O, "x", 0.014, 0.16), ...LOOK.steel, on: p }, { v: [-1, 1].flatMap((k) => rod([k * 0.105, 0, 0], "x", 0.047, 0.075)), ...LOOK.iron, on: p }); continue; }
      if (p.kind === "barbell") { S.push({ v: rod(O, "x", 0.014, p.length), ...LOOK.steel, on: p }); if (p.plate) S.push({ v: [-1, 1].flatMap((k) => rod([k * (p.length / 2 - 0.12), 0, 0], "x", p.plate, 0.05)), ...LOOK.iron, on: p }); if (p.cable) S.push({ v: rod([0.5, 0, 0], "x", 0.004, 1), ...LOOK.steel, on: p, to: p.cable }); continue; }
      const t = ((p.tilt || 0) * Math.PI) / 180, c = Math.cos(t), d = Math.sin(t);
      S.push({ v: p.kind === "box" ? block(O, p.size) : rod(O, p.axis, p.radius, p.length), spot: p.at, lie: [1, 0, 0, 0, c, d, 0, -d, c], ...(LOOK[p.finish] ?? { col: [0.8, 0.8, 0.76, 0.16], see: true }) });
    }
    const gl = this.gl;
    this.props = S.map((s) => { const va = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(s.v), gl.STATIC_DRAW); for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); } return { va, bufs: [b], n: s.v.length / 6, ...s, v: null }; });
  }
  carry(b) { // moves the weights with the hands that hold them; b as bonesOf gives it
    const at = (h) => [0, 1, 2].map((r) => { const o = h.joint * 12 + r * 4; return b[o] * h.at[0] + b[o + 1] * h.at[1] + b[o + 2] * h.at[2] + b[o + 3]; }), dir = (h) => [0, 1, 2].map((r) => { const o = h.joint * 12 + r * 4; return b[o] * h.axis[0] + b[o + 1] * h.axis[1] + b[o + 2] * h.axis[2]; });
    for (const x of this.props) if (x.on) {
      let o, a; if (x.on.hands) { const [r, l] = x.on.hands.map(at); o = r.map((v, i) => (v + l[i]) / 2); a = l.map((v, i) => v - r[i]); } else { o = at(x.on); a = dir(x.on); }
      let len = 1; if (x.to) { a = x.to.map((v, i) => v - o[i]); len = Math.hypot(...a); }
      const n = Math.hypot(...a), u = a.map((v) => v / n), k = Math.abs(u[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], c = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]; let w = c(u, k); const m = Math.hypot(...w); w = w.map((v) => v / m);
      x.spot = o; x.lie = [...u.map((v) => v * len), ...c(w, u), ...w];
    }
  }
  // mid: point in the middle of the picture; zoom: how much of a meter fills half the picture, in x and y
  draw({ yaw, pitch = 0, mid, zoom, colors, pick }) {
    const gl = this.gl, m = this.mesh, s = Math.sin(yaw), c = Math.cos(yaw), P = Math.sin(pitch), Q = Math.cos(pitch), turn = [c, P * s, -Q * s, 0, Q, P, s, -P * c, Q * c];
    gl.viewport(0, 0, this.cv.width, this.cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const set = ({ pr, u }) => { gl.useProgram(pr); gl.uniformMatrix3fv(u("turn"), false, turn); gl.uniform3fv(u("mid"), mid); gl.uniform2fv(u("zoom"), zoom); return u; };
    let u = set(this.body); gl.uniform3fv(u("lo"), m.lo); gl.uniform3fv(u("size"), m.size); gl.uniform1i(u("pick"), pick ? 1 : 0); gl.uniform4fv(u("col"), colors); gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.bindVertexArray(m.va); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0);
    if (pick || !this.props.length) return;
    u = set(this.solid);
    for (const see of [undefined, true]) for (const x of this.props) if (x.see === see) { if (see) { gl.enable(gl.BLEND); gl.depthMask(false); } gl.uniform4fv(u("col"), x.fade && document.documentElement.dataset.mode === "light" ? [0, 0, 0, 0.12] : x.col); gl.uniform3fv(u("fade"), x.fade || [0, 0, 0]); gl.uniform3fv(u("spot"), x.spot || [0, 0, 0]); gl.uniformMatrix3fv(u("lie"), false, x.lie || [1, 0, 0, 0, 1, 0, 0, 0, 1]); gl.bindVertexArray(x.va); gl.drawArrays(gl.TRIANGLES, 0, x.n); }
    gl.disable(gl.BLEND); gl.depthMask(true);
  }
}
function block(at, size) {
  const v = [];
  for (let a = 0; a < 3; a++) for (const s of [-1, 1]) { const b = (a + 1) % 3, c = (a + 2) % 3; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { const p = [0, 0, 0], n = [0, 0, 0]; n[a] = s; p[a] = at[a] + (s * size[a]) / 2; p[b] = at[b] + (x * size[b]) / 2; p[c] = at[c] + (y * size[c]) / 2; v.push(...p, ...n); } }
  return v;
}
function rod(at, axis, r, len) {
  const v = [], a = "xyz".indexOf(axis), b = (a + 1) % 3, c = (a + 2) % 3, K = 20, pt = (t, s, cap) => { const p = [...at], n = [0, 0, 0], e = (t * 2 * Math.PI) / K; p[a] += (s * len) / 2; p[b] += Math.cos(e) * r; p[c] += Math.sin(e) * r; if (cap) n[a] = s; else { n[b] = Math.cos(e); n[c] = Math.sin(e); } v.push(...p, ...n); };
  for (let i = 0; i < K; i++) { for (const [t, s] of [[i, -1], [i + 1, -1], [i + 1, 1], [i, -1], [i + 1, 1], [i, 1]]) pt(t, s); for (const s of [-1, 1]) { const p = [...at], n = [0, 0, 0]; p[a] += (s * len) / 2; n[a] = s; v.push(...p, ...n); pt(i, s, 1); pt(i + 1, s, 1); } }
  return v;
}
