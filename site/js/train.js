import { $, esc, cap, list, get, set, D, seg, step, clamp, rng, uid, day, parseDay, niceDay, toast, save, copy, caps, profile, lb } from "./core.js";
import { demo, tag, place } from "./moves.js";

export const MUSCLES = ["chest", "shoulders", "triceps", "biceps", "forearms", "abdominals", "quadriceps", "adductors", "calves", "traps", "middle back", "lats", "lower back", "glutes", "abductors", "hamstrings", "neck"];
const NAME = { abdominals: "abs", quadriceps: "quads", "middle back": "upper back", adductors: "inner thighs", abductors: "outer hips" };
export const mname = (m) => NAME[m] || m;
const SLUG = { chest: ["chest"], obliques: ["abdominals"], abs: ["abdominals"], biceps: ["biceps"], triceps: ["triceps"], neck: ["neck"], trapezius: ["traps"], deltoids: ["shoulders"], adductors: ["adductors"], quadriceps: ["quadriceps"], tibialis: ["calves"], calves: ["calves"], forearm: ["forearms"], "upper-back": ["lats", "middle back"], "lower-back": ["lower back"], gluteal: ["glutes", "abductors"], hamstring: ["hamstrings"] };

// First choices for a built workout, best first. Everything else in the library can still be added or swapped in.
const TOP = `Barbell Bench Press - Medium Grip|Incline Dumbbell Press|Dumbbell Bench Press|Cable Crossover|Machine Bench Press|Barbell Incline Bench Press - Medium Grip|Butterfly|Dumbbell Flyes|Incline Dumbbell Flyes|Pushups|Dumbbell Floor Press|Decline Push-Up|Push-Up Wide|Incline Push-Up
Standing Military Press|Dumbbell Shoulder Press|Side Lateral Raise|Face Pull|Machine Shoulder (Military) Press|Seated Dumbbell Press|Reverse Flyes|Reverse Machine Flyes|Front Dumbbell Raise|Arnold Dumbbell Press|Seated Bent-Over Rear Delt Raise|Pike Push-Up|Prone Y Raise
Triceps Pushdown|EZ-Bar Skullcrusher|Close-Grip Barbell Bench Press|Triceps Overhead Extension with Rope|Standing Dumbbell Triceps Extension|Lying Dumbbell Tricep Extension|Tricep Dumbbell Kickback|Bench Dips|Push-Ups - Close Triceps Position|Body Tricep Press
Barbell Curl|Dumbbell Bicep Curl|Hammer Curls|Incline Dumbbell Curl|Cable Hammer Curls - Rope Attachment|Concentration Curls|Machine Preacher Curls|EZ-Bar Curl|Chin-Up|Towel Biceps Curl
Palms-Up Barbell Wrist Curl Over A Bench|Palms-Down Wrist Curl Over A Bench|Palms-Up Dumbbell Wrist Curl Over A Bench|Seated Dumbbell Palms-Up Wrist Curl|Seated Dumbbell Palms-Down Wrist Curl|Dead Hang|Towel Wring
Cable Crunch|Hanging Leg Raise|Plank|Ab Roller|Pallof Press|Dumbbell Russian Twist|Dumbbell Dead Bug|Dead Bug|Reverse Crunch|Side Bridge|Crunches|Russian Twist|Air Bike
Barbell Squat|Leg Press|Leg Extensions|Front Barbell Squat|Dumbbell Squat|Dumbbell Lunges|Goblet Squat|Hack Squat|Split Squat with Dumbbells|Dumbbell Step Ups|Bodyweight Squat|Reverse Lunge|Bodyweight Walking Lunge|Wall Sit|Freehand Jump Squat
Thigh Adductor|Cable Hip Adduction|Dumbbell Side Lunge|Side Lunge|Side-Lying Inner Thigh Raise
Standing Calf Raises|Seated Calf Raise|Standing Dumbbell Calf Raise|Dumbbell Seated One-Leg Calf Raise|Calf Press On The Leg Press Machine|Single-Leg Calf Raise|Standing Calf Raise
Barbell Shrug|Dumbbell Shrug|Upright Cable Row|Standing Dumbbell Upright Row|Prone T Raise|Scapular Pull-Up
Bent Over Barbell Row|Seated Cable Rows|One-Arm Dumbbell Row|T-Bar Row with Handle|Bent Over Two-Dumbbell Row|Dumbbell Incline Row|Reverse Snow Angel
Wide-Grip Lat Pulldown|Pullups|Close-Grip Front Lat Pulldown|Straight-Arm Pulldown|Underhand Cable Pulldowns|Chin-Up|Dumbbell Bent-Knee Pull to Hip|Straight-Arm Dumbbell Pullover|Prone Towel Pulldown
Hyperextensions (Back Extensions)|Barbell Deadlift|Rack Pulls|Dumbbell Good Morning|Bird Dog|Superman Hold
Barbell Hip Thrust|Barbell Glute Bridge|One-Legged Cable Kickback|Dumbbell Hip Thrust|Dumbbell Glute Bridge|Single Leg Glute Bridge|Butt Lift (Bridge)|Glute Kickback
Thigh Abductor|Side-Lying Leg Raise with Dumbbell|Side-Lying Leg Raise|Fire Hydrant
Romanian Deadlift|Lying Leg Curls|Seated Leg Curl|Stiff-Legged Dumbbell Deadlift|Single-Leg Romanian Deadlift (Bodyweight)|Sliding Leg Curl
Isometric Neck Exercise - Front And Back|Isometric Neck Exercise - Sides`.split(/[|\n]/);
const RANK = new Map(TOP.map((n, i) => [n, i]));
const ALSO = { "Chin-Up": ["biceps"], "Straight-Arm Dumbbell Pullover": ["lats"], "Dumbbell Clean": [], "Barbell Deadlift": ["lower back", "hamstrings"] };
const hits = (e, m) => e.m === m || ALSO[e.n]?.includes(m);
// Listed as bodyweight or dumbbell, but they need bars, a machine or a partner
const GEAR = new Set(["Dips - Triceps Version", "Close-Grip Push-Up off of a Dumbbell", "Incline Push-Up Medium", "Incline Push-Up Reverse Grip", "Incline Push-Up Close-Grip", "Prone Manual Hamstring", "Natural Glute Ham Raise"]);
const ODD = /chain|band|with run|sled|behind the neck|guillotine|neck press|kipping|muscle up|jerk|snatch|clean|one arm chin|bosu/i;

