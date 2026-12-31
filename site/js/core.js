// Shared helpers, saved state, and data loading.
export const $ = (s, r = document) => r.querySelector(s);
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a.at(-1));
export const int = (n) => Math.round(n).toLocaleString("en-US");
export const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
export const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = parseDay(s); d.setDate(d.getDate() + n); return day(d); };
export const niceDay = (s, o = { weekday: "short", month: "short", day: "numeric" }) => (s === day() ? "Today" : s === addDays(day(), -1) ? "Yesterday" : parseDay(s).toLocaleDateString("en-US", o));
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const rng = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
export const seg = (act, value, opts) => `<div class="seg" role="group">${opts.map(([v, t]) => `<button data-act="${act}" data-v="${esc(v)}" aria-pressed="${String(v) === String(value)}">${esc(t)}</button>`).join("")}</div>`;
export const step = (act, value, label, unit = "") => `<div class="step"><span>${label}</span><div><button data-act="${act}" data-v="-1" aria-label="Less: ${label}">&minus;</button><output>${value}${unit}</output><button data-act="${act}" data-v="1" aria-label="More: ${label}">+</button></div></div>`;

let toastTimer;
export function toast(t) { const e = $("#toast"); e.textContent = t; if (e.showPopover) { e.popover = "manual"; try { e.hidePopover(); } catch {} e.showPopover(); } e.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove("on"), 3200); }

/* Saved state. Every key is one small document, kept in this browser and, on claude.ai, in the
   viewer's private store so that phone and computer match. The newer copy of a key wins. */
