// The moving figure inside an open exercise. One canvas, moved into whichever exercise is open.
import { MUSCLES, mname } from "./train.js"; import { D, profile, esc } from "./core.js"; import { Rig, loadFigure, loadMove, bonesOf, lin, BASE } from "./rig.js";

// Clip: exercises that are the same movement. "Name=note" says what the picture leaves out; a leading - hides the weights.
const CLIPS = {
  squat: ["Bodyweight Squat"], squat_barbell: ["Barbell Squat", "Barbell Full Squat", "Olympic Squat", "Smith Machine Squat=Shown with a free bar."], squat_dumbbell: ["Dumbbell Squat"],
  lunge: ["Dumbbell Lunges=Shown in place, without the step.", "Dumbbell Rear Lunge=Shown in place, without the step.", "-Reverse Lunge=Shown in place, without the step.", "-Bodyweight Walking Lunge=Shown in place, without the step.", "Split Squat with Dumbbells=Shown with the back foot on the floor. Yours goes on a bench."],
  deadlift: ["Barbell Deadlift"], romanian: ["Romanian Deadlift", "Stiff-Legged Barbell Deadlift", "Stiff-Legged Dumbbell Deadlift=Shown with a bar."], bridge: ["Butt Lift (Bridge)", "Barbell Glute Bridge=Shown without the bar.", "Dumbbell Glute Bridge=Shown without the dumbbell."],
  calf_raise: ["Standing Dumbbell Calf Raise=Shown on the floor. Use a low board to go deeper.", "-Standing Calf Raise", "-Standing Calf Raises=Shown without the machine or block."],
  bench_press: ["Barbell Bench Press - Medium Grip"], bench_press_dumbbell: ["Dumbbell Bench Press"], bench_press_close: ["Close-Grip Barbell Bench Press"], incline_press: ["Incline Dumbbell Press"], incline_press_bar: ["Barbell Incline Bench Press - Medium Grip"], fly: ["Dumbbell Flyes"], incline_fly: ["Incline Dumbbell Flyes"],
  press: ["Standing Military Press"], seated_press: ["Dumbbell Shoulder Press", "Seated Dumbbell Press"], side_raise: ["Side Lateral Raise"], front_raise: ["Front Dumbbell Raise=Shown with both arms. You can alternate."], rear_fly: ["Bent Over Dumbbell Rear Delt Raise With Head On Bench=Shown without the bench.", "Seated Bent-Over Rear Delt Raise=Shown standing. Yours is seated."], shrug: ["Dumbbell Shrug", "Barbell Shrug=Shown with dumbbells."],
  bent_row: ["Bent Over Barbell Row"], bent_row_dumbbell: ["Bent Over Two-Dumbbell Row"], seated_row: ["Seated Cable Rows"], pulldown: ["Wide-Grip Lat Pulldown"], kickback: ["Tricep Dumbbell Kickback"],
  curl: ["Dumbbell Bicep Curl"], hammer_curl: ["Hammer Curls"], bar_curl: ["Barbell Curl", "EZ-Bar Curl=Shown with a straight bar."], skullcrusher: ["EZ-Bar Skullcrusher=Shown with a straight bar."], lying_extension: ["Lying Dumbbell Tricep Extension"],
  push_up: ["Pushups"], pike_push_up: ["Pike Push-Up"], wall_handstand_push_up: ["Handstand Push-Ups"], crunch: ["Crunches"], side_bend: ["Dumbbell Side Bend=Shown without the dumbbell.", "Barbell Side Bend=Shown without the bar."], jumping_jack: ["Jumping Jacks"],
  chin_up: ["Chin-Up"], pull_up: ["Pullups", "Weighted Pull Ups=Shown without the weight.", "Band Assisted Pull-Up=Shown without the band."], hanging_leg_raise: ["Hanging Leg Raise"], muscle_up: ["Muscle Up=Shown on a bar. On rings the hands turn as you rise."], dip: ["Parallel Bar Dip", "Dips - Triceps Version"], inverted_row: ["Inverted Row"],
  cat_cow: ["Cat Stretch=Shown with the back arch as well. Yours only rounds the back."], standing_side_reach: ["Standing Lateral Stretch=Shown with both arms overhead. Yours keeps one hand on the hip."], figure_four_stretch: ["Ankle On The Knee"], foam_roller_extension: ["Rhomboids-SMR=Shown arching over the roller. Yours crosses the arms, lifts the hips and rolls."], couch_stretch: ["Kneeling Hip Flexor=Shown with the back foot up on a wall, a deeper version."],
};
const MOVES = Object.fromEntries(Object.entries(CLIPS).flatMap(([c, l]) => l.map((x) => { const [n, note] = x.split("="); return [n.replace(/^-/, ""), [c, note, n[0] === "-"]]; })));
// Where the camera starts, in radians around the figure
const YAW = { squat: 0.8, push_up: 1.15, pike_push_up: 1.25, wall_handstand_push_up: 1.0, crunch: 1.2, side_bend: 0.2, jumping_jack: 0.25, chin_up: 0.55, pull_up: 2.6, hanging_leg_raise: 1.0, muscle_up: 0.9, dip: 0.9, inverted_row: 1.1, cat_cow: 1.25, standing_side_reach: 0.2, figure_four_stretch: 0.9, couch_stretch: 1.1, foam_roller_extension: 1.2,
  squat_barbell: 0.9, squat_dumbbell: 0.9, lunge: 1.1, deadlift: 1.0, romanian: 1.1, bridge: 1.2, calf_raise: 1.1, bench_press: 0.75, bench_press_dumbbell: 0.75, bench_press_close: 0.75, incline_press: 0.8, incline_press_bar: 0.8, fly: 0.5, incline_fly: 0.6, press: 0.6, seated_press: 0.5, side_raise: 0.25, front_raise: 0.9, rear_fly: 0.5, shrug: 0.4, bent_row: 1.0, bent_row_dumbbell: 1.0, seated_row: 1.0, pulldown: 0.55, kickback: 1.2, curl: 0.6, hammer_curl: 0.6, bar_curl: 0.6, skullcrusher: 1.1, lying_extension: 1.1 };
