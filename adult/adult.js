/* Invention Lab, Advanced Edition. Routes: #/  #/catalogue  #/i/<id>  #/assessment  #/<course>  #/<course>/<chapter> */
"use strict";
const view = document.getElementById("view"), LIB = window.ADULT_LIB || [], KEY = "inventionLab.adult.v1";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let st = { read: {}, best: 0 }; try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* storage blocked */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* storage blocked */ } };
const n0 = (x) => Number(x).toLocaleString("en-US"), mins = (w) => Math.max(1, Math.round(w / 220));
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const jobs = {};
const load = (src) => jobs[src] || (jobs[src] = new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => { delete jobs[src]; no(new Error(src)); }; document.head.appendChild(s); }));
const isRead = (s, n) => (st.read[s] || []).includes(n);
/* [3] or [2, 5] or [4-6] become links to the source list */
const cites = (s, max) => esc(s).replace(/\[(\d+(?:\s*[,–-]\s*\d+)*)\]/g, (m, x) => "[" + x.replace(/\d+/g, (d) => +d >= 1 && +d <= max ? `<a href="#src-${d}" data-src="${d}" aria-label="Source ${d}">${d}</a>` : d) + "]").replace(/\[(?=<a)([^\]]+)\]/g, '<span class="cite">[$1]</span>');
const table = (t, max) => `<div class="tbl"><table><caption>${cites(t.caption, max)}</caption><thead><tr>${t.head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c) => `<td>${cites(c, max)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const block = (b, max) => typeof b === "string" ? `<p>${cites(b, max)}</p>` : b.eq ? `<div class="eq"><span>${esc(b.eq)}</span>${b.where ? `<small>${esc(b.where)}</small>` : ""}</div>` : b.table ? table(b.table, max) : "";
const fig = (p) => p ? `<figure><img src="${esc(p.src)}" alt="${esc(p.alt)}" loading="lazy" /><figcaption>${esc(p.alt)}. <a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.author || "Wikimedia Commons")}</a>, ${esc(p.license)}</figcaption></figure>` : "";
function page(title, html, nav, family) {
  document.title = (title ? title + " | " : "") + "Invention Lab, Advanced Edition"; view.innerHTML = html;
  document.querySelectorAll("[data-nav]").forEach((a) => { const on = a.dataset.nav === nav; a.classList.toggle("active", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  document.getElementById("switch").href = family || "../index.html";
}
function home() {
  const W = LIB.reduce((t, c) => t + c.words, 0), C = LIB.reduce((t, c) => t + c.toc.length, 0), r = Object.values(st.read).reduce((t, a) => t + a.length, 0);
  page("", `<h1>Advanced Edition</h1><p>${LIB.length} university-level courses on inventions that reshaped science, industry and society. Each chapter states its argument, works through the engineering and economics, reports where the evidence is disputed, and cites its sources.</p>
    <p class="soft small">${C} chapters, about ${n0(Math.round(W / 1000) * 1000)} words. Chapters read on this device: ${r}.</p>
    <div class="courses">${LIB.map((c) => `<a class="course" href="#/${c.slug}"><img src="${esc(c.cover)}" alt="" loading="lazy" /><div><b>${esc(c.title)}</b><p>${esc(c.blurb)}</p><span class="soft small">${c.toc.length} chapters, ${n0(c.words)} words${(st.read[c.slug] || []).length ? `, ${st.read[c.slug].length} read` : ""}</span></div></a>`).join("")}</div>`, "home");
}
function course(c) {
  const next = c.toc.find((x) => !isRead(c.slug, x[0])) || c.toc[0];
  page(c.title, `<p class="crumbs"><a href="#/">Courses</a> / ${esc(c.title)}</p><h1>${esc(c.title)}</h1><p>${esc(c.blurb)}</p><p class="soft small">${c.toc.length} chapters, ${n0(c.words)} words, about ${Math.round(mins(c.words) / 60)} hours of reading.</p>${c.note ? `<p class="small"><b>Note:</b> ${esc(c.note.text)} <a href="${esc(c.note.link)}">Open chapter 1 in family mode</a></p>` : ""}
    ${next ? `<p><a class="btn" href="#/${c.slug}/${next[0]}">Open chapter ${next[0]}</a></p>` : ""}
    <div class="tbl"><table class="toc"><thead><tr><th>No.</th><th>Chapter</th><th class="hide-s">Period</th><th>Length</th><th>Status</th></tr></thead><tbody>${c.toc.map((x) => `<tr><td>${x[0]}</td><td><a href="#/${c.slug}/${x[0]}">${esc(x[1])}</a></td><td class="hide-s">${esc(x[2])}</td><td>${mins(x[3])} min</td><td>${isRead(c.slug, x[0]) ? "Read" : ""}</td></tr>`).join("")}</tbody></table></div>`, "home", "../deep.html#/" + c.slug);
}
function question(q, i) {
  const f = document.createElement("div"); f.className = "q"; f.innerHTML = `<p class="t">${i + 1}. ${esc(q.q)}</p>`;
  shuffle([q.a, ...q.wrong]).forEach((o) => { const b = document.createElement("button"); b.className = "opt"; b.textContent = o; b.dataset.o = o; f.appendChild(b); }); return f;
}
const mark = (f, q, pick) => { f.querySelectorAll(".opt").forEach((b) => { b.disabled = true; b.classList.remove("sel"); if (b.dataset.o === q.a) b.classList.add("yes"); else if (b.dataset.o === pick) b.classList.add("no"); }); const p = document.createElement("p"); p.className = "why"; p.setAttribute("role", "status"); p.textContent = (pick === q.a ? "Correct. " : pick ? "Incorrect. " : "Not answered. ") + q.why; f.appendChild(p); return p; };
function chapter(c, n) {
  const i = c.chapters.findIndex((x) => x.n === n); if (i < 0) { location.replace("#/" + c.slug); return; }
  const p = c.chapters[i], prev = c.chapters[i - 1], next = c.chapters[i + 1], S = p.sources.length, ph = p.photos, at = { 0: ph[0], 2: ph[1], 4: ph[2] };
  page(`${c.title}, chapter ${n}`, `<article class="chapter"><p class="crumbs"><a href="#/">Courses</a> / <a href="#/${c.slug}">${esc(c.title)}</a> / Chapter ${n}</p>
    <h1>${n}. ${esc(p.title)}</h1><p class="soft small">${esc(p.when)}. ${n0(p.words)} words, about ${mins(p.words)} minutes.</p>
    <div class="abstract"><b>Abstract</b><p>${cites(p.abstract, S)}</p></div>
    <ol class="contents">${p.sections.map((s, k) => `<li><a href="#sec-${k + 1}" data-sec="${k + 1}">${esc(s.heading)}</a></li>`).join("")}</ol>
    <div class="txt">${p.sections.map((s, k) => `<section id="sec-${k + 1}"><h2>${n}.${k + 1} ${esc(s.heading)}</h2>${s.blocks.map((b) => block(b, S)).join("")}${fig(at[k])}</section>`).join("")}</div>
    <h2>Key terms</h2><dl>${p.terms.map((x) => `<dt>${esc(x.term)}</dt><dd>${esc(x.def)}</dd>`).join("")}</dl>
    <h2>Review questions</h2><div id="qs"></div>
    <h2>For discussion</h2><ol>${p.discussion.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
    <h2>Sources</h2><ol class="src">${p.sources.map((s, k) => `<li id="src-${k + 1}"><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>. ${esc(s.publisher)}.</li>`).join("")}</ol>
    <p><button class="btn ghost" id="done">${isRead(c.slug, n) ? "Marked as read" : "Mark as read"}</button></p>
    <nav class="pager" aria-label="Chapters">${prev ? `<a href="#/${c.slug}/${prev.n}">Previous: ${prev.n}. ${esc(prev.title)}</a>` : "<span></span>"}${next ? `<a href="#/${c.slug}/${next.n}">Next: ${next.n}. ${esc(next.title)}</a>` : `<a href="#/${c.slug}">Course contents</a>`}</nav></article>`, "home", `../deep.html#/${c.slug}/${n}`);
  const box = document.getElementById("qs"); p.check.forEach((q, k) => { const f = question(q, k); f.addEventListener("click", (e) => { const b = e.target.closest(".opt"); if (b && !b.disabled) mark(f, q, b.dataset.o); }); box.appendChild(f); });
  document.getElementById("done").onclick = (e) => { const a = st.read[c.slug] || (st.read[c.slug] = []), k = a.indexOf(n); if (k < 0) a.push(n); else a.splice(k, 1); save(); e.target.textContent = k < 0 ? "Marked as read" : "Mark as read"; };
}
/* links inside a chapter scroll without changing the address (the address holds the chapter) */
view.addEventListener("click", (e) => { const a = e.target.closest("[data-src],[data-sec]"); if (!a) return; e.preventDefault(); const t = document.getElementById(a.dataset.src ? "src-" + a.dataset.src : "sec-" + a.dataset.sec); if (t) { t.scrollIntoView({ block: a.dataset.src ? "center" : "start" }); if (a.dataset.src) { t.style.background = "#fff8e1"; setTimeout(() => { t.style.background = ""; }, 2500); } } });
let cat = { q: "", c: "" };
async function catalogue() {
  await load("../data/inventions.js"); const A = window.INVENTIONS.slice().sort((a, b) => a.year - b.year), cs = [...new Set(A.map((x) => x.category))].sort();
  page("Catalogue", `<h1>Catalogue of ${A.length} inventions</h1><p>A chronological reference list. Open an entry for its technical principle, origins and consequences.</p><div class="tools"><input id="cq" type="search" placeholder="Search name, person or place" aria-label="Search" value="${esc(cat.q)}" /><select id="cc" aria-label="Category"><option value="">All categories</option>${cs.map((x) => `<option${x === cat.c ? " selected" : ""}>${esc(x)}</option>`).join("")}</select></div><p class="soft small" id="cn" role="status"></p><div class="tbl"><table><thead><tr><th>Date</th><th>Invention</th><th class="hide-s">Attributed to</th><th class="hide-s">Category</th></tr></thead><tbody id="cb"></tbody></table></div>`, "catalogue");
  const draw = () => { cat = { q: cq.value, c: cc.value }; const q = cat.q.trim().toLowerCase(), l = A.filter((x) => (!cat.c || x.category === cat.c) && (!q || [x.name, x.who, x.where, x.when].join(" ").toLowerCase().includes(q))); document.getElementById("cn").textContent = `${l.length} entries`; document.getElementById("cb").innerHTML = l.map((x) => `<tr><td>${esc(x.when)}</td><td><a href="#/i/${esc(x.id)}">${esc(x.name)}</a></td><td class="hide-s">${esc(x.who)}</td><td class="hide-s">${esc(x.category)}</td></tr>`).join(""); };
  const cq = document.getElementById("cq"), cc = document.getElementById("cc"); cq.oninput = cc.onchange = draw; draw();
}
async function entry(id) {
  await load("../data/inventions.js"); const A = window.INVENTIONS, x = A.find((y) => y.id === id); if (!x) { location.replace("#/catalogue"); return; }
  const led = (x.ledTo || []).map((k) => A.find((y) => y.id === (k.id || k))).filter(Boolean), c = LIB.find((l) => l.slug === id);
  page(x.name, `<article class="chapter"><p class="crumbs"><a href="#/catalogue">Catalogue</a> / ${esc(x.name)}</p><h1>${esc(x.name)}</h1><div class="tbl"><table><tbody><tr><th scope="row">Date</th><td>${esc(x.when)}</td></tr><tr><th scope="row">Place</th><td>${esc(x.where)}</td></tr><tr><th scope="row">Attributed to</th><td>${esc(x.who)}</td></tr><tr><th scope="row">Category</th><td>${esc(x.category)}</td></tr></tbody></table></div><div class="txt"><p>${esc(x.expert)}</p><h2>Principle of operation</h2><p>${esc(x.how)}</p><h2>Prior practice</h2><p>${esc(x.before)}</p><h2>Consequences</h2><p>${esc(x.impact)}</p></div><h2>Notes</h2><ul>${(x.facts || []).map((f) => `<li>${esc(f)}</li>`).join("")}</ul>${led.length ? `<h2>Later developments</h2><p>${led.map((y) => `<a href="#/i/${esc(y.id)}">${esc(y.name)}</a>`).join(", ")}</p>` : ""}${c ? `<p><a class="btn" href="#/${c.slug}">Open the full course</a></p>` : ""}</article>`, "catalogue");
}
async function assessment() {
  await load("data/exam.js"); const E = window.ADULT_EXAM;
  page("Assessment", `<h1>Assessment</h1><p>Each attempt draws a new set of questions at random from a bank of ${n0(E.length)}, with the answers in a new order.</p><div class="tools"><select id="ac" aria-label="Course"><option value="">All courses</option>${LIB.filter((c) => c.toc.length).map((c) => `<option value="${c.slug}">${esc(c.title)}</option>`).join("")}</select><select id="an" aria-label="Number of questions"><option>10</option><option selected>20</option><option>50</option></select><button class="btn" id="ag">Start new attempt</button></div><p class="soft small">Best result on this device: ${st.best}%</p><div id="ar"></div>`, "assessment");
  const box = document.getElementById("ar"), go = () => {
    const s = document.getElementById("ac").value, qs = shuffle(E.filter((q) => !s || q.s === s)).slice(0, +document.getElementById("an").value), picks = []; box.innerHTML = "";
    const fs = qs.map((q, i) => { const f = question(q, i); f.addEventListener("click", (e) => { const b = e.target.closest(".opt"); if (!b || b.disabled) return; f.querySelectorAll(".opt").forEach((o) => { o.classList.toggle("sel", o === b); o.setAttribute("aria-pressed", String(o === b)); }); picks[i] = b.dataset.o; }); box.appendChild(f); return f; });
    const sub = document.createElement("button"); sub.className = "btn"; sub.textContent = "Submit"; box.appendChild(sub);
    sub.onclick = () => { sub.remove(); let r = 0; qs.forEach((q, i) => { if (picks[i] === q.a) r++; const w = mark(fs[i], q, picks[i]); w.insertAdjacentHTML("beforeend", ` <a href="#/${q.s}/${q.n}">Chapter ${q.n}</a>`); }); const pc = Math.round(100 * r / qs.length); if (pc > st.best) { st.best = pc; save(); } const d = document.createElement("div"); d.className = "score"; d.setAttribute("role", "status"); d.innerHTML = `<b>${r} of ${qs.length} correct (${pc}%)</b>`; box.prepend(d); d.scrollIntoView({ block: "center" }); };
  }; document.getElementById("ag").onclick = go;
}
let run = 0;
async function route() {
  const me = ++run, [a, b] = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
  try {
    if (!a) home(); else if (a === "catalogue") await catalogue(); else if (a === "i") await entry(b); else if (a === "assessment") await assessment();
    else { const c = LIB.find((x) => x.slug === a); if (!c) { location.replace("#/"); return; } if (!b) course(c); else { view.innerHTML = '<p class="soft">Loading.</p>'; await load(`data/${a}.js`); if (me !== run) return; chapter(window.ADULT[a], +b); } }
  } catch (e) { view.innerHTML = '<p>This page could not be loaded. Check your connection and reload.</p>'; }
  window.scrollTo(0, 0);
}
addEventListener("hashchange", route); route();