export const keeps = (() => { try { localStorage.setItem("fp-try", 1); localStorage.removeItem("fp-try"); return true; } catch { return false; } })();
const mem = {}, subs = new Set();
let col = null;
const local = { get(k) { try { return JSON.parse(localStorage.getItem("fp:" + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem("fp:" + k, JSON.stringify(v)); } catch {} } };
try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith("fp:")) { const v = local.get(k.slice(3)); if (v) mem[k.slice(3)] = v; } } } catch {}
export const get = (k, d) => (mem[k] && mem[k].v != null ? mem[k].v : d);
export const keys = (prefix) => Object.keys(mem).filter((k) => k.startsWith(prefix) && mem[k].v != null).sort();
const timers = {}, busy = {};
async function push(k) {
  if (!col) return;
  if (busy[k]) { busy[k] = 2; return; }
  busy[k] = 1;
  try { await col.doc(k).set({ t: mem[k].t, j: JSON.stringify(mem[k].v) }); } catch (e) { status(e); }
  const again = busy[k] === 2; busy[k] = 0; if (again) push(k);
}
export let syncText = window.claude ? "Saved in this browser. Connecting to your private Claude storage." : keeps ? "Saved in this browser, on this device only. Nobody else can see it." : "This browser is not saving what you enter. Private browsing often causes this.";
function say(t) { syncText = t; const e = $("#sync"); if (e) e.textContent = t; }
const status = () => say("Saved in this browser only. Syncing failed.");
// Starter content gets time 0, so it never replaces what another device saved.
let seeding = false;
export function seed(f) { seeding = true; try { f(); } finally { seeding = false; } }
export function set(k, v) { mem[k] = { t: seeding ? 0 : Date.now(), v }; local.set(k, mem[k]); if (seeding) return; clearTimeout(timers[k]); timers[k] = setTimeout(() => push(k), 700); }
export const onSync = (f) => subs.add(f);
export let caps = {};
export async function connect() {
  if (!window.claude?.use) return;
  for (const n of ["downloads", "mcp"]) window.claude.use(n).then((x) => { if (x) { caps[n] = x; subs.forEach((f) => f("caps")); } }).catch(() => {});
  try {
    const [db, user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
    const id = db && user && (await user.id()); if (!id) return;
    const c = db.collection("data/users/" + id); let first = true;
    c.onSnapshot((snap) => {
      if (snap.metadata?.fromCache) return;
      const seen = new Set(); let changed = false;
      for (const d of snap.docs) {
        const x = d.data(); seen.add(d.id); if (!x?.j) continue;
        if (!mem[d.id] || x.t > mem[d.id].t) { try { mem[d.id] = { t: x.t, v: JSON.parse(x.j) }; local.set(d.id, mem[d.id]); changed = true; } catch {} }
        else if (first && mem[d.id].t && x.t < mem[d.id].t) setTimeout(() => push(d.id), 0);
      }
      col = c; if (first) for (const k of Object.keys(mem)) if (!seen.has(k) && mem[k].t) push(k);
      first = false; say("Saved to your private Claude storage.");
      if (changed) subs.forEach((f) => f("data"));
    }, () => status());
  } catch { status(); }
}
export const wipe = () => { for (const k of Object.keys(mem)) set(k, null); };
export const dumpAll = () => Object.fromEntries(Object.keys(mem).filter((k) => mem[k].v != null).map((k) => [k, mem[k].v]));

export async function save(filename, data, type = "text/plain") {
  if (caps.downloads) { try { await caps.downloads.save({ filename, data }); toast(`Saved ${filename}`); } catch { toast("The download was not saved. Use Copy instead."); } return; }
  if (window.claude?.use) { toast("Downloads are not available here. Use Copy instead."); return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export async function copy(t, msg = "Copied") { try { await navigator.clipboard.writeText(t); toast(msg); } catch { showText(t, msg); } }
function showText(t, msg) { const d = $("#sheet"); d.innerHTML = `<h2>Copy this text</h2><textarea id="copytext" rows="14" readonly></textarea><p class="dim">If Copy does not work, press and hold the text, choose Select All, then Copy.</p><div class="btns"><button class="btn" id="copyagain" type="button">Copy</button><button data-act="close">Close</button></div>`; $("#copytext").value = t; if (!d.open) d.showModal(); $("#copytext").select();
  $("#copyagain").onclick = () => { $("#copytext").select(); let ok = false; try { ok = document.execCommand("copy"); } catch {} if (ok) { d.close(); toast(msg); } }; }

/* Data */
export const D = { ex: [], exById: {}, foods: [], foodById: {}, body: [], ready: false };
export async function load(onBytes) {
  const names = ["exercises", "body", "foods"], got = {}, total = 2950000; let seen = 0;
  await Promise.all(names.map(async (n) => {
    const r = await fetch(`data/${n}.json`); if (!r.ok) throw Error(n);
    const rd = r.body.getReader(), parts = []; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); seen += value.length; onBytes(Math.min(1, seen / total)); }
    got[n] = JSON.parse(await new Blob(parts).text());
  }));
  D.ex = got.exercises; D.body = got.body; D.foods = got.foods;
  for (const e of D.ex) D.exById[e.id] = e; for (const f of D.foods) D.foodById[f[0]] = f;
  D.ready = true;
}
// Order matches build/data.py. [key, name, unit, group]
export const NUT = [["kcal", "Calories", "kcal"], ["p", "Protein", "g"], ["f", "Fat", "g"], ["c", "Carbs", "g"], ["fiber", "Fiber", "g"], ["sugar", "Total sugars", "g"], ["sat", "Saturated fat", "g"], ["chol", "Cholesterol", "mg"], ["na", "Sodium", "mg"], ["k", "Potassium", "mg"], ["ca", "Calcium", "mg"], ["fe", "Iron", "mg"], ["mg", "Magnesium", "mg"], ["ph", "Phosphorus", "mg"], ["zn", "Zinc", "mg"], ["cu", "Copper", "mg"], ["mn", "Manganese", "mg"], ["se", "Selenium", "mcg"], ["va", "Vitamin A", "mcg"], ["vc", "Vitamin C", "mg"], ["vd", "Vitamin D", "mcg"], ["ve", "Vitamin E", "mg"], ["vk", "Vitamin K", "mcg"], ["b1", "Thiamin (B1)", "mg"], ["b2", "Riboflavin (B2)", "mg"], ["b3", "Niacin (B3)", "mg"], ["b5", "Pantothenic acid (B5)", "mg"], ["b6", "Vitamin B6", "mg"], ["b9", "Folate", "mcg"], ["b12", "Vitamin B12", "mcg"], ["cho", "Choline", "mg"]];
// A food the person typed in has an id that starts with "c" and lives in the "foods" key.
export const food = (id) => D.foodById[id] || get("foods", []).find((f) => String(f[0]) === String(id));
export const nut = (items) => { // [{id,g}] -> totals, plus how many foods had no value
  const t = NUT.map(() => 0), miss = NUT.map(() => 0);
  for (const { id, g } of items) { const f = food(id); if (!f) continue; f[3].forEach((v, i) => (v == null ? miss[i]++ : (t[i] += (v * g) / 100))); }
  return { t, miss };
};

/* Person and targets */
export const PROFILE = { sex: "men", kg: 81.6, cm: 180, age: 30, act: "mid", goal: "build", us: true, own: null, set: false };
export const profile = () => ({ ...PROFILE, ...get("profile", {}) });
const ACT = { none: 1.2, low: 1.375, mid: 1.55, high: 1.725 };
const burnAt = (p, kg) => (10 * kg + 6.25 * p.cm - 5 * p.age + (p.sex === "men" ? 5 : -161)) * ACT[p.act], floorOf = (p) => (p.sex === "men" ? 1500 : 1200);
export const daysTo = (a, b) => Math.round((parseDay(b) - parseDay(a)) / 864e5);
/* A goal weight with a date. gw goal kg, gd its day, g0 and gs the weight and day it was set.
   7,700 kcal per kg, with calories burned taken halfway between the two weights because they change on the way.
   Never faster than 1% of body weight or 0.9 kg (2 lb) a week down, 0.5% a week up, and never under the calorie floor. */
export function goalPlan(p = profile()) {
  if (p.goal !== "date" || !p.gw || !p.gd || !p.g0 || !p.gs) return { state: "need" };
  const diff = p.gw - p.g0, down = diff < 0, least = 18.5 * (p.cm / 100) ** 2, days = Math.max(1, daysTo(p.gs, p.gd));
  if (down && p.gw < least) return { state: "under", least };
  const burn = burnAt(p, (p.g0 + p.gw) / 2), want = (Math.abs(diff) / days) * 7;
  const top = down ? Math.min(p.g0 * 0.01, 0.9, (Math.max(0, burn - floorOf(p)) * 7) / 7700) : p.g0 * 0.005, rate = Math.min(want, top);
  const need = rate > 0.01 ? Math.ceil((Math.abs(diff) / rate) * 7 - 1e-6) : Math.abs(diff) < 0.1 ? 0 : null, end = need == null ? null : addDays(p.gs, need);
  const slow = want > top * 1.005, over = day() > (slow && end ? end : p.gd);
  return { state: need == null ? "stuck" : over ? "past" : slow ? "slow" : "ok", diff, down, burn, rate, end, kcal: burn + ((down ? -1 : 1) * rate * 7700) / 7, at: (d) => p.g0 + Math.sign(diff) * Math.min(Math.abs(diff), (rate * Math.max(0, daysTo(p.gs, d))) / 7) };
}
export const weighed = () => { const w = Object.entries(get("weights", {}) || {}).sort().at(-1); return w ? { d: w[0], kg: w[1] } : null; };
// The newest weight we know: a weigh-in later than the day the numbers were typed wins
export const nowKg = (p = profile()) => { const w = weighed(); return w && w.d > (p.kd || "") ? w.kg : p.kg; };
export function targets(p = profile()) {
  if (p.own) return { ...p.own, own: true, burn: null };
  const plan = p.goal === "date" ? goalPlan(p) : null, going = plan && /ok|slow/.test(plan.state), burn = going ? plan.burn : burnAt(p, p.kg), floor = floorOf(p);
  const aim = going ? (Math.abs(plan.diff) < 0.1 ? "stay" : plan.down ? "lose" : "build") : plan ? "stay" : p.goal;
  let kcal = going ? plan.kcal : aim === "lose" ? burn * 0.8 : aim === "build" ? burn * 1.09 : burn; const low = kcal < floor - 5; kcal = Math.round(Math.max(kcal, floor) / 10) * 10;
  const protein = Math.round(Math.min({ lose: 2, stay: 1.6, build: 1.8 }[aim] * p.kg, (kcal * 0.35) / 4)), fat = Math.round((kcal * 0.28) / 9);
  return { kcal, p: protein, f: fat, c: Math.round((kcal - protein * 4 - fat * 9) / 4), burn: Math.round(burn / 10) * 10, low, plan };
}
// US and Canada Dietary Reference Intakes for adults (National Academies). "max" is a ceiling.
export function micro(p = profile()) {
  const m = p.sex === "men", o50 = p.age > 50, o70 = p.age > 70, v = (a, b) => ({ v: m ? a : b });
  return { fiber: o50 ? v(30, 21) : v(38, 25), sat: { v: Math.round((targets(p).kcal * 0.1) / 9), max: 1 }, na: { v: 2300, max: 1 }, k: v(3400, 2600), ca: v(o70 ? 1200 : 1000, o50 ? 1200 : 1000), fe: v(8, o50 ? 8 : 18), mg: p.age > 30 ? v(420, 320) : v(400, 310), ph: v(700, 700), zn: v(11, 8), cu: v(0.9, 0.9), mn: v(2.3, 1.8), se: v(55, 55), va: v(900, 700), vc: v(90, 75), vd: o70 ? v(20, 20) : v(15, 15), ve: v(15, 15), vk: v(120, 90), b1: v(1.2, 1.1), b2: v(1.3, 1.1), b3: v(16, 14), b5: v(5, 5), b6: o50 ? v(1.7, 1.5) : v(1.3, 1.3), b9: v(400, 400), b12: v(2.4, 2.4), cho: v(550, 425) };
}
export const lb = (kg) => kg * 2.20462;
export const grams = (g, us = profile().us) => (us ? (g < 28 ? `${Math.max(0.1, g / 28.35).toFixed(1)} oz` : g < 453 ? `${(g / 28.35).toFixed(g < 100 ? 1 : 0)} oz` : `${(g / 453.6).toFixed(1).replace(".0", "")} lb`) : g < 1000 ? `${Math.round(g)} g` : `${(g / 1000).toFixed(1)} kg`);