export const tag = (e) => (MOVES[e.n] ? `<i class="mv">Demo</i>` : "");
export const demo = (e) => { const m = MOVES[e.n]; return m && !off ? `<div class="demo" data-ex="${esc(e.id)}"></div>${m[1] ? `<p class="dim demonote">${m[1]}</p>` : ""}` : ""; };

const calm = matchMedia("(prefers-reduced-motion: reduce)"), box = document.createElement("div"); box.className = "demo3";
box.innerHTML = `<canvas id="demo3d" tabindex="0" role="img"></canvas><p class="wait" role="status">Loading the demo</p><button type="button" id="demoplay"></button>`;
const [cv, wait, btn] = box.children;
let rig, off = false, body = null, now = null, clip = null, t = 0, play = true, yaw = 0, drag = null, raf = 0, last = 0, seen = false, dirty = true, colors = new Float32Array(92), Q, bones, W;

// The live workout sits on top of the page, so it wins when both have an exercise open
export function place() {
  const at = document.querySelector("#live[open] .demo") || (document.querySelector("#live[open]") ? null : document.querySelector("#app .demo"));
  if (!at) { now = null; box.remove(); return; }
  const e = D.exById[at.dataset.ex], who = profile().sex, id = e.n + who;
  if (box.parentNode !== at) at.replaceChildren(box);
  if (now === id) { tick(); return; }
  now = id; clip = null; t = 0; play = !calm.matches; wait.hidden = false; wait.textContent = "Loading the demo"; label(); cv.style.visibility = "hidden";
  try { if (!rig) rig = new Rig(cv); } catch (x) { return lose(x); }
  const [name, , bare] = MOVES[e.n];
  Promise.all([loadFigure(who), loadMove(name, who)]).then(([f, m]) => {
    if (now !== id) return;
    if (body !== who) { rig.show(f); body = who; }
    yaw = YAW[name]; clip = { f, m, name }; paintMuscles(e); const I = m.info, lo = Math.min(0, I.lo[1]);
    Object.assign(clip, { mid: [I.mid[0], (lo + I.hi[1]) / 2, I.mid[2]], tall: (I.hi[1] - lo) / 2, wide: I.around });
    rig.scene(bare ? I.props.filter((p) => !/bell/.test(p.kind)) : I.props, [I.mid[0], I.mid[2], I.around * 1.5 + 0.2]);
    if (calm.matches) t = I.seconds * (I.loop ? 0.5 : 1);
    cv.setAttribute("aria-label", `Moving figure doing ${e.n}. Main muscle: ${mname(e.m)}. Left and right arrows turn it.`);
    wait.hidden = true; cv.style.visibility = ""; dirty = true; tick();
  }).catch((x) => { if (now !== id) return; console.warn("Demo off for now:", x.message); wait.textContent = "The demo did not load. The steps are below."; now = null; });
}
function lose(x) { console.warn("Demos off:", x.message); off = true; now = null; box.remove(); document.querySelectorAll(".demo, .demonote").forEach((d) => d.remove()); }
function paintMuscles(e) {
  const set = (i, hex, glow = 0) => colors.set([...lin(hex), glow], i * 4); BASE.forEach(([i, h]) => set(i, h)); set(0, "#6b3d36");
  MUSCLES.forEach((m, i) => (m === e.m ? set(i + 1, "#ff5a40", 1) : e.s.includes(m) ? set(i + 1, "#e2a648", 0.25) : set(i + 1, "#7a4038")));
}
function pose() {
  const { f, m } = clip, I = m.info, n = f.info.parent.length, end = I.seconds; let s = t;
  if (!I.loop) { const hold = 1, all = 2 * (end + hold); s %= all; s = s < end ? s : s < end + hold ? end : s < 2 * end + hold ? 2 * end + hold - s : 0; } else s %= end; // a stretch goes in, holds and comes back
  const x = (s / end) * (I.frames - 1), a = Math.min(Math.floor(x), I.frames - 2), k = x - a, M = I.moving.length;
  Q ??= new Float32Array(n * 4);
  I.still.forEach((j, i) => { for (let c = 0; c < 4; c++) Q[j * 4 + c] = m.held[i * 4 + c] / 32767; });
  I.moving.forEach((j, i) => { const p = (a * M + i) * 4, q = p + M * 4; let l = 0; for (let c = 0; c < 4; c++) { const v = m.turns[p + c] * (1 - k) + m.turns[q + c] * k; Q[j * 4 + c] = v; l += v * v; } l = Math.sqrt(l); for (let c = 0; c < 4; c++) Q[j * 4 + c] /= l; });
  bones ??= new Float32Array(n * 12); W ??= new Float32Array(n * 12);
  bonesOf(f.info, Q, [0, 1, 2].map((c) => m.root[a * 3 + c] * (1 - k) + m.root[a * 3 + 3 + c] * k), bones, W); rig.pose(bones); rig.carry(bones);
}
function paint() {
  const w = cv.width, h = cv.height, P = 0.16, half = clip.tall * Math.cos(P) + clip.wide * Math.sin(P), k = Math.min(1 / (half * 1.16), w / h / (clip.wide * 1.16));
  pose(); rig.draw({ yaw, pitch: P, mid: clip.mid, zoom: [(k * h) / w, k], colors });
}
function tick() { if (!raf && clip && seen) { last = performance.now(); raf = requestAnimationFrame(step); } }
function step(n) {
  raf = 0; if (!clip || !seen || !box.isConnected || rig.gl.isContextLost()) return; const dt = Math.min(0.1, (n - last) / 1000); last = n;
  if (play) { t += dt; dirty = true; } if (dirty) { dirty = false; paint(); } if (play || drag) raf = requestAnimationFrame(step);
}
addEventListener("fp-look", () => { dirty = true; tick(); });
const label = () => { btn.textContent = play ? "Pause" : "Play"; };
btn.addEventListener("click", () => { play = !play; label(); tick(); });
cv.addEventListener("pointerdown", (e) => { if (e.button || drag) return; drag = { id: e.pointerId, x: e.clientX, go: e.pointerType === "mouse" }; if (drag.go) cv.setPointerCapture(e.pointerId); });
cv.addEventListener("pointermove", (e) => { if (e.pointerId !== drag?.id) return; if (!drag.go) { if (Math.abs(e.clientX - drag.x) < 7) return; drag.go = true; drag.x = e.clientX; cv.setPointerCapture(e.pointerId); } yaw += (e.clientX - drag.x) * 0.011; drag.x = e.clientX; dirty = true; tick(); });
for (const k of ["pointerup", "pointercancel", "lostpointercapture"]) cv.addEventListener(k, (e) => { if (e.pointerId === drag?.id) drag = null; });
cv.addEventListener("keydown", (e) => { const d = { ArrowLeft: -0.3, ArrowRight: 0.3 }[e.key]; if (d) { e.preventDefault(); yaw += d; dirty = true; tick(); } });
cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); clip = null; });
cv.addEventListener("webglcontextrestored", () => { rig = body = now = null; place(); });
new ResizeObserver(() => { const s = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * s), h = Math.round(cv.clientHeight * s); if (w && h && (w !== cv.width || h !== cv.height)) { cv.width = w; cv.height = h; dirty = true; if (clip && rig) paint(); tick(); } }).observe(cv);
new IntersectionObserver((l) => { seen = l.at(-1).isIntersecting; dirty = true; tick(); }).observe(cv);
