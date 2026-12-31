import { $, esc, cap, int, get, set, keys, D, seg, clamp, uid, day, addDays, parseDay, niceDay, toast, save, profile, PROFILE, targets, micro, NUT, food, nut, lb, grams, dumpAll, syncText } from "./core.js";
import { search, addMine, macroBar } from "./meals.js";
import { mname } from "./train.js";

const AT = [["b", "Breakfast"], ["l", "Lunch"], ["d", "Dinner"], ["s", "Snacks"]];
let cur = day(), q = "", at = null, pickId = null, showAll = false;
const now = () => { const h = new Date().getHours(); return h < 11 ? "b" : h < 15 ? "l" : h < 17 ? "s" : h < 22 ? "d" : "s"; };
const log = (d = cur) => get("log-" + d, []) || [];
const allItems = (L) => L.flatMap((e) => e.items);
const fmt = (v, u) => `${v >= 100 ? int(v) : v >= 10 ? v.toFixed(0) : v.toFixed(1)} ${u}`;

function results() { const e = $("#foodres"); if (!e) return; const R = search(q, 25, true); e.innerHTML = R.map((f) => `<li><button data-act="fpick" data-v="${esc(f[0])}" aria-expanded="${String(pickId) === String(f[0])}"><span>${esc(f[1])}</span><small>${int(f[3][0] || 0)} kcal per 100 g</small></button>${String(pickId) === String(f[0]) ? portion(f) : ""}</li>`).join("") || (q ? `<li class="empty">No match. Try one word, or add it from a label.</li>` : ""); if (pickId) prev(); }
const portions = (f) => [...f[4], ["grams", 1], ["ounces", 28.35]];
const portion = (f) => `<div class="portion"><label class="fld">Amount<input id="pamt" inputmode="decimal" value="${f[4].length ? 1 : 100}" data-in="pamt"></label><label class="fld">Portion<select id="punit" data-chg="punit">${portions(f).map(([n, g], i) => `<option value="${i}">${esc(n)}${g > 1 && n !== "ounces" ? ` (${int(g)} g)` : ""}</option>`).join("")}</select></label><label class="fld">Meal<select id="pat" data-chg="pat">${AT.map(([k, n]) => `<option value="${k}" ${k === (at || now()) ? "selected" : ""}>${n}</option>`).join("")}</select></label><p id="pprev" class="dim"></p><button class="btn" data-act="fadd">Add to ${esc(niceDay(cur).toLowerCase())}</button></div>`;
const grab = () => { const f = food(pickId); return f && { f, g: (parseFloat($("#pamt").value) || 0) * portions(f)[$("#punit").value][1] }; };
function prev() { const x = grab(), e = $("#pprev"); if (x && e) { const t = nut([{ id: x.f[0], g: x.g }]).t; e.textContent = `${int(t[0])} kcal, protein ${int(t[1])} g, fat ${int(t[2])} g, carbs ${int(t[3])} g`; } }