export const T0 = { muscles: ["chest", "triceps"], equip: "gym", bar: false, bench: true, mode: "sets", goal: "muscle", sets: 3, reps: 10, count: 5, minutes: 45, tab: "plan", q: "" };
export const tr = () => ({ ...T0, ...get("train", {}) });
export const put = (o) => set("train", { ...tr(), ...o });
const GOAL = { strength: { reps: 5, rest: 150, sets: 4, t: "Strength" }, muscle: { reps: 10, rest: 90, sets: 3, t: "Muscle" }, endurance: { reps: 18, rest: 45, sets: 3, t: "Endurance" } };
const restFor = (r) => (r <= 6 ? 150 : r <= 12 ? 90 : 45);
const hold = (r) => clamp(r * 3, 20, 60); // seconds for moves you hold
const warm = (min) => (min >= 30 ? 300 : min >= 20 ? 180 : 60);
const cost = (it) => { const e = D.exById[it.id]; return it.sets * (e?.h ? hold(it.reps) : it.reps * 3.5) + (it.sets - 1) * it.rest + 60; };
export const minutesOf = (items, min = 45) => Math.round((items.reduce((s, i) => s + cost(i), 0) + warm(min)) / 60);

export function pool(m, t, wide) {
  const lvl = { body: ["body"], dumbbell: ["dumbbell", "body"], gym: ["gym", "dumbbell", "body"] }[t.equip];
  return D.ex.filter((e) => e.k === "lift" && hits(e, m) && lvl.includes(e.q) && (t.equip === "gym" || !GEAR.has(e.n)) && (t.equip === "gym" || !(e.need.includes("bar") && !t.bar) && !(e.need.includes("bench") && !t.bench)) && (wide || RANK.has(e.n)) && !(ODD.test(e.n) && !RANK.has(e.n)) && (e.l !== "e" || RANK.has(e.n)))
    .sort((a, b) => (t.equip === "gym" ? 0 : lvl.indexOf(a.q) - lvl.indexOf(b.q)) || (RANK.get(a.n) ?? 999) - (RANK.get(b.n) ?? 999) || b.c - a.c);
}
export function generate(t, seed = 1) {
  const r = rng(seed), g = GOAL[t.goal], byTime = t.mode === "time";
  const reps = byTime ? g.reps : t.reps, rest = byTime ? g.rest : restFor(t.reps); let sets = byTime ? g.sets : t.sets;
  const queues = t.muscles.map((m) => {
    let p = pool(m, t); if (p.length < 4) p = [...p, ...pool(m, t, true).filter((e) => !p.includes(e))];
    if (seed > 1) { const top = p.slice(0, 7); for (let i = top.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [top[i], top[j]] = [top[j], top[i]]; } p = [...top, ...p.slice(7)]; }
    return p;
  });
  const items = [], used = new Set(); let n = Math.max(byTime ? 12 : t.count, 1);
  const budget = t.minutes * 60 - warm(t.minutes); let spent = 0;
  if (byTime) { const one = (s) => s * reps * 3.5 + (s - 1) * rest + 60; while (sets > 2 && one(sets) * t.muscles.length > budget) sets--; }
  for (let round = 0; items.length < n && round < 12; round++) {
    let added = false;
    for (const q of queues) {
      if (items.length >= n) break;
      const e = q.find((x) => !used.has(x.id)); if (!e) continue;
      const it = { id: e.id, sets, reps, rest };
      if (byTime && items.length && spent + cost(it) > budget) { n = items.length; break; }
      used.add(e.id); items.push(it); spent += cost(it); added = true;
    }
    if (!added) break;
  }
  if (byTime) for (let more = true, k = 0; more && k < 40; k++) { more = false; for (const it of items) { const add = cost({ ...it, sets: it.sets + 1 }) - cost(it); if (it.sets < 5 && spent + add <= budget) { it.sets++; spent += add; more = true; } } }
  items.sort((a, b) => D.exById[b.id].c - D.exById[a.id].c); // big lifts first
  return items;
}
const missing = (t, items) => t.muscles.filter((m) => !items.some((i) => hits(D.exById[i.id], m)));
export const title = (ms) => cap(list(ms.map(mname))) || "Pick a muscle";
const repText = (it) => { const e = D.exById[it.id]; return `${it.sets} × ${e?.h ? hold(it.reps) + " s" : it.reps}`; };
const EQN = { body: "Bodyweight", dumbbell: "Dumbbells", gym: "Full gym" };

