import { $, esc, cap, list, int, get, set, D, seg, step, clamp, rng, uid, day, toast, save, copy, caps, profile, targets, food, nut, grams, NUT } from "./core.js";
import { FOODS, GROUPS, ROLE_TAGS, DEFAULT, MEALS, SAUCES, FLAVORS, SUITS, low } from "./kitchen.js";

const SLOTN = { b: "Breakfast", l: "Lunch", d: "Dinner", s: "Snack" }, SHARE = { b: 0.25, l: 0.3, d: 0.33, s: 0.12 };
const M0 = { picked: DEFAULT, mine: [], days: 3, at: ["b", "l", "d", "s"], people: 1, others: 2000, seed: 1, plan: null, off: [], avoid: [] };
export const meals = () => ({ ...M0, ...get("meals", {}) });
const put = (o) => set("meals", { ...meals(), ...o });
export const kitchen = () => [...FOODS, ...meals().mine];
const SAUCE = Object.fromEntries(SAUCES.map((f) => [f.key, f])), FLAVOR = Object.fromEntries(FLAVORS.map((x) => [x.id, x]));
const byKey = (k) => SAUCE[k] || kitchen().find((f) => f.key === k);
export const scale = (m = meals()) => 1 + (m.people - 1) * clamp(m.others / targets().kcal, 0.2, 3); // portions like mine