function microRows(t, miss, n) {
  const T = micro(), idx = [4, 5, 6, 7, 8, ...NUT.keys()].filter((v, i, a) => v > 3 && a.indexOf(v) === i);
  const R = idx.map((i) => { const [k, name, u] = NUT[i], g = T[k], pc = g ? (t[i] / g.v) * 100 : null; return { name, u, v: t[i], g, pc, miss: miss[i] }; });
  const fixed = R.slice(0, 5), rest = R.slice(5).sort((a, b) => a.pc - b.pc), L = [...fixed, ...rest];
  return `<div class="micros">${(showAll ? L : L.slice(0, 13)).map((r) => `<div class="mic${r.g?.max && r.pc > 100 ? " over" : !r.g?.max && r.pc >= 100 ? " met" : ""}"><span>${r.name}${r.miss ? `<i title="${r.miss} of ${n} foods have no value for this">*</i>` : ""}</span><b>${fmt(r.v, r.u)}</b><small>${r.g ? (r.g.max ? `limit ${fmt(r.g.v, r.u)}` : `${int(r.pc)}% of ${fmt(r.g.v, r.u)}`) : "no target"}</small><div class="bar"><i style="width:${r.g ? clamp(r.pc, 0, 100) : 0}%"></i></div></div>`).join("")}</div><div class="btns"><button data-act="allm">${showAll ? "Show fewer" : `Show all ${L.length}`}</button></div>${L.some((r) => r.miss) ? `<p class="dim">* USDA has no value for this in at least one food you logged, so the real total may be higher.</p>` : ""}`;
}
function weightChart() {
  const w = get("weights", {}) || {}, us = profile().us, P = Object.entries(w).sort().slice(-60).map(([d, kg]) => [parseDay(d) / 864e5, us ? lb(kg) : kg, d]); if (P.length < 2) return P.length ? `<p class="dim">Logged ${P[0][1].toFixed(1)} ${us ? "lb" : "kg"}. A line appears after the second weigh-in.</p>` : `<p class="dim">No weigh-ins yet.</p>`;
  const x0 = P[0][0], x1 = P.at(-1)[0], ys = P.map((p) => p[1]), lo = Math.min(...ys) - 1, hi = Math.max(...ys) + 1, X = (v) => 4 + ((v - x0) / (x1 - x0)) * 292, Y = (v) => 92 - ((v - lo) / (hi - lo)) * 84, df = ys.at(-1) - ys[0], u = us ? "lb" : "kg";
  return `<p><b class="big">${ys.at(-1).toFixed(1)} ${u}</b> ${df ? `${df > 0 ? "up" : "down"} ${Math.abs(df).toFixed(1)} ${u} since ${niceDay(P[0][2], { month: "short", day: "numeric" })}` : ""}</p><svg class="wt" viewBox="0 0 300 100" role="img" aria-label="Body weight over time"><polyline points="${P.map((p) => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(" ")}"/><circle cx="${X(x1)}" cy="${Y(ys.at(-1))}" r="4"/></svg>`;
}
export function trackView() {
  const L = log(), { t, miss } = nut(allItems(L)), T = targets(), n = allItems(L).length, left = T.kcal - t[0], p = profile();
  const wk = Array.from({ length: 7 }, (_, i) => addDays(cur, i - 6)).map((d) => [d, nut(allItems(log(d))).t[0]]), mx = Math.max(T.kcal * 1.15, ...wk.map((x) => x[1])), logged = wk.filter((x) => x[1]);
  const W = (get("workouts", []) || []), since = addDays(day(), -6), sets = {}; for (const w of W) if (w.day >= since) for (const i of w.items) { const e = D.exById[i.id]; if (e) sets[e.m] = (sets[e.m] || 0) + i.sets.length; }
  const S = Object.entries(sets).sort((a, b) => b[1] - a[1]);
  const recent = [...new Set(keys("log-").slice(-14).reverse().flatMap((k) => (get(k) || []).flatMap((e) => (e.items.length === 1 ? [String(e.items[0].id)] : []))))].slice(0, 8);
  return `<section class="page"><div class="dayhead"><button data-act="dprev" aria-label="Day before">&lsaquo;</button><h1>${esc(niceDay(cur))}</h1><button data-act="dnext" aria-label="Day after" ${cur >= day() ? "disabled" : ""}>&rsaquo;</button></div>
  <div class="track"><div>
    <div class="kcal"><p><b class="huge">${int(t[0])}</b> of ${int(T.kcal)} kcal</p><p>${left >= 0 ? `${int(left)} left` : `${int(-left)} over`} <button class="link" data-act="profile">Change targets</button></p><div class="bar big"><i style="width:${clamp((t[0] / T.kcal) * 100, 0, 100)}%"></i></div>
    <div class="mac">${[["Protein", 1, T.p], ["Fat", 2, T.f], ["Carbs", 3, T.c]].map(([nm, i, g], j) => `<div><span>${nm}</span><b>${int(t[i])}<small> of ${g} g</small></b><div class="bar"><i class="m${j}" style="width:${clamp((t[i] / g) * 100, 0, 100)}%"></i></div></div>`).join("")}</div>${p.set || p.own ? "" : `<p class="note">These targets are for a sample person. Enter your numbers to make them yours.</p>`}</div>
    <h2>Add food</h2><input type="search" id="foodq" data-in="foodq" value="${esc(q)}" placeholder="Search 7,793 USDA foods" aria-label="Search foods" autocomplete="off"><p class="dim tip">Pick raw or cooked to match how you weighed it.</p><ul id="foodres" class="res"></ul>
    ${recent.length && !q ? `<div class="chips">${recent.map((id) => { const f = food(id); return f ? `<button data-act="frec" data-v="${esc(id)}">${esc(f[1].split(",").slice(0, 2).join(",").slice(0, 34))}</button>` : ""; }).join("")}</div>` : ""}
    <div class="btns"><button data-act="custom" data-v="log">Add from a label</button><button data-act="copyday">Copy the day before</button></div>
    ${AT.map(([k, nm]) => { const E = L.filter((e) => e.at === k); return E.length ? `<h3>${nm}</h3><ul class="log">${E.map((e) => { const x = nut(e.items).t; return `<li><span><b>${esc(e.name)}</b><small>${e.items.length === 1 ? grams(e.items[0].g) + ", " : ""}protein ${int(x[1])} g</small></span><span class="num">${int(x[0])}<small>kcal</small></span><button data-act="ldel" data-v="${esc(e.u)}" aria-label="Remove ${esc(e.name)}">Remove</button></li>`; }).join("")}</ul>` : ""; }).join("") || `<p class="empty">Nothing logged. Search above, or tap Log this meal on the Meals tab.</p>`}
  </div><div>
    <h2>Vitamins and minerals</h2>${n ? microRows(t, miss, n) : `<p class="dim">Log a food to see fiber, sodium and 25 more nutrients against daily targets.</p>`}
    <h2>Last 7 days</h2>${logged.length ? `<div class="week" role="img" aria-label="Calories for the last 7 days">${wk.map(([d, v]) => `<div><span>${v ? int(v) : ""}</span><i style="height:${(v / mx) * 100}%" class="${v > T.kcal * 1.05 ? "hi" : ""}"></i><small>${parseDay(d).toLocaleDateString("en-US", { weekday: "narrow" })}</small></div>`).join("")}<hr style="bottom:calc(${(T.kcal / mx) * 100}% * .78 + 22px)"></div><p class="dim">${logged.length ? `Average ${int(logged.reduce((a, x) => a + x[1], 0) / logged.length)} kcal over ${logged.length} logged day${logged.length > 1 ? "s" : ""}. ` : ""}The line is your target.</p>` : `<p class="dim">Your daily calories show here once you log food.</p>`}
  </div><div>
    <h2>Body weight</h2>${weightChart()}<form class="inline" data-form="weight"><input id="wtin" inputmode="decimal" placeholder="${p.us ? "Pounds" : "Kilograms"}" aria-label="Weight in ${p.us ? "pounds" : "kilograms"}"><button class="btn ghost">Log for ${esc(niceDay(cur).toLowerCase())}</button></form>
  </div><div>
    <h2>Training, last 7 days</h2>${S.length ? `<div class="sets">${S.map(([m, v]) => `<div><span>${cap(mname(m))}</span><div class="bar"><i style="width:${(v / S[0][1]) * 100}%"></i></div><b>${v} set${v > 1 ? "s" : ""}</b></div>`).join("")}</div>` : `<p class="dim">Finish a workout and your sets per muscle show here.</p>`}
    ${W.length ? `<ul class="log">${W.slice(-6).reverse().map((w) => `<li><span><b>${esc(w.name)}</b><small>${esc(niceDay(w.day))}, ${w.min} min, ${((n) => `${n} set${n === 1 ? "" : "s"}`)(w.items.reduce((a, i) => a + i.sets.length, 0))}</small></span><button data-act="wdel" data-v="${esc(w.id)}" aria-label="Remove ${esc(w.name)}">Remove</button></li>`).join("")}</ul>` : ""}
  </div></div>
  <footer class="foot"><h2>Your data</h2><p id="sync">${syncText}</p><div class="btns"><button data-act="csvlog">Download food log (CSV)</button><button data-act="backup">Download backup</button><label class="filebtn">Restore backup<input type="file" id="restore-file" accept=".json" data-chg="restore"></label></div>
  <details><summary>Sources and limits</summary><ul><li>Nutrition: USDA FoodData Central, SR Legacy (April 2018), public domain. It covers basic foods, few brands.</li><li>Exercises: free-exercise-db, public domain (Unlicense), plus 28 basic moves written for this app.</li><li>3D figure: <a href="https://github.com/robin38n/human-muscle-rig" target="_blank" rel="noopener">human-muscle-rig</a> © 2026 Robin Neubauer, licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Adapted from <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/" target="_blank" rel="noopener">BodyParts3D</a>, © The Database Center for Life Science licensed under CC Attribution 4.0 International. Changed here: hidden parts removed, recolored, its clips stored smaller. The weighted lifts are new and were made for this app on that figure. No trainer has checked them.</li><li>Flat body map, shown when 3D cannot run: react-native-body-highlighter by Hicham El Abbassi, MIT license.</li><li>Calories: Mifflin-St Jeor formula. Vitamin and mineral targets: US and Canada Dietary Reference Intakes for adults.</li><li>Meal nutrition uses raw weights, so vitamins lost in cooking are not subtracted.</li><li>These are estimates for healthy adults, not medical advice. If you are pregnant, have a condition or have had an eating disorder, ask a clinician first.</li></ul></details></footer></section>`;
}
export const after = () => results();