/* Body map */
export function figure(sel, sex) {
  const vb = { "men-front": "0 0 724 1448", "men-back": "724 0 724 1448", "women-front": "-50 -40 734 1538", "women-back": "756 0 774 1448" };
  const side = (s) => `<svg viewBox="${vb[`${sex}-${s}`]}" role="group" aria-label="${cap(s)} of the body"><defs><linearGradient id="g${s}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a93325"/><stop offset="1" stop-color="#6d1d17"/></linearGradient></defs>${D.body.filter((b) => b[0] === sex && b[1] === s).map(([, , slug, d]) => {
    const ms = SLUG[slug], p = d.map((x) => `<path d="${x}"/>`).join("");
    if (!ms) return `<g class="skin">${p}</g>`;
    const on = ms.some((m) => sel.includes(m));
    return `<g class="mus${on ? " on" : ""}" ${on ? "" : `fill="url(#g${s})"`} data-act="mus" data-v="${ms.join(",")}" tabindex="0" role="button" aria-pressed="${on}" aria-label="${cap(list(ms.map(mname)))}">${p}</g>`;
  }).join("")}</svg><span>${cap(s)}</span>`;
  return `<div class="fig"><div>${side("front")}</div><div>${side("back")}</div></div>`;
}

let open = null, browse = "lift";
const session = () => get("session", null);
export function ensure() { if (!session()) set("session", { items: generate(tr()), seed: 1, muscles: tr().muscles }); if (!get("week")) buildWeek(4); }

const detail = (e, extra = "") => `<div class="detail">${extra}${demo(e)}<p class="dim">${[cap(e.e === "body only" ? "bodyweight" : e.e), { b: "Beginner", i: "Intermediate", e: "Expert" }[e.l], e.s.length ? "also works " + list(e.s.map(mname)) : ""].filter(Boolean).join(" · ")}</p><ol>${e.i.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><a href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.n + " exercise form")}" target="_blank" rel="noopener">Watch the form on YouTube</a></div>`;
const row = (it, i, src) => { const e = D.exById[it.id]; if (!e) return ""; const k = src + i; return `<li class="ex"><button class="line" data-act="open" data-v="${k}" aria-expanded="${open === k}"><span><b>${esc(e.n)}</b><small>${esc(cap(mname(e.m)))} · ${esc(e.e === "body only" ? "bodyweight" : e.e)}${tag(e)}</small></span><span class="num">${repText(it)}<small>rest ${it.rest} s</small></span></button>${open === k ? detail(e, `<div class="tools">${step("isets", it.sets, "Sets").replaceAll("data-act=", `data-i="${k}" data-act=`)}${step("ireps", e.h ? hold(it.reps) + " s" : it.reps, e.h ? "Hold" : "Reps").replaceAll("data-act=", `data-i="${k}" data-act=`)}<div class="btns"><button data-act="swap" data-i="${k}">Swap</button><button data-act="up" data-i="${k}">Move up</button><button data-act="del" data-i="${k}">Remove</button></div></div>`) : ""}</li>`; };