/* Plan */
function options(tpl, picked, uses, r) { // picks the least used food that fits each slot
  const f = {}, taken = new Set();
  for (const s of tpl.slots) {
    const fit = picked.filter((x) => !taken.has(x.key) && (!"prvw".includes(s.k) || x.role === (s.k === "w" ? "v" : s.k)) && (x.tags.some((t) => s.tags.includes(t)) || s.tags.includes(x.key))).map((x) => [x, (uses[x.key] || 0) + r() * 0.9 - (x.tags.includes("mine") ? 0.5 : 0)]).sort((a, b) => a[1] - b[1]);
    if (!fit.length) { if (s.opt) continue; return null; }
    f[s.k] = fit[0][0]; taken.add(fit[0][0].key);
  }
  tpl.fix?.(f); return f;
}
const kind = (f) => (!f ? "s" : f.tags.includes("egg") ? "e" : f.tags.includes("fish") || f.key === "tuna" ? "f" : f.tags.some((t) => ["bean", "tofu", "lentil"].includes(t)) ? "b" : "m");
const FRESH = new Set(["z-garlic", "z-ginger", "z-lemon", "z-lime", "z-cilantro", "z-basil"]);
// A flavor whose bottles are already on the list costs less than one that adds another bottle
const room = (uses) => 5 + Math.floor(meals().days / 7) - Object.keys(uses).filter((k) => k.startsWith("z-") && !FRESH.has(k)).length; // keeps the shopping list short
const bottles = (x, uses) => Object.keys(x.z).filter((k) => !uses["z-" + k] && !FRESH.has("z-" + k)).length;
const MEATY = ["meat", "ground", "fish", "egg", "yog", "cheese", "milk", "deli"], DAIRY = ["yog", "cheese", "milk"];
const fits = (x, picked) => { const has = (T) => picked.some((f) => "px".includes(f.role) && f.tags.some((t) => T.includes(t))); return !((x.z.parmesan || x.z.pesto) && !has(DAIRY)) && !(x.z.honey && !has(MEATY)); };
function flavor(t, f, memo, r, off, uses, picked) { // the least used flavor that suits the dish and its protein
  const k = t.sweet ? "s" : kind(f.p), ok = t.sweet ? null : (SUITS[t.hot] || "").split(" "); if (!t.sweet && !t.hot) return null;
  return FLAVORS.filter((x) => !off.includes(x.id) && fits(x, picked) && bottles(x, uses) <= Math.max(0, room(uses)) && x.on.includes(k) && (!ok || ok.includes(x.id)) && !(x.id === "satay" && f.x?.tags.includes("cheese"))).map((x) => [x, (memo["~" + x.id] || 0) * 1.6 + bottles(x, uses) * 1.3 + r() * 1.5]).sort((a, b) => a[1] - b[1])[0]?.[0] || null;
}
const sig = (x) => [x.id, x.st, x.g.p?.key, x.g.v?.key || x.g.r?.key].join("|"), kin = (x) => x.id + "|" + (x.g.p?.key || "") ;
/* Picks one meal. memo counts what the plan already has: dishes, flavors, and what yesterday used. The lowest score wins. */
function pick(at, picked, uses, r, memo, day, off, avoid) {
  let best = null;
  for (const t of MEALS) {
    if (!t.at.includes(at) || (t.needs && off.includes(t.needs))) continue;
    if (t.fixed && bottles({ z: t.fixed }, uses) > Math.max(0, room(uses))) continue;
    const f = options(t, picked, uses, r); if (!f) continue;
    const st = flavor(t, f, memo, r, off, uses, picked), x = { at, id: t.id, g: {} }; if (st) x.st = st.id;
    for (const s of t.slots) if (f[s.k]) x.g[s.k] = { key: f[s.k].key, g: f[s.k].g * s.x };
    for (const [k, g] of Object.entries({ ...t.fixed, ...st?.z })) x.g["z" + k] = { key: "z-" + k, g };
    const main = at === "l" || at === "d", p = f.p?.key;
    const s = (memo[t.id] || 0) * 4 + (memo[kin(x)] || 0) * 3 + (main && day.has(p) ? 5 : 0) + (day.has(t.id) ? 6 : 0) + (main ? (uses[p] || 0) * 0.7 : 0) + (st ? (memo["~" + st.id] || 0) * 0.8 + bottles(st, uses) * 0.7 : 0.6) + (avoid.includes(sig(x)) ? 8 : avoid.includes(kin(x)) ? 1.5 : 0) + r() * 2.5;
    if (!best || s < best.s) best = { x, s };
  }
  if (!best) return null;
  const x = best.x, add = (k) => { memo[k] = (memo[k] || 0) + 1; }; add(x.id); add(kin(x)); if (x.st) add("~" + x.st); day.add(x.id); if (at === "l" || at === "d") day.add(x.g.p?.key);
  for (const v of Object.values(x.g)) uses[v.key] = (uses[v.key] || 0) + 1;
  return { x, s: best.s };
}
const share = (at) => at.reduce((s, a) => s + SHARE[a], 0);
function fit(ms, at) { // sizes the portions of a day to the calorie, protein and fat targets
  const T = targets(), w = share(at), want = { kcal: T.kcal * w, p: T.p * w, f: T.f * w }, base = ms.map((m) => Object.values(m.g).map((x) => ({ x, f: byKey(x.key), g0: x.g }))).flat().filter((i) => i.f && food(i.f.id));
  const mult = { p: 1, c: 1, x: 1 }, cls = (i) => (i.f.role === "p" ? "p" : i.f.role === "x" ? "x" : i.f.role === "v" || i.f.role === "s" ? null : "c");
  const sum = (n, k) => base.reduce((s, i) => (k && cls(i) !== k ? s : s + ((food(i.f.id)[3][n] || 0) * i.g0 * (mult[cls(i)] || 1)) / 100), 0);
  const solve = (k, n, goal, a, b) => { const own = sum(n, k); if (own > 0.5) mult[k] = clamp((mult[k] * (goal - (sum(n) - own))) / own, a, b); };
  for (let i = 0; i < 12; i++) { solve("p", 1, want.p, 0.5, 2.2); solve("x", 2, want.f, 0.4, 1.8); solve("c", 0, want.kcal, 0.5, 1.7); }
  if (sum(0) < want.kcal * 0.97) solve("c", 0, want.kcal, 0.5, 2.1); // more carbs before more fat
  if (sum(0) < want.kcal * 0.97) solve("x", 0, want.kcal, 0.4, 2.4);
  if (sum(0) < want.kcal * 0.97) solve("p", 0, want.kcal, 0.5, 2.6);
  if (sum(0) < want.kcal * 0.97) solve("c", 0, want.kcal, 0.5, 2.6);
  if (sum(0) > want.kcal * 1.03) { solve("c", 0, want.kcal, 0.25, 2.6); solve("x", 0, want.kcal, 0.15, 1.8); solve("p", 0, want.kcal, 0.5, 2.6); }
  for (const i of base) if (i.f.role !== "s") i.x.g = Math.max(i.f.step, Math.round((i.g0 * (mult[cls(i)] || 1)) / i.f.step) * i.f.step);
}
export function plan(seed, avoid = meals().avoid) {
  const m = meals(), r = rng(seed * 7919 + 13), picked = m.picked.map(byKey).filter((f) => f && food(f.id)), days = []; let uses = {}, memo = {};
  for (let d = 0; d < m.days; d++) { // tries several menus for the day, then weighs how close it is to target against how much it repeats
    let best = null;
    for (let k = 0; k < 24; k++) { const u = { ...uses }, c = { ...memo }, today = new Set(), got = ["b", "l", "d", "s"].filter((a) => m.at.includes(a)).map((a) => pick(a, picked, u, r, c, today, m.off, avoid)).filter(Boolean), ms = got.map((x) => x.x); fit(ms, m.at); const e = Math.max(0, miss(ms, m.at) - 0.03) * 110 + got.reduce((s, x) => s + x.s, 0); if (!best || e < best.e) best = { ms, u, c, e }; }
    days.push(best.ms); uses = best.u; memo = best.c; }
  put({ plan: days, seed, avoid, key: planKey() });
}
function miss(ms, at) { const T = targets(), w = share(at), t = nut(ms.flatMap(items)).t; const k = Math.abs(t[0] / (T.kcal * w) - 1); return k + 8 * Math.max(0, k - 0.05) + 3 * Math.max(0, 0.9 - t[1] / (T.p * w)) + Math.max(0, 0.95 - t[1] / (T.p * w)) + 0.6 * Math.max(0, t[1] / (T.p * w) - 1.2) + 0.8 * Math.max(0, t[2] / (T.f * w) - 1.12); }
const planKey = () => { const T = targets(); return "3:" + [...meals().picked].sort().join() + meals().off.join() + [T.kcal, T.p, T.f]; };
export function ensureMeals() { const p = meals().plan; if (!p || p.some((d) => d.some((x) => x.g.p && byKey(x.g.p.key)?.role !== "p"))) plan(1); }
const tpl = (x) => MEALS.find((t) => t.id === x.id);
const steps = (x) => { const f = parts(x), L = tpl(x).steps(f), s = FLAVOR[x.st]; if (!s) return L; const how = s.how.replace("IT", f.p ? low(f.p) : "food"); const at = L.findIndex((t) => /^(Drain|Simmer the lentils)/.test(t));
  if (s.when === "first" && at >= 0) return [...L.slice(0, at + 1), `Stir in the ${list(Object.keys(s.z).map((k) => low(SAUCE["z-" + k])))}.`, ...L.slice(at + 1)];
  if (["cocoa", "lemonsweet", "vanilla"].includes(s.id) && ["bakedoat", "pancake", "bark"].includes(x.id)) return x.id === "bark" ? [how.replace("Stir", "First stir").replace("in well", "into the yogurt").replace("Add", "First add"), ...L] : [L[0], how, ...L.slice(1)];
  return s.when === "first" ? [how, ...L] : [...L, how]; };
