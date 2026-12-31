import { $, load, connect, onSync, D, toast, get, seed, profile, keeps } from "./core.js";
import { mount } from "./figure.js"; import { place } from "./moves.js"; import * as T from "./train.js"; import * as M from "./meals.js"; import * as K from "./track.js";
const acts = { ...T.acts, ...M.acts, ...K.acts }, chg = { ...T.chg, ...M.chg, ...K.chg }, inp = { ...M.inp, ...K.inp, exq: (e) => { T.put({ q: e.value }); const p = e.selectionStart; draw(); const n = $("#exq"); n.focus(); n.setSelectionRange(p, p); } }, forms = { ...M.forms, ...K.forms };
const VIEWS = { train: T.trainView, week: T.weekView, meals: M.mealsView, shop: M.shopView, track: K.trackView };
let tab = "train";
const route = () => { const h = location.hash.slice(1); tab = VIEWS[h] ? h : "train"; };
function draw() {
  if (!D.ready) return;
  const a = document.activeElement, key = a && a !== document.body && [a.id, a.dataset?.act, a.dataset?.v, a.dataset?.i], y = scrollY;
  const cx = $(".train .chips")?.scrollLeft;
  $("#app").innerHTML = VIEWS[tab](); if (tab === "track") K.after(); if (tab === "train") mount($("#slot"), T.chosen(), profile().sex, (m) => run(T.acts.mus1, m)); if (cx && $(".train .chips")) $(".train .chips").scrollLeft = cx;
  place();
  document.querySelectorAll("nav a").forEach((n) => (n.hash === "#" + tab ? n.setAttribute("aria-current", "page") : n.removeAttribute("aria-current")));
  scrollTo(0, y);
  if (key) { const el = key[0] ? document.getElementById(key[0]) : [...document.querySelectorAll(`#app [data-act="${key[1]}"]`)].find((e) => e.dataset.v === key[2] && e.dataset.i === key[3]); el?.focus({ preventScroll: true }); }
}
const run = async (fn, ...a) => { let r; try { r = await fn(...a); } catch (e) { console.error(e); toast("That did not work. Try again."); return; } if (r === "keep") return; if (r === "targets" || r === "replan") M.acts.mplan.length === 0 && M.plan(M.meals().seed); draw(); };
// A tap just beside a muscle still counts
const near = (e) => { if (!e.target.closest(".fig svg")) return null; for (const r of [6, 12, 20]) for (let a = 0; a < 6.28; a += 0.785) { const m = document.elementFromPoint(e.clientX + r * Math.cos(a), e.clientY + r * Math.sin(a))?.closest("g[data-act]"); if (m) return m; } return null; };
document.addEventListener("click", (e) => { const b = e.target.closest("[data-act]") || near(e); if (!b || b.disabled) return; const k = b.dataset.act; if (k === "close") return $("#sheet").close(); if (k === "go") { location.hash = b.dataset.v; return; } if (acts[k]) run(acts[k], b.dataset.v, b.dataset, b); });
document.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.matches?.("g[data-act]")) { e.preventDefault(); run(acts[e.target.dataset.act], e.target.dataset.v, e.target.dataset, e.target); } });
document.addEventListener("change", (e) => { const k = e.target.dataset?.chg; if (k && chg[k]) run(chg[k], e.target); });
document.addEventListener("input", (e) => { if (e.target.id === "mins") $("#minsout").textContent = e.target.value; const k = e.target.dataset?.in; if (k && inp[k]) inp[k](e.target); });
document.addEventListener("submit", (e) => { e.preventDefault(); const k = e.target.dataset.form; if (forms[k]) run(forms[k]); });
addEventListener("hashchange", () => { route(); draw(); scrollTo(0, 0); });
onSync((why) => { if ($("#live").open || $("#sheet").open) return; const a = document.activeElement; if (a && /INPUT|SELECT|TEXTAREA/.test(a.tagName) && why === "data") { a.addEventListener("blur", draw, { once: true }); return; } draw(); });
// Outside claude.ai the page has no account behind it, so say once where the data lives and ask the browser to keep it
if (!window.claude) {
  navigator.storage?.persist?.().catch(() => {});
  const app = matchMedia("(display-mode: standalone)").matches || navigator.standalone; let told = keeps; try { told = localStorage.getItem("fp-told"); } catch {}
  if (!app && !told) { const n = $("#told"); n.hidden = false; if (!keeps) n.querySelector("p").textContent = "This browser is not saving what you enter. Private browsing often causes this. Open the link in a normal window."; n.querySelector("button").onclick = () => { n.remove(); try { localStorage.setItem("fp-told", 1); } catch {} }; }
}
route();
load((p) => { const b = $("#loadbar"); if (b) b.style.width = p * 100 + "%"; }).then(() => { seed(() => { T.ensure(); M.ensureMeals(); }); draw(); connect(); if (get("active")) toast("You have a workout open. Tap Resume on Train."); }).catch((e) => { console.error(e); $("#app").innerHTML = `<section class="page"><h1>The data did not load</h1><p>Check your connection and reload the page.</p></section>`; });