export function controls(t) {
  return `<div class="ctl"><div><h3>Equipment</h3>${seg("equip", t.equip, [["body", "Bodyweight"], ["dumbbell", "Dumbbells"], ["gym", "Full gym"]])}${t.equip === "gym" ? "" : `<div class="checks"><label><input type="checkbox" id="hasbar" data-chg="bar" ${t.bar ? "checked" : ""}> Pull-up bar</label><label><input type="checkbox" id="hasbench" data-chg="bench" ${t.bench ? "checked" : ""}> Bench</label></div>`}</div>
  <div><h3>Build it by</h3>${seg("mode", t.mode, [["sets", "Sets and reps"], ["time", "Time"]])}${t.mode === "sets" ? `<div class="steps">${step("count", t.count, "Exercises")}${step("sets", t.sets, "Sets")}${step("reps", t.reps, "Reps")}</div>` : `<label class="range" for="mins"><span>Minutes</span><output id="minsout">${t.minutes}</output><input type="range" id="mins" min="10" max="90" step="5" value="${t.minutes}" data-chg="minutes"></label>${seg("goal", t.goal, Object.entries(GOAL).map(([k, g]) => [k, g.t]))}`}</div></div>`;
}
export const chosen = () => tr().muscles;
export function trainView() {
  const t = tr(), s = session(), n = s.items.length, mins = minutesOf(s.items, t.mode === "time" ? t.minutes : 45), act = get("active");
  const gone = missing(t, s.items), p = profile();
  const lib = () => { const q = t.q.toLowerCase(), L = D.ex.filter((e) => e.k === browse && (q ? e.n.toLowerCase().includes(q) : t.muscles.some((m) => hits(e, m))) && (browse !== "lift" || q || e.q === t.equip)).sort((a, b) => (RANK.get(a.n) ?? 999) - (RANK.get(b.n) ?? 999) || a.n.localeCompare(b.n)); return `<p class="tap">Tap an exercise to see how to do it.</p><ul class="exs">${L.slice(0, 80).map((e) => `<li class="ex"><div class="two"><button class="line" data-act="open" data-v="b${e.id}" aria-expanded="${open === "b" + e.id}"><span><b>${esc(e.n)}</b><small>${esc(cap(mname(e.m)))} · ${esc(e.e === "body only" ? "bodyweight" : e.e)}${tag(e)}</small></span></button><button class="add" data-act="add" data-v="${esc(e.id)}" aria-label="Add ${esc(e.n)}">Add</button></div>${open === "b" + e.id ? detail(e) : ""}</li>`).join("") || `<li class="empty">Nothing here for this mix. Try another muscle or equipment.</li>`}</ul>${L.length > 80 ? `<p class="dim">Showing 80 of ${L.length}. Search to narrow it down.</p>` : ""}`; };
  return `<div class="train"><section class="stage" aria-label="Pick muscles"><div class="slot" id="slot">${figure(t.muscles, p.sex)}</div><p class="hint">Drag to turn. Tap a muscle to add or remove it.</p></section>
  <section class="side"><div class="head"><h1>${esc(title(t.muscles))}</h1><button class="add" data-act="mreset" aria-label="Reset muscles" ${t.muscles.length ? "" : "disabled"}>Reset</button></div><div class="chips">${MUSCLES.map((m) => `<button data-act="mus1" data-v="${m}" aria-pressed="${t.muscles.includes(m)}">${cap(mname(m))}</button>`).join("")}</div>
  ${controls(t)}<div class="cta"><button class="btn ghost" data-act="build">Build workout</button>${act ? `<button class="btn ghost" data-act="resume">Resume workout</button>` : ""}</div>
  <div class="tabs">${seg("tab", t.tab, [["plan", "Your workout"], ["lib", "All exercises"]])}</div>
  ${t.tab === "plan" ? `<div class="sum"><p><b>${n}</b> exercises, <b>${s.items.reduce((a, i) => a + i.sets, 0)}</b> sets, about <b>${mins}</b> min with warm-up</p>${n ? `<button class="btn red" data-act="start">Start</button>` : ""}</div>
    ${s.stale ? `<p class="note">You changed this list, so it was kept. Tap Build workout to replace it with your new settings.</p>` : ""}${gone.length && n && !s.edited ? `<p class="note">Not covered: ${esc(list(gone.map(mname)))}. ${t.mode === "time" ? "Add minutes" : "Add exercises"} or pick fewer muscles.</p>` : ""}
    ${n && !s.edited && t.mode === "sets" && n < t.count ? `<p class="note">Only ${n} exercise${n > 1 ? "s fit" : " fits"} this muscle and equipment. Add another muscle${t.equip === "body" && !t.bar ? " or tick Pull-up bar" : ""}.</p>` : ""}
    ${n ? `<p class="tap">Tap an exercise for the demo, steps and sets.</p>` : ""}<ul class="exs">${s.items.map((it, i) => row(it, i, "s")).join("") || `<li class="empty">Pick a muscle, then build a workout.</li>`}</ul><div class="btns"><button data-act="reroll">Different exercises</button><button data-act="copyw">Copy workout</button></div>`
  : `<div class="libhead">${seg("browse", browse, [["warm", "Warm-up"], ["lift", "Exercises"], ["stretch", "Stretch"]])}<input type="search" id="exq" placeholder="Search all ${D.ex.length} exercises" value="${esc(t.q)}" data-in="exq" aria-label="Search exercises"></div><div id="lib">${lib()}</div>`}
  </section></div>`;
}