const parts = (x) => Object.fromEntries(Object.entries(x.g).map(([k, v]) => [k, byKey(v.key)]));
const items = (x) => Object.values(x.g).map((v) => ({ id: byKey(v.key)?.id, g: v.g })).filter((i) => i.id);
const mealName = (x) => { const f = parts(x); try { const n = cap(tpl(x).name(f)), s = FLAVOR[x.st]; return s ? `${s.name} ${/^(Greek|English|Brussels)/.test(n) ? n : n.charAt(0).toLowerCase() + n.slice(1)}` : n; } catch { return "Meal"; } };

export const amount = (f, g) => { // "2 eggs", "5.3 oz"
  if (f.spoon) { const [w, one, many] = f.spoon, q = g / w; if (one === "tsp" && q >= 3) { const t = Math.round((q / 3) * 2) / 2; return `${String(t).replace(/^0\.5/, "½").replace(".5", "½")} tbsp`; } const n = one === "tsp" ? Math.max(0.25, Math.round(q * 4) / 4) : Math.max(1, Math.round(q)), i = Math.floor(n); return `${i || ""}${{ 0.25: "¼", 0.5: "½", 0.75: "¾" }[n - i] || ""} ${n > 1 ? many : one}`; }
  if (Array.isArray(f.buy) && !/can|cucumber/.test(f.buy[0])) { const n = Math.round((g / f.buy[2]) * 4) / 4, w = Math.floor(n), q = { 0.25: "¼", 0.5: "½", 0.75: "¾" }[n - w] || ""; if (n >= 0.25) return `${w || ""}${q} ${n > 1 ? f.buy[1] : f.buy[0]}`; }
  if (f.key === "oil") return `${(g / 4.5).toFixed(1).replace(".0", "")} tsp`; return grams(g);
};
export const macroBar = (t) => { const e = [t[1] * 4, t[2] * 9, t[3] * 4], s = e[0] + e[1] + e[2] || 1; return `<div class="mbar" aria-hidden="true">${e.map((x, i) => `<i class="m${i}" style="width:${(x / s) * 100}%"></i>`).join("")}</div>`; };
export const macroText = (t) => `<p class="mtext"><span class="d0">Protein <b>${int(t[1])} g</b></span><span class="d1">Fat <b>${int(t[2])} g</b></span><span class="d2">Carbs <b>${int(t[3])} g</b></span></p>`;