/* Targets */
const answer = (T) => `<p><b class="huge">${int(T.kcal)}</b> kcal a day</p>${macroBar([0, T.p, T.f, T.c])}<p>Protein ${T.p} g, fat ${T.f} g, carbs ${T.c} g</p><p class="dim">${T.own ? "Your own numbers." : T.low ? "Held at a safe minimum. Going lower needs a clinician." : `You burn about ${int(T.burn)}. ${T.kcal > T.burn ? `This adds ${int(T.kcal - T.burn)} so muscle has something to grow from.` : T.kcal < T.burn - 5 ? `This is ${int(T.burn - T.kcal)} less.` : "This holds your weight."}`} An estimate for ages 18 to 90. Watch your weight for two weeks and adjust.</p>`;
export function profileSheet() {
  const p = profile(), T = targets(), us = p.us, h = p.cm / 2.54, s = $("#sheet");
  s.innerHTML = `<h2>How much to eat a day</h2><div class="who">${seg("psex", p.sex, [["men", "Men"], ["women", "Women"]])}${seg("pus", us ? "us" : "si", [["us", "lb, ft"], ["si", "kg, cm"]])}</div><h3>Goal</h3>${seg("pgoal", p.goal, [["lose", "Lose fat"], ["stay", "Stay the same"], ["build", "Build muscle"]])}<h3>Training a week</h3>${seg("pact", p.act, [["none", "None"], ["low", "1 to 3 days"], ["mid", "3 to 5 days"], ["high", "6 to 7 days"]])}
  <div class="nums"><label class="fld">Weight, ${us ? "lb" : "kg"}<input id="pw" inputmode="decimal" data-chg="pnum" value="${(us ? lb(p.kg) : p.kg).toFixed(0)}"></label>${us ? `<label class="fld">Feet<input id="pft" inputmode="numeric" data-chg="pnum" value="${Math.floor(Math.round(h) / 12)}"></label><label class="fld">Inches<input id="pin_h" inputmode="numeric" data-chg="pnum" value="${Math.round(h) % 12}"></label>` : `<label class="fld">Height, cm<input id="pcm" inputmode="numeric" data-chg="pnum" value="${Math.round(p.cm)}"></label>`}<label class="fld">Age<input id="page" inputmode="numeric" data-chg="pnum" value="${p.age}"></label></div>
  <div class="answer" id="answer">${answer(T)}</div>
  <details ${p.own ? "open" : ""}><summary>Set my own numbers</summary><div class="nums">${[["kcal", "Calories"], ["p", "Protein, g"], ["f", "Fat, g"], ["c", "Carbs, g"]].map(([k, n]) => `<label class="fld">${n}<input id="own-${k}" inputmode="numeric" value="${T[k]}"></label>`).join("")}</div><div class="btns"><button data-act="own">Use these</button>${p.own ? `<button data-act="unown">Go back to the formula</button>` : ""}</div></details><p class="keep"><button class="btn" data-act="pdone">Save</button></p>`;
  if (!s.open) s.showModal();
}
// Text that changes height waits until a press in progress is over, so that Save does not move from under the finger.
let held = false;
addEventListener("pointerdown", () => { held = true; }, true); for (const t of ["pointerup", "pointercancel"]) addEventListener(t, () => { held = false; }, true);
const calmly = (f) => setTimeout(() => (held ? calmly(f) : f()), 80);
const OWN = ["kcal", "p", "f", "c"];
// What was typed since the form was last drawn or read. A field that was not touched keeps its exact saved value.
function typed() {
  const p = profile(), o = {}, ch = (id) => { const e = $(id); return e && e.value.trim() !== e.defaultValue; }, num = (id) => { const e = $(id); return e ? parseFloat(e.value.replace(",", ".")) : NaN; };
  let bad = "";
  if (ch("#pw")) { const kg = p.us ? num("#pw") / 2.20462 : num("#pw"); if (kg >= 30 && kg <= 250) o.kg = kg; else bad = p.us ? "Weight must be 67 to 551 lb" : "Weight must be 30 to 250 kg"; }
  if (ch("#pft") || ch("#pin_h") || ch("#pcm")) { const cm = p.us ? (num("#pft") * 12 + (num("#pin_h") || 0)) * 2.54 : num("#pcm"); if (cm >= 120 && cm <= 230) o.cm = cm; else bad = p.us ? "Height must be 4 ft to 7 ft 6 in" : "Height must be 120 to 230 cm"; }
  if (ch("#page")) { const a = Math.round(num("#page")); if (a >= 18 && a <= 90) o.age = a; else bad = "Age must be 18 to 90"; }
  if (Object.keys(o).length) { o.own = null; o.set = true; }
  if (OWN.some((k) => ch("#own-" + k))) { const w = Object.fromEntries(OWN.map((k) => [k, Math.round(num("#own-" + k))])); if (w.kcal >= 800 && w.kcal <= 8000 && [w.p, w.f, w.c].every((x) => x >= 1 && x < 1500)) { o.own = w; o.set = true; } else bad = "Calories must be 800 to 8,000, and each macro at least 1 g"; }
  return { o, bad };
}
const pput = (o) => { set("profile", { ...profile(), ...typed().o, ...o, set: true }); profileSheet(); return "keep"; };
let customFor = "log";
function customSheet() {
  const s = $("#sheet"); s.innerHTML = `<h2>Add a food from its label</h2><form data-form="custom"><label class="fld">Name<input id="cname" required maxlength="80" autocomplete="off"></label><div class="nums"><label class="fld">Serving, g<input id="cg" inputmode="decimal" required></label>${[["ckcal", "Calories"], ["cp", "Protein, g"], ["cf", "Fat, g"], ["cc", "Carbs, g"]].map(([i, n]) => `<label class="fld">${n}<input id="${i}" inputmode="decimal" required></label>`).join("")}${[["cfib", "Fiber, g"], ["csug", "Sugars, g"], ["csat", "Sat. fat, g"], ["cna", "Sodium, mg"], ["cca", "Calcium, mg"], ["cfe", "Iron, mg"], ["ck", "Potassium, mg"]].map(([i, n]) => `<label class="fld">${n}<input id="${i}" inputmode="decimal" placeholder="optional"></label>`).join("")}</div><p id="cerr" class="note" hidden></p><div class="btns"><button class="btn">Save food</button><button type="button" data-act="close">Close</button></div></form>`; if (!s.open) s.showModal();
}
export const acts = {
  dprev: () => { cur = addDays(cur, -1); pickId = null; }, dnext: () => { if (cur < day()) cur = addDays(cur, 1); pickId = null; }, allm: () => { showAll = !showAll; },
  fpick: (v) => { pickId = String(pickId) === v ? null : v; results(); return "keep"; }, frec: (v) => { const f = food(v); q = f[1]; pickId = v; },
  fadd: () => { const x = grab(); if (!x || !(x.g > 0) || x.g > 20000) { toast("Enter an amount"); return "keep"; } at = null; set("log-" + cur, [...log(), { u: uid(), at: $("#pat").value, name: x.f[1], items: [{ id: x.f[0], g: Math.round(x.g * 10) / 10 }] }]); q = ""; pickId = null; toast("Added"); },
  ldel: (v) => { set("log-" + cur, log().filter((e) => e.u !== v)); toast("Removed"); }, wdel: (v) => set("workouts", get("workouts", []).filter((w) => w.id !== v)),
  copyday: () => { const y = log(addDays(cur, -1)); if (!y.length) { toast("Nothing was logged the day before"); return "keep"; } set("log-" + cur, [...log(), ...y.map((e) => ({ ...e, u: uid() }))]); toast("Copied"); },
  profile: () => { profileSheet(); return "keep"; }, psex: (v) => pput({ sex: v }), pus: (v) => pput({ us: v === "us" }), pgoal: (v) => pput({ goal: v, own: null }), pact: (v) => pput({ act: v, own: null }), unown: () => pput({ own: null }),
  own: () => { const { bad } = typed(); if (bad) { toast(bad); return "keep"; } return pput({ own: Object.fromEntries(OWN.map((k) => [k, Math.round(parseFloat($("#own-" + k).value))])) }); },
  pdone: () => { const { o, bad } = typed(); if (bad) { toast(bad); return "keep"; } set("profile", { ...profile(), ...o, set: true }); $("#sheet").close(); toast("Your numbers are saved"); return "targets"; }, custom: (v) => { customFor = v; customSheet(); return "keep"; },
  csvlog: () => { const H = ["Day", "Meal", "Entry", "Food", "Grams", ...NUT.map(([, n, u]) => `${n} (${u})`)], R = [H]; for (const k of keys("log-")) for (const e of get(k) || []) for (const i of e.items) { const f = food(i.id); if (f) R.push([k.slice(4), AT.find((a) => a[0] === e.at)?.[1], e.name, f[1], i.g, ...f[3].map((v) => (v == null ? "" : +((v * i.g) / 100).toFixed(2)))]); } save("full-plate-food-log.csv", "\ufeff" + R.map((r) => r.map((c) => { c = String(c ?? ""); if (/^[=+@\t\r-]/.test(c)) c = "'" + c; return `"${c.replace(/"/g, '""')}"`; }).join(",")).join("\r\n"), "text/csv"); return "keep"; },
  backup: () => { save(`full-plate-backup-${day()}.json`, JSON.stringify({ app: "full-plate", v: 1, data: dumpAll() }), "application/json"); return "keep"; },
};
export const inp = { foodq: (e) => { q = e.value; pickId = null; results(); }, pamt: prev };
export const chg = {
  punit: () => { const f = food(pickId), g = portions(f)[$("#punit").value]; if (g[0] === "grams" && $("#pamt").value === "1") $("#pamt").value = 100; prev(); return "keep"; }, pat: (e) => { at = e.value; return "keep"; },
  // Saves as you go and updates the answer in place. Never redraws the form: that would drop what is being typed and the tap on Save.
  pnum: () => { const { o } = typed(), own = OWN.some((k) => $("#own-" + k).value !== $("#own-" + k).defaultValue); if (own) delete o.own; if (!Object.keys(o).length) return "keep"; set("profile", { ...profile(), ...o }); const T = targets(), done = (id) => { const e = $(id); if (e) e.defaultValue = e.value.trim(); };
    if (o.kg) done("#pw"); if (o.age) done("#page"); if (o.cm) ["#pft", "#pin_h", "#pcm"].forEach(done); if (!own) for (const k of OWN) { const e = $("#own-" + k); e.value = e.defaultValue = T[k]; } calmly(() => { const e = $("#answer"); if (e) e.innerHTML = answer(targets()); }); return "keep"; },
  restore: async (e) => { try { const j = JSON.parse(await e.files[0].text()); if (j.app !== "full-plate" || typeof j.data !== "object") throw 0; for (const [k, v] of Object.entries(j.data)) if (/^[\w-]{1,40}$/.test(k)) set(k, v); toast("Backup restored"); location.reload(); } catch { toast("That file is not a Full Plate backup"); return "keep"; } },
};
export const forms = {
  weight: () => { const v = parseFloat($("#wtin").value), kg = profile().us ? v / 2.20462 : v; if (!(kg >= 30 && kg <= 300)) { toast("Enter a weight"); return "keep"; } set("weights", { ...(get("weights", {}) || {}), [cur]: Math.round(kg * 100) / 100 }); toast("Weight logged"); },
  custom: () => { const v = (i) => { const x = parseFloat($("#" + i).value); return x >= 0 ? x : null; }, g = v("cg"), bad = (t) => { const e = $("#cerr"); e.hidden = false; e.textContent = t; return "keep"; }; if (!(g > 0)) return bad("Serving size must be more than 0 g."); const m = [v("ckcal"), v("cp"), v("cf"), v("cc")]; if (m.includes(null)) return bad("Fill in calories, protein, fat and carbs."); if (m[1] + m[2] + m[3] > g * 1.05) return bad("Protein, fat and carbs add up to more than the serving weight. Check the numbers.");
    const N = NUT.map(() => null), put = (i, x) => { if (x != null) N[i] = +((x * 100) / g).toFixed(3); }; m.forEach((x, i) => put(i, x)); [[4, "cfib"], [5, "csug"], [6, "csat"], [8, "cna"], [10, "cca"], [11, "cfe"], [9, "ck"]].forEach(([i, id]) => put(i, v(id)));
    const id = "c" + uid(), name = $("#cname").value.trim() || "My food"; set("foods", [...(get("foods", []) || []), [id, name, 0, N, [["1 serving", g]]]]); $("#sheet").close(); if (customFor === "kitchen") { addMine(id); return "replan"; } q = name; pickId = id; toast("Saved. Choose how much you had."); },
};