/* Week */
const PUSH = ["chest", "shoulders", "triceps"], PULL = ["lats", "middle back", "biceps"], LEGS = ["quadriceps", "hamstrings", "glutes", "calves"], UP = ["chest", "lats", "shoulders", "middle back", "triceps", "biceps"], FULL = ["quadriceps", "chest", "lats", "hamstrings", "shoulders", "abdominals"];
const SPLIT = { 2: [[1, FULL], [4, FULL]], 3: [[1, FULL], [3, FULL], [5, FULL]], 4: [[1, UP], [2, LEGS], [4, UP], [5, LEGS]], 5: [[1, UP], [2, LEGS], [3, PUSH], [5, PULL], [6, LEGS]], 6: [[1, PUSH], [2, PULL], [3, LEGS], [4, PUSH], [5, PULL], [6, LEGS]] };
export const DOW = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const NAMES = [[FULL, "Full body"], [UP, "Upper body"], [LEGS, "Lower body"], [PUSH, "Push"], [PULL, "Pull"]];
export const dayName = (ms) => NAMES.find(([l]) => l.length === ms.length && l.every((m) => ms.includes(m)))?.[1] || title(ms);
const genDay = (ms, seed) => { const t = tr(); return generate({ ...t, muscles: ms, count: Math.max(t.count, ms.length) }, seed); };
export function buildWeek(n, keep) { const w = get("week", {}); const base = Number(w.seed || 0) + 1; const days = keep ? w.days.map((d, i) => ({ ...d, items: genDay(d.muscles, base * 10 + i) })) : SPLIT[n].map(([dow, ms], i) => ({ dow, muscles: [...ms], items: genDay(ms, i < 2 && base === 1 ? 1 : base * 10 + i) })); set("week", { n, key: weekKey(), about: about(), seed: base, time: w.time || "18:00", days }); }
function weekKey() { const t = tr(); return [t.equip, t.mode, ...(t.mode === "time" ? [t.minutes, t.goal] : [t.count, t.sets, t.reps]), ...(t.equip === "gym" ? [] : [t.bar, t.bench])].join(); }
function about() { const t = tr(); return `${EQN[t.equip]}, ${t.mode === "time" ? `${t.minutes} minutes a day` : `${t.sets} sets of ${t.reps}`}`; }
let editDay = null;
export function weekView() {
  const w = get("week"), t = tr();
  return `<section class="page"><h1>Your week</h1><p class="lead">${esc(w.about || about())}. Add weight once you hit every rep in every set.</p>
  <div class="ctl wide"><div><h3>Training days</h3>${seg("wdays", w.n, [2, 3, 4, 5, 6].map((x) => [x, x]))}</div><div><h3>Start time</h3><input type="time" id="wtime" value="${esc(w.time)}" data-chg="wtime" aria-label="Start time"></div></div>
  ${controls(t)}<div class="cta"><button class="btn" data-act="wbuild">Rebuild my week</button><button class="btn ghost" data-act="wcal">Send to calendar</button></div>${w.key && w.key !== weekKey() ? `<p class="note">Settings changed. Tap Rebuild my week to use them.</p>` : ""}
  <p class="tap">Tap an exercise for the demo, steps and sets.</p><div class="days">${w.days.map((d, i) => `<article><header><div><h2>${esc(dayName(d.muscles))}</h2><p class="dim">${DOW[d.dow]}, about ${minutesOf(d.items, t.mode === "time" ? t.minutes : 45)} min</p></div><button data-act="wstart" data-v="${i}" class="btn red">Start</button></header>
  <ul class="exs">${d.items.map((it, j) => row(it, j, `w${i}-`)).join("")}</ul><div class="btns"><button data-act="wedit" data-v="${i}" aria-expanded="${editDay === i}">Change day or muscles</button></div>${editDay === i ? `<label class="fld">Day<select id="wdow${i}" data-chg="wdow" data-i="${i}">${DOW.map((n, k) => `<option value="${k}" ${k === d.dow ? "selected" : ""}>${n}</option>`).join("")}</select></label><div class="chips">${MUSCLES.map((m) => `<button data-act="wmus" data-i="${i}" data-v="${m}" aria-pressed="${d.muscles.includes(m)}">${cap(mname(m))}</button>`).join("")}</div>` : ""}</article>`).join("")}</div></section>`;
}
const wtext = (name, items) => `${name}\n` + items.map((it) => `${D.exById[it.id].n}: ${repText(it).replace("×", "x")}, rest ${it.rest} s`).join("\n");
function nextDate(dow) { const d = new Date(); d.setDate(d.getDate() + ((dow - d.getDay() + 7) % 7 || 7)); return d; }
function calSheet() {
  const s = $("#sheet"); s.innerHTML = `<h2>Send your week to a calendar</h2><p>Each training day repeats weekly for 8 weeks, starting with the next one after today.</p><div class="btns col">${caps.mcp ? `<button class="btn" data-act="gcal">Add ${get("week").days.length} events to Google Calendar</button>` : ""}<button class="btn ghost" data-act="ics">Download .ics file for Apple, Google or Outlook</button><button data-act="close">Close</button></div>`; s.showModal();
}
const icsEsc = (s) => s.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");
const fold = (l) => l.match(/.{1,70}/gu).join("\r\n ");
function slots() { const w = get("week"), t = tr(); return w.days.map((d) => { const s = nextDate(d.dow), [h, m] = w.time.split(":").map(Number); s.setHours(h, m, 0, 0); return { name: dayName(d.muscles) + " workout", start: s, end: new Date(+s + minutesOf(d.items, t.mode === "time" ? t.minutes : 45) * 6e4), text: wtext(dayName(d.muscles), d.items) }; }); }
const stamp = (d) => `${day(d)}T${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:00`;
function ics() { const c = (d) => stamp(d).replace(/[-:]/g, ""); return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Full Plate//EN", ...slots().flatMap((e) => ["BEGIN:VEVENT", `UID:${uid()}@fullplate`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART:${c(e.start)}`, `DTEND:${c(e.end)}`, "RRULE:FREQ=WEEKLY;COUNT=8", `SUMMARY:${icsEsc(e.name)}`, `DESCRIPTION:${icsEsc(e.text)}`, "END:VEVENT"]), "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n"; }

/* Live workout */
let restEnd = 0, tick;
const past = (id) => { for (const k of (get("workouts", []) || []).slice().reverse()) { const i = k.items.find((x) => x.id === id); if (i) return i.sets.filter((s) => s.done); } return null; };
function begin(name, items) { if (!items.length) return; const now = get("active"); if (now && !confirmNew) { confirmNew = { name, items }; const s = $("#sheet"); s.innerHTML = `<h2>You have a workout open</h2><p>${esc(now.name)} is not finished.</p><div class="btns col"><button class="btn" data-act="resume">Go back to it</button><button class="btn ghost" data-act="fresh">Drop it and start ${esc(name)}</button></div>`; s.showModal(); return; } confirmNew = null; set("active", { name, start: Date.now(), items: items.map((it) => ({ ...it, sets: Array.from({ length: it.sets }, () => ({ w: "", r: "", done: false })) })) }); live(); }
let confirmNew = null;
let how = null; // the exercise whose steps are open in the live workout
export function live() {
  const a = get("active"), el = $("#live"); if (!a) { if (el.open) el.close(); return; }
  const us = profile().us, u = us ? "lb" : "kg", done = a.items.flatMap((i) => i.sets).filter((s) => s.done).length, all = a.items.flatMap((i) => i.sets).length;
  const y = $(".lives", el)?.scrollTop || 0, prevW = (s) => (!s?.w ? "" : (s.u || u) === u ? s.w : String(Math.round((u === "kg" ? s.w / 2.20462 : s.w * 2.20462) * 2) / 2));
  el.innerHTML = `<header><div><h2>${esc(a.name)}</h2><p class="dim"><span id="livesets">${done} of ${all}</span> sets done</p></div><button data-act="hide">Hide</button></header><div class="lives">${a.items.map((it, i) => { const e = D.exById[it.id], p = past(it.id); return `<article><h3>${esc(e.n)}</h3><p class="dim">${it.sets.length} × ${e.h ? hold(it.reps) + " s" : it.reps}, rest ${it.rest} s${p?.length ? `. Last time ${p.map((s) => `${s.w ? s.w + " " + (s.u || u) + " × " : ""}${s.r}`).slice(0, 3).map(esc).join(", ")}` : ""}</p>${it.sets.map((s, j) => `<div class="set${s.done ? " done" : ""}"><span>${j + 1}</span><label>${u}<input id="w${i}-${j}" inputmode="decimal" autocomplete="off" value="${esc(s.w)}" placeholder="${esc(prevW(p?.[j]) || (e.q === "body" ? "0" : ""))}" data-chg="lw" data-i="${i}" data-j="${j}"></label><label>${e.h ? "sec" : "reps"}<input id="r${i}-${j}" inputmode="numeric" autocomplete="off" value="${esc(s.r)}" placeholder="${e.h ? hold(it.reps) : it.reps}" data-chg="lr" data-i="${i}" data-j="${j}"></label><button data-act="ldone" data-i="${i}" data-j="${j}" aria-pressed="${s.done}">${s.done ? "Done" : "Log set"}</button></div>`).join("")}<div class="btns"><button data-act="laddset" data-i="${i}">Add a set</button><button data-act="lhow" data-v="${i}" aria-expanded="${how === i}">${how === i ? "Hide the steps" : "How to do it"}</button></div>${how === i ? detail(e) : ""}</article>`; }).join("")}</div><footer><div id="rest" hidden><b id="restn"></b> rest <button data-act="skip">Skip</button></div><button class="btn" data-act="finish">Finish workout</button><button data-act="drop">Discard</button></footer>`;
  if (!el.open) el.showModal(); $(".lives", el).scrollTop = y; drawRest(); place();
}
function drawRest() { clearInterval(tick); const f = () => { const l = Math.ceil((restEnd - Date.now()) / 1000), r = $("#rest"); if (!r) return clearInterval(tick); r.hidden = l <= 0; if (l > 0) $("#restn").textContent = `${Math.floor(l / 60)}:${String(l % 60).padStart(2, "0")}`; else clearInterval(tick); }; f(); tick = setInterval(f, 250); }

function edit(k, fn) { // k: s3 = today's workout item 3, w1-2 = week day 1 item 2
  if (k[0] === "s") { const s = structuredClone(session()); fn(s.items, Number(k.slice(1)), tr()); s.edited = true; set("session", s); }
  else { const [a, b] = k.slice(1).split("-").map(Number), w = structuredClone(get("week")); fn(w.days[a].items, b, { ...tr(), muscles: w.days[a].muscles }); set("week", w); }
}
const toggle = (ms, m) => (ms.includes(m) ? ms.filter((x) => x !== m) : [...ms, m]);
const make = (seed) => set("session", { items: tr().muscles.length ? generate(tr(), seed) : [], seed, muscles: tr().muscles });
// A list the person has changed by hand is not rebuilt until they ask for it
const wname = () => (tr().muscles.length ? title(tr().muscles) : "My workout");
const settle = () => { const s = session(); if (s.edited && s.items.length) set("session", { ...s, stale: true }); else make(1); };
const remake = () => { if (location.hash !== "#week") settle(); }; // the week waits for its Rebuild button
export const acts = {
  mus: (v) => { const t = tr(), ms = v.split(","), on = ms.some((m) => t.muscles.includes(m)); put({ muscles: on ? t.muscles.filter((m) => !ms.includes(m)) : [...t.muscles, ...ms], q: "" }); settle(); },
  mreset: () => { put({ muscles: [], q: "" }); settle(); const c = $(".train .chips"); if (c) c.scrollLeft = 0; toast(session().stale ? "Muscles cleared. Your edited workout was kept." : "Muscles cleared"); },
  mus1: (v) => { put({ muscles: toggle(tr().muscles, v), q: "" }); settle(); },
  equip: (v) => { put({ equip: v }); remake(); }, mode: (v) => { put({ mode: v }); remake(); }, goal: (v) => { put({ goal: v }); remake(); },
  count: (v) => { put({ count: clamp(tr().count + +v, 1, 12) }); remake(); }, sets: (v) => { put({ sets: clamp(tr().sets + +v, 1, 8) }); remake(); }, reps: (v) => { put({ reps: clamp(tr().reps + +v, 1, 30) }); remake(); },
  build: () => { if (!tr().muscles.length) { toast("Pick a muscle first"); return "keep"; } put({ tab: "plan" }); make(1); toast("Workout built"); setTimeout(() => $(".sum")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block: "center" }), 30); }, reroll: () => { if (!tr().muscles.length) { toast("Pick a muscle first"); return "keep"; } make((session().seed || 1) + 1); }, tab: (v) => put({ tab: v }), browse: (v) => { browse = v; open = null; },
  open: (v) => { open = open === v ? null : v; },
  isets: (v, d) => edit(d.i, (L, i) => (L[i].sets = clamp(L[i].sets + +v, 1, 10))), ireps: (v, d) => edit(d.i, (L, i) => { const e = D.exById[L[i].id]; L[i].reps = clamp(L[i].reps + +v * (e.h ? 2 : 1), e.h ? 8 : 1, 30); }),
  swap: (v, d) => edit(d.i, (L, i, t) => { const e = D.exById[L[i].id], m = t.muscles.find((x) => hits(e, x)) || e.m, P = pool(m, t, true), at = P.findIndex((x) => x.id === e.id), n = [...P.slice(at + 1), ...P.slice(0, Math.max(at, 0))].find((x) => !L.some((y) => y.id === x.id)); if (n) L[i].id = n.id; else toast("No other exercise fits"); }),
  up: (v, d) => { edit(d.i, (L, i) => { if (i) [L[i - 1], L[i]] = [L[i], L[i - 1]]; }); open = null; }, del: (v, d) => { edit(d.i, (L, i) => L.splice(i, 1)); open = null; },
  add: (v) => { const s = structuredClone(session()), t = tr(), g = GOAL[t.goal]; if (s.items.some((i) => i.id === v)) return toast("Already in your workout"); const reps = t.mode === "time" ? g.reps : t.reps; s.items.push({ id: v, sets: t.mode === "time" ? g.sets : t.sets, reps, rest: restFor(reps) }); s.edited = true; set("session", s); toast("Added to your workout"); },
  copyw: () => copy(wtext(wname(), session().items), "Workout copied"),
  start: () => begin(wname(), session().items), resume: () => { confirmNew = null; $("#sheet").close(); live(); }, fresh: () => { const c = confirmNew; $("#sheet").close(); set("active", null); confirmNew = null; begin(c.name, c.items); },
  wstart: (v) => { const d = get("week").days[v]; begin(dayName(d.muscles), d.items); },
  wdays: (v) => { buildWeek(+v); editDay = null; }, wbuild: () => { buildWeek(get("week").n, true); toast("Week rebuilt"); }, wedit: (v) => { editDay = editDay === +v ? null : +v; },
  wmus: (v, d) => { const w = structuredClone(get("week")), x = w.days[d.i]; x.muscles = toggle(x.muscles, v); x.items = genDay(x.muscles, 1); set("week", w); },
  wcal: () => { calSheet(); return "keep"; }, ics: () => { save("full-plate-week.ics", ics(), "text/calendar"); return "keep"; },
  gcal: async (v, d, b) => { b.disabled = true; let n = 0; const all = slots(); try { for (const e of all) { b.textContent = `Adding ${n + 1} of ${all.length}`; await caps.mcp.callTool("Google Calendar", "create_event", { summary: e.name, startTime: stamp(e.start), endTime: stamp(e.end), description: e.text, recurrenceData: ["RRULE:FREQ=WEEKLY;COUNT=8"] }); n++; } b.textContent = `Added ${n} events`; toast("Your week is on Google Calendar"); } catch (e) { b.textContent = n ? `Added ${n} of ${all.length}, then it stopped` : "Google Calendar is not available. Use the .ics file."; } return "keep"; },
  hide: () => { $("#live").close(); }, skip: () => { restEnd = 0; drawRest(); return "keep"; },
  ldone: (v, d) => { const a = structuredClone(get("active")), it = a.items[d.i], s = it.sets[d.j]; s.done = !s.done; s.off = !s.done; if (s.done) { const w = $(`#w${d.i}-${d.j}`), r = $(`#r${d.i}-${d.j}`); s.w = w.value || (w.placeholder !== "0" ? w.placeholder : ""); s.r = r.value || r.placeholder; s.u = profile().us ? "lb" : "kg"; restEnd = Date.now() + it.rest * 1000; } set("active", a); live(); return "keep"; },
  lhow: (v) => { how = how === +v ? null : +v; live(); $(`#live [data-act="lhow"][data-v="${v}"]`)?.focus({ preventScroll: true }); return "keep"; },
  laddset: (v, d) => { const a = structuredClone(get("active")); a.items[d.i].sets.push({ w: "", r: "", done: false }); set("active", a); live(); return "keep"; },
  finish: () => { const a = structuredClone(get("active")); for (const i of a.items) for (const s of i.sets) if (!s.done && !s.off && (s.w || s.r)) Object.assign(s, { done: true, r: s.r || String(D.exById[i.id].h ? hold(i.reps) : i.reps), u: profile().us ? "lb" : "kg" }); // typed but not tapped still counts
    const n = a.items.flatMap((i) => i.sets).filter((s) => s.done).length; if (!n) { toast("Log at least one set first"); return "keep"; } set("workouts", [...(get("workouts", []) || []), { id: uid(), day: day(), name: a.name, min: Math.max(1, Math.round((Date.now() - a.start) / 6e4)), items: a.items.map((i) => ({ id: i.id, sets: i.sets.filter((s) => s.done) })).filter((i) => i.sets.length) }].slice(-400)); set("active", null); restEnd = 0; $("#live").close(); toast(`${n} set${n > 1 ? "s" : ""} saved. See them in Track.`); },
  drop: (v, d, b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Tap again to discard"; return "keep"; } set("active", null); restEnd = 0; $("#live").close(); },
};
export const chg = {
  bar: (e) => { put({ bar: e.checked }); remake(); }, bench: (e) => { put({ bench: e.checked }); remake(); }, minutes: (e) => { put({ minutes: +e.value }); remake(); },
  wtime: (e) => { set("week", { ...get("week"), time: e.value || "18:00" }); return "keep"; }, wdow: (e) => { const w = structuredClone(get("week")); w.days[e.dataset.i].dow = +e.value; w.days.sort((a, b) => a.dow - b.dow); editDay = null; set("week", w); },
  lw: (e) => liveSet(e, "w"), lr: (e) => liveSet(e, "r"),
};
function liveSet(e, k) { const a = structuredClone(get("active")), s = a.items[e.dataset.i].sets[e.dataset.j]; s[k] = e.value.replace(/[^\d.]/g, ""); s.off = false; set("active", a); return "keep"; }