let open = null, adding = false, addQ = "", addRole = "p";
const card = (x, i, j, k, m) => { const t = nut(items(x)).t, key = `${i}-${j}`, on = open === key; return `<li class="meal"><button class="line" data-act="mopen" data-v="${key}" aria-expanded="${on}" aria-label="${esc(mealName(x))}, recipe"><span><small>${SLOTN[x.at]}</small><b>${esc(mealName(x))}</b></span><span class="num">${int(t[0])}<small>kcal</small></span></button>${macroBar(t)}${macroText(t)}${on ? `<div class="detail"><table><thead><tr><th>Ingredient</th><th>Your plate</th>${m.people > 1 ? `<th>Cook for ${m.people}</th>` : ""}</tr></thead><tbody>${Object.values(x.g).map((v) => { const f = byKey(v.key); return f ? `<tr><td>${esc(f.name)}</td><td>${amount(f, v.g)}</td>${m.people > 1 ? `<td>${amount(f, v.g * k)}</td>` : ""}</tr>` : ""; }).join("")}</tbody></table><h4>How to make it, about ${tpl(x).min} min</h4><ol>${steps(x).map((s) => `<li>${esc(cap(s))}</li>`).join("")}</ol></div>` : ""}<div class="btns"><button data-act="mopen" data-v="${key}" aria-expanded="${on}">${on ? "Hide recipe" : "Show recipe"}</button><button data-act="mlog" data-v="${key}">Log this meal</button><button data-act="mswap" data-v="${key}">Swap</button></div></li>`; };

const need = (m) => { const has = (r) => m.picked.some((k) => byKey(k)?.role === r); return [["p", "a protein"], ["c", "a carb"], ["v", "a vegetable"], ["r", "a fruit"]].filter(([r]) => !has(r)).map(([, n]) => n); };
const shown = new Set(["p"]); // food groups that are open
const fold = (id, name, count, sum, chips) => { const on = shown.has(id); return `<div class="fold"><button class="line" data-act="fold" data-v="${id}" aria-expanded="${on}"><span><b>${name}</b>${on ? "" : `<small>${esc(sum)}</small>`}</span><span class="num">${count}</span></button>${on ? `<div class="chips">${chips}</div>` : ""}</div>`; };
export function mealsView() {
  const m = meals(), T = targets(), k = scale(m), lack = need(m), pr = profile();
  return `<section class="page"><h1>Meals from food you like</h1><p class="lead">${pr.set || pr.own ? "Your day" : "Sample day"}: ${int(T.kcal)} kcal, protein ${T.p} g, fat ${T.f} g, carbs ${T.c} g. <button class="link" data-act="profile">${pr.set || pr.own ? "Change" : "Enter your numbers"}</button></p>
  <div class="cook"><div class="picks"><h2>Tap what you like</h2>${GROUPS.map(([r, n]) => { const all = kitchen().filter((f) => f.role === r), on = all.filter((f) => m.picked.includes(f.key)); return fold(r, n, `${on.length} of ${all.length}`, on.map((f) => f.name).join(", ") || "None picked yet", all.map((f) => `<button data-act="food" data-v="${esc(f.key)}" aria-pressed="${m.picked.includes(f.key)}">${esc(f.name)}</button>`).join("")); }).join("")}
    ${m.key !== planKey() ? `<p class="note">Your foods changed. <button class="link" data-act="mplan">Make a new plan</button></p>` : ""}${fold("flavors", "Flavors", `${FLAVORS.length - m.off.length} of ${FLAVORS.length}`, "Turn off any you do not want", FLAVORS.map((x) => `<button data-act="flavor" data-v="${x.id}" aria-pressed="${!m.off.includes(x.id)}">${esc(x.name)}</button>`).join(""))}<div class="btns"><button class="btn ghost" data-act="addfood">Add another food</button><button data-act="clearfood">Clear all</button></div>${m.mine.length ? `<p class="dim">You added ${esc(list(m.mine.map((f) => f.name)))}. <button class="link" data-act="unmine">Remove these</button></p>` : ""}</div>
  <div class="plan"><div class="ctl two"><div>${step("days", m.days, "Days")}${step("people", m.people, "People")}</div><div><h3>Meals to plan</h3><div class="chips">${Object.entries(SLOTN).map(([a, n]) => `<button data-act="at" data-v="${a}" aria-pressed="${m.at.includes(a)}">${n}</button>`).join("")}</div>${m.people > 1 ? `<label class="fld">Others eat about, kcal a day<input id="others" inputmode="numeric" data-chg="others" value="${m.others}"></label>` : ""}</div></div>
    <div class="cta"><button class="btn" data-act="mplan">Make my meal plan</button><button class="btn ghost" data-act="go" data-v="shop">Shopping list</button></div>
    ${m.key !== planKey() ? `<p class="note">There are new recipes, foods or targets. Tap Make my meal plan to use them.</p>` : ""}
    ${lack.length ? `<p class="note">Pick ${esc(list(lack))} for more kinds of meals.</p>` : ""}
    ${(m.plan || []).map((ms, i) => { const t = nut(ms.flatMap(items)).t, sh = share(m.at), goal = T.kcal * sh, fat = t[2] - T.f * sh, off = Math.abs(t[0] - goal) / goal > 0.08 || t[1] < T.p * sh * 0.88 || fat > T.f * sh * 0.3; return `<article><header><h2>Day ${i + 1}</h2><p class="num">${int(t[0])}<small>of ${int(goal)} kcal</small></p></header><p class="dim">Protein ${int(t[1])} g, fat ${int(t[2])} g, carbs ${int(t[3])} g${sh < 0.99 ? `. These meals are ${Math.round(sh * 100)}% of your day` : ""}</p>${off && ms.length ? `<p class="note">${t[1] < T.p * sh * 0.88 ? `Protein is ${int(T.p * sh - t[1])} g under target.` : Math.abs(t[0] - goal) / goal > 0.08 ? "This day misses the calorie target." : `Fat is ${int(fat)} g over target.`} Pick more foods or swap a meal.</p>` : ""}<ul>${ms.map((x, j) => card(x, i, j, k, m)).join("") || `<li class="empty">No meal fits these foods yet. Pick a few more.</li>`}</ul></article>`; }).join("")}
    <p class="dim">Weights are raw or dry unless the food is canned. Check labels if you have an allergy.</p></div></div></section>`;
}
function addSheet() {
  const s = $("#sheet"); s.innerHTML = `<h2>Add a food to your kitchen</h2><label class="fld">Use it as<select id="addrole" data-chg="addrole">${GROUPS.map(([r, n]) => `<option value="${r}" ${r === addRole ? "selected" : ""}>${n}</option>`).join("")}</select></label><label class="fld">Search 7,793 USDA foods<input type="search" id="addq" data-in="addq" value="${esc(addQ)}" placeholder="Venison, bison, couscous" autocomplete="off"></label><ul id="addres" class="res"></ul><div class="btns"><button class="btn ghost" data-act="custom" data-v="kitchen">Type it from a label</button><button data-act="close">Close</button></div>`;
  adding = true; results(); if (!s.open) s.showModal();
}
const MAIN = new Set(FOODS.map((f) => f.id));
const score = (f, words) => { const d = f[1].toLowerCase(); let s = d.length / 60 + (d.startsWith(words[0]) ? 0 : 3) + (/\braw\b|uncooked|\bdry\b/.test(d) ? -1 : 0) + ([3, 21, 36, 35].includes(f[2]) ? 5 : 0); for (const w of words) if (!new RegExp("\\b" + w.replace(/[^\w]/g, "") + "(s|es)?\\b").test(d)) s += 4; return MAIN.has(f[0]) ? s - 3 : s; };
// In the food log, grains and beans are usually eaten cooked, so rank those first there
const asEaten = (f) => { const d = f[1].toLowerCase(); return ![16, 20].includes(f[2]) ? 0 : /\b(uncooked|dry|raw)\b/.test(d) ? 6 : /\bcooked\b/.test(d) ? -1 : 0; };
export function search(q, n = 25, eaten = false) { const words = q.toLowerCase().split(/[\s,]+/).filter(Boolean).map((w) => (w.length > 3 ? w.replace(/(oes|s)$/, (x) => (x === "oes" ? "o" : "")) : w)); if (!words.length) return []; const own = get("foods", []); return [...own, ...D.foods].filter((f) => { const d = f[1].toLowerCase(); return words.every((w) => d.includes(w)); }).map((f) => [f, String(f[0])[0] === "c" ? -9 : score(f, words) + (eaten ? asEaten(f) : 0)]).sort((a, b) => a[1] - b[1]).slice(0, n).map((x) => x[0]); }
function results() { const e = $("#addres"); if (!e) return; const R = search(addQ, 20); e.innerHTML = R.map((f) => `<li><button data-act="addpick" data-v="${esc(f[0])}"><span>${esc(f[1])}</span><small>${int(f[3][0] || 0)} kcal, ${int(f[3][1] || 0)} g protein per 100 g</small></button></li>`).join("") || (addQ ? "<li class='empty'>No match. Try one word, or type it from a label.</li>" : ""); }
export function addMine(id, role = addRole) {
  const m = meals(), f = food(id), key = "my" + id; if (byKey(key) || FOODS.some((x) => x.id === id && m.picked.includes(x.key))) { toast("That food is already in your kitchen"); return; }
  const parts = f[1].split(/,\s*/), nm = cap((String(id)[0] === "c" ? f[1] : parts.slice(0, parts[0].length < 6 || /^(fish|beef|pork|nuts|seeds|cheese|game meat|crustaceans|mollusks|lamb|cereals|bread)$/i.test(parts[0]) ? 2 : 1).join(", ").toLowerCase()).slice(0, 40));
  const kc = Math.max(f[3][0] || 1, 5), g = { p: clamp(3000 / Math.max(f[3][1] || 1, 8), 40, 220), c: clamp(27000 / kc, 40, 300), v: 100, r: 130, x: clamp(12000 / kc, 10, 80) }[role];
  put({ mine: [...m.mine, { key, name: nm, id, role, tags: ROLE_TAGS[role].split(" "), g: Math.round(g / 5) * 5, step: 5, aisle: "Your foods", buy: "wt" }], picked: [...m.picked, key] }); toast(`${nm} added`);
}

/* Shopping */
const STORES = { instacart: ["Instacart", "https://www.instacart.com/store/s?k="], walmart: ["Walmart", "https://www.walmart.com/search?q="], amazon: ["Amazon Fresh", "https://www.amazon.com/s?i=amazonfresh&k="], target: ["Target", "https://www.target.com/s?searchTerm="], kroger: ["Kroger", "https://www.kroger.com/search?query="] };
const buyText = (f, g) => (Array.isArray(f.buy) ? (() => { const n = Math.ceil(g / f.buy[2] - 0.05) || 1; return `${n} ${n > 1 ? f.buy[1] : f.buy[0]}`; })() : f.key === "oil" ? `${Math.ceil(g / 14)} tbsp` : f.key === "milk" && profile().us ? `${Math.ceil(g / 244)} cup${g > 244 ? "s" : ""}` : grams(Math.ceil(g / 5) * 5));
export function shopping() {
  const m = meals(), k = scale(m), sum = {}; for (const ms of m.plan || []) for (const x of ms) for (const v of Object.values(x.g)) sum[v.key] = (sum[v.key] || 0) + v.g * k;
  const L = Object.entries(sum).map(([key, g]) => { const f = byKey(key); return f && { key, name: f.name, qty: buyText(f, g), g, aisle: f.aisle }; }).filter(Boolean);
  for (const x of get("extra", []) || []) L.push({ key: x.id, name: x.name, qty: x.qty || "", aisle: "Also needed", extra: 1 }); return L.sort((a, b) => AISLES.indexOf(a.aisle) - AISLES.indexOf(b.aisle));
}
const AISLES = ["Produce", "Meat and fish", "Dairy and eggs", "Bakery", "Pantry", "Your foods", "Also needed"];
const left = () => shopping().filter((x) => !(get("have", {}) || {})[x.key]);
const text = () => { const L = left(); return AISLES.map((a) => { const r = L.filter((x) => x.aisle === a); return r.length ? `${a}\n${r.map((x) => `- ${x.name}${x.qty ? ", " + x.qty : ""}`).join("\n")}` : ""; }).filter(Boolean).join("\n\n"); };
const csv = () => "\ufeff" + [["Aisle", "Item", "Amount", "Grams"], ...left().map((x) => [x.aisle, x.name, x.qty, x.g ? Math.round(x.g) : ""])].map((r) => r.map((c) => { c = String(c); if (/^[=+\-@\t\r]/.test(c)) c = "'" + c; return `"${c.replace(/"/g, '""')}"`; }).join(",")).join("\r\n");
export function shopView() {
  const m = meals(), L = shopping(), have = get("have", {}) || {}, st = get("store", "instacart"), n = L.filter((x) => !have[x.key]).length;
  return `<section class="page"><h1>Shopping list</h1><p class="lead">${m.days} day${m.days > 1 ? "s" : ""} of meals for ${m.people} ${m.people > 1 ? "people" : "person"}. <b>${n}</b> of ${L.length} items to buy. Tick what you already have.</p>
  <div class="shop"><div>${AISLES.map((a) => { const r = L.filter((x) => x.aisle === a); return r.length ? `<h2>${a}</h2><ul class="buy">${r.map((x) => `<li class="${have[x.key] ? "got" : ""}"><label><input type="checkbox" id="h-${esc(x.key)}" data-chg="have" data-k="${esc(x.key)}" ${have[x.key] ? "checked" : ""}><span>${esc(x.name)}</span><b>${esc(x.qty)}</b></label><a href="${STORES[st][1]}${encodeURIComponent(x.name)}" target="_blank" rel="noopener" aria-label="Find ${esc(x.name)} at ${STORES[st][0]}">Find</a>${x.extra ? `<button data-act="unextra" data-v="${esc(x.key)}" aria-label="Remove ${esc(x.name)}">Remove</button>` : ""}</li>`).join("")}</ul>` : ""; }).join("") || `<p class="empty">Make a meal plan first and the list fills itself.</p>`}
  <form class="inline" data-form="extra"><input id="exname" placeholder="Add an item" aria-label="Item" autocomplete="off"><input id="exqty" placeholder="Amount" aria-label="Amount" autocomplete="off"><button class="btn ghost">Add</button></form></div>
  <aside><h2>Order it</h2><label class="fld">Find opens each item at<select id="store" data-chg="store">${Object.entries(STORES).map(([k, [n]]) => `<option value="${k}" ${k === st ? "selected" : ""}>${n}</option>`).join("")}</select></label>
  ${window.claude ? `<button class="btn" data-act="claude">Copy an Instacart request for Claude</button><p class="dim">Connect Instacart in Claude, then paste this into a chat. Claude searches the items and builds the cart. You check out yourself.</p>` : ""}
  <h2>Export it</h2><div class="btns col"><button class="btn ghost" data-act="scopy">Copy the list</button>${caps.mcp ? `<button class="btn ghost" data-act="gmail">Draft it in Gmail</button>` : ""}<button class="btn ghost" data-act="scsv">Download CSV</button><button class="btn ghost" data-act="stxt">Download text</button>${!window.claude && navigator.share ? `<button class="btn ghost" data-act="share">Share</button>` : ""}</div>
  <p class="dim">Sauces and spices last many meals, so tick the ones you already have. Salt, pepper, broth, vinegar, vanilla, cumin, cayenne and dried herbs are not on the list.</p></aside></div></section>`;
}
const at = (v) => v.split("-").map(Number);
export const acts = {
  fold: (v) => { shown.has(v) ? shown.delete(v) : shown.add(v); }, flavor: (v) => { const o = meals().off; put({ off: o.includes(v) ? o.filter((x) => x !== v) : [...o, v] }); },
  food: (v) => { const m = meals(); put({ picked: m.picked.includes(v) ? m.picked.filter((x) => x !== v) : [...m.picked, v] }); }, clearfood: () => put({ picked: [] }), unmine: () => { const m = meals(); put({ mine: [], picked: m.picked.filter((k) => !m.mine.some((f) => f.key === k)) }); plan(1); },
  days: (v) => { put({ days: clamp(meals().days + +v, 1, 14) }); plan(meals().seed); }, people: (v) => put({ people: clamp(meals().people + +v, 1, 20) }), at: (v) => { const a = meals().at, n = a.includes(v) ? a.filter((x) => x !== v) : [...a, v]; if (n.length) { put({ at: n }); plan(meals().seed); } },
  mplan: () => { open = null; plan(meals().seed + 1, (meals().plan || []).flat().flatMap((x) => [sig(x), kin(x)])); set("have", {}); toast("New meal plan made"); setTimeout(() => $(".plan article")?.scrollIntoView({ block: "start" }), 30); }, mopen: (v) => { open = open === v ? null : v; },
  mswap: (v) => { const m = structuredClone(meals()), [i, j] = at(v), uses = {}, memo = {}, old = m.plan[i][j], day = new Set(m.plan[i].filter((x) => x !== old).flatMap((x) => ("ld".includes(x.at) ? [x.id, x.g.p?.key] : [x.id]))), all = m.plan.flat();
    for (const x of all) { for (const k of [x.id, kin(x), "~" + x.st]) memo[k] = (memo[k] || 0) + 1; for (const g of Object.values(x.g)) uses[g.key] = (uses[g.key] || 0) + 1; } memo[old.id] += 3; if (old.g.p) uses[old.g.p.key] += 3;
    const n = pick(old.at, m.picked.map(byKey).filter((f) => f && food(f.id)), uses, Math.random, memo, day, m.off, [...m.avoid, ...all.map(sig), sig(old)])?.x; if (!n || mealName(n) === mealName(old)) { toast("Pick more foods to unlock a swap"); return; } m.plan[i][j] = n; m.avoid = [...m.avoid, sig(old)].slice(-120);
    for (const x of m.plan[i]) for (const s of tpl(x).slots) if (x.g[s.k]) x.g[s.k].g = byKey(x.g[s.k].key).g * s.x; fit(m.plan[i], m.at); set("meals", m); },
  mlog: (v) => { const [i, j] = at(v), x = meals().plan[i][j], k = "log-" + day(); set(k, [...(get(k, []) || []), { u: uid(), at: x.at, name: mealName(x), items: items(x) }]); toast("Logged for today. See it in Track."); return "keep"; },
  addfood: () => { addSheet(); return "keep"; }, addpick: (v) => { addMine(+v || v); $("#sheet").close(); },
  unextra: (v) => set("extra", get("extra", []).filter((x) => x.id !== v)),
  scopy: () => { copy(text(), "Shopping list copied"); return "keep"; }, scsv: () => { save("full-plate-shopping.csv", csv(), "text/csv"); return "keep"; }, stxt: () => { save("full-plate-shopping.txt", text()); return "keep"; }, share: () => { navigator.share({ title: "Shopping list", text: text() }).catch(() => {}); return "keep"; },
  claude: () => { copy(`Use my Instacart connector. Search for each item below, choose a sensible size close to the amount, and add it to a cart. Show me the cart and the total before I check out. Do not place the order.\n\n${text()}`, "Copied. Paste it into a Claude chat."); return "keep"; },
  gmail: async (v, d, b) => { b.disabled = true; b.textContent = "Drafting"; try { await caps.mcp.callTool("Gmail", "create_draft", { subject: `Shopping list, ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric" })}`, body: text() }); b.textContent = "Draft saved in Gmail"; } catch { b.textContent = "Gmail is not available. Copy the list instead."; } return "keep"; },
};
export const chg = { others: (e) => put({ others: clamp(parseInt(e.value) || 2000, 800, 6000) }), addrole: (e) => { addRole = e.value; return "keep"; }, have: (e) => set("have", { ...(get("have", {}) || {}), [e.dataset.k]: e.checked }), store: (e) => set("store", e.value) };
export const inp = { addq: (e) => { addQ = e.value; results(); } };
export const forms = { extra: () => { const n = $("#exname").value.trim(); if (!n) return "keep"; set("extra", [...(get("extra", []) || []), { id: uid(), name: n.slice(0, 80), qty: $("#exqty").value.trim().slice(0, 30) }]); } };
