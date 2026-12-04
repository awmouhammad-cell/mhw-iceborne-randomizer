/* Randomizer : préréglages, réglages, tirage et fiche de chasse */
"use strict";

/* ---------- Outils ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function hash(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19 } h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return (h ^= h >>> 16) >>> 0 }
function rng(seed) { let a = hash(String(seed)); return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
const pick = (r, a) => a[Math.floor(r() * a.length)];
const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const randCode = n => Array.from(crypto.getRandomValues(new Uint32Array(n)), v => CODE_CHARS[v % CODE_CHARS.length]).join("");
const store = {
  get(k, d) { try { const v = localStorage.getItem("mhwir." + k); return v == null ? d : JSON.parse(v) } catch { return d } },
  set(k, v) { try { localStorage.setItem("mhwir." + k, JSON.stringify(v)) } catch { } }
};
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2000) }
function copy(text, msg) {
  const done = () => toast(msg);
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, () => fallback());
  else fallback();
  function fallback() { const ta = document.createElement("textarea"); ta.value = text; document.body.append(ta); ta.select(); try { document.execCommand("copy"); done() } catch { toast("Copie impossible") } ta.remove() }
}
/* Petite fenêtre de saisie (remplace prompt) */
function ask(title, text, value) {
  return new Promise(res => {
    const d = $("#dlg"); $("#dlg-t").textContent = title; $("#dlg-p").textContent = text || ""; const i = $("#dlg-i"); i.value = value || "";
    d.onclose = () => res(d.returnValue === "ok" ? i.value.trim() : null);
    d.returnValue = ""; d.showModal(); i.focus(); i.select();
  });
}
function confirmBox(title, text) {
  return new Promise(res => {
    const d = $("#dlg"); $("#dlg-t").textContent = title; $("#dlg-p").textContent = text; const i = $("#dlg-i"); i.hidden = true;
    d.onclose = () => { i.hidden = false; res(d.returnValue === "ok") };
    d.returnValue = ""; d.showModal();
  });
}
const tintImg = (src, color) => `<span class="tint" style="-webkit-mask-image:url('${src}');mask-image:url('${src}');${color ? "--tc:" + color : ""}" aria-hidden="true"></span>`;

/* ---------- Onglets ---------- */
document.querySelectorAll("nav.tabs button").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll("nav.tabs button").forEach(x => x.setAttribute("aria-selected", x === b));
  document.querySelectorAll(".tab").forEach(t => t.classList.toggle("on", t.id === b.getAttribute("aria-controls")));
  store.set("tab", b.id);
}));
{ const t = store.get("tab"); if (t && $("#" + t)) $("#" + t).click() }

/* ---------- Réglages ---------- */
const RANK_CHOICES = [["all", "Tous", "Au hasard"], ["L", "Inférieur", "Rang inférieur"], ["H", "Supérieur", "α / β"], ["M", "Maître", "α+ / β+"]];
function defaults() {
  return { opts: Object.fromEntries(OPTIONS.map(o => [o.id, !!o.on])), rank: "all", nmalus: 2, malus: Object.fromEntries(MALUS.map(m => [m.id, !!m.on])) };
}
function normalize(s) {
  const d = defaults(); s = s || {};
  return { opts: { ...d.opts, ...(s.opts || {}) }, rank: RANK_CHOICES.some(r => r[0] === s.rank) ? s.rank : "all", nmalus: Math.max(0, Math.min(6, +s.nmalus || 0)), malus: { ...d.malus, ...(s.malus || {}) } };
}
let settings = normalize(store.get("settings", defaults()));

function optCard(id, title, desc, icon, on, extra = "") {
  return `<button type="button" class="opt ${extra}" data-id="${id}" aria-pressed="${on}">${icon ? `<span class="oi">${svgIcon(icon)}</span>` : ""}<span class="tick"></span><b>${esc(title)}</b>${desc ? `<span class="d">${esc(desc)}</span>` : ""}</button>`;
}
function drawSettings() {
  $("#opts").innerHTML = OPTIONS.map(o => optCard(o.id, o.t, o.d, o.icon, settings.opts[o.id])).join("");
  $("#ranks").innerHTML = RANK_CHOICES.map(([id, t, d]) => `<button type="button" class="opt" data-id="${id}" aria-pressed="${settings.rank === id}"><b>${t}</b><small>${d}</small></button>`).join("");
  $("#malus").innerHTML = MALUS.map(m => optCard(m.id, m.t, m.d, "", settings.malus[m.id], "malus-c")).join("");
  $("#nmalus").textContent = settings.nmalus;
  // options d'icônes colorées
  document.querySelectorAll("#opts .opt").forEach(b => { const o = OPTIONS.find(x => x.id === b.dataset.id); const e = ELEMENTS.find(x => x.id === o.icon); b.querySelector(".oi").style.color = e ? e.color : "" });
  drawPresets();
}
function changed() { store.set("settings", settings); drawSettings() }
$("#opts").addEventListener("click", e => { const b = e.target.closest(".opt"); if (!b) return; settings.opts[b.dataset.id] = !settings.opts[b.dataset.id]; changed() });
$("#ranks").addEventListener("click", e => { const b = e.target.closest(".opt"); if (!b) return; settings.rank = b.dataset.id; changed() });
$("#malus").addEventListener("click", e => { const b = e.target.closest(".opt"); if (!b) return; settings.malus[b.dataset.id] = !settings.malus[b.dataset.id]; changed() });
$("#m-minus").onclick = () => { settings.nmalus = Math.max(0, settings.nmalus - 1); changed() };
$("#m-plus").onclick = () => { settings.nmalus = Math.min(6, settings.nmalus + 1); changed() };
$("#m-all").onclick = () => { MALUS.forEach(m => settings.malus[m.id] = true); changed() };
$("#m-none").onclick = () => { MALUS.forEach(m => settings.malus[m.id] = false); changed() };

/* ---------- Préréglages (localStorage) ---------- */
let presets = store.get("presets", []);
let activePreset = store.get("activePreset", null);
const same = (a, b) => JSON.stringify(normalize(a)) === JSON.stringify(normalize(b));
function savePresets() { store.set("presets", presets); store.set("activePreset", activePreset) }
function drawPresets() {
  const act = presets.find(p => p.id === activePreset);
  if (!act) activePreset = null;
  $("#presets").innerHTML = presets.length ? presets.map(p => `<button type="button" class="chip ${p.id === activePreset ? "on" : ""}" data-id="${p.id}" title="Charger « ${esc(p.name)} »">${esc(p.name)}${p.id === activePreset && !same(p.settings, settings) ? '<span class="dirty" title="Modifié"></span>' : ""}</button>`).join("")
    : `<span class="empty">Aucun préréglage. Configure ta chasse puis clique sur « Nouveau préréglage ».</span>`;
  $("#p-rename").disabled = $("#p-del").disabled = !act;
  $("#p-state").textContent = act ? (same(act.settings, settings) ? `« ${act.name} » chargé` : `« ${act.name} » modifié : clique sur Enregistrer pour le mettre à jour`) : "";
}
$("#presets").addEventListener("click", e => {
  const c = e.target.closest(".chip"); if (!c) return;
  const p = presets.find(x => x.id === c.dataset.id); if (!p) return;
  activePreset = p.id; settings = normalize(p.settings); savePresets(); changed(); toast(`Préréglage « ${p.name} » chargé`);
});
async function newPreset() {
  const name = await ask("Nouveau préréglage", "Donne un nom à cette configuration.", "Réglage " + (presets.length + 1));
  if (!name) return;
  const p = { id: "p" + Date.now().toString(36), name: name.slice(0, 30), settings: normalize(settings) };
  presets.push(p); activePreset = p.id; savePresets(); drawPresets(); toast(`« ${p.name} » enregistré`);
}
$("#p-new").onclick = newPreset;
$("#p-save").onclick = () => {
  const p = presets.find(x => x.id === activePreset);
  if (!p) return newPreset();
  p.settings = normalize(settings); savePresets(); drawPresets(); toast(`« ${p.name} » mis à jour`);
};
$("#p-rename").onclick = async () => {
  const p = presets.find(x => x.id === activePreset); if (!p) return;
  const name = await ask("Renommer le préréglage", "", p.name); if (!name) return;
  p.name = name.slice(0, 30); savePresets(); drawPresets(); toast("Préréglage renommé");
};
$("#p-del").onclick = async () => {
  const p = presets.find(x => x.id === activePreset); if (!p) return;
  if (!await confirmBox("Supprimer le préréglage", `Supprimer définitivement « ${p.name} » ?`)) return;
  presets = presets.filter(x => x !== p); activePreset = null; savePresets(); drawPresets(); toast("Préréglage supprimé");
};

/* ---------- Tirage ---------- */
const NO_TEMPER = new Set(["Zorah Magdaros", "Behemoth", "Kulve Taroth", "Leshen", "Ancient Leshen", "Safi'jiiva", "Alatreon", "Fatalis", "Shara Ishvalda", "Raging Brachydios"]);
const ARCH = new Set(["Kirin", "Kushala Daora", "Teostra", "Vaal Hazak", "Lunastra", "Nergigante", "Xeno'jiiva", "Rathalos", "Velkhana", "Namielle"]);
const TIER = ["", "Alpha", "Alpha suprême"];

function build(seed, s, rr) {
  const R = k => rng(seed + "|" + k + "|" + (rr[k] || 0));
  const o = s.opts;
  // Monstre
  let pool = MONSTERS.filter(m => (o.ib || !m.ib) && (o.end || !m.end));
  if (!pool.length) pool = MONSTERS;
  const mr = R("mon"); const mon = pick(mr, pool);
  const tr = mr();
  let tier = 0;
  if (!NO_TEMPER.has(mon.id)) { if (o.arch && ARCH.has(mon.id) && tr < .15) tier = 2; else if (o.temp && tr < .45) tier = 1 }
  // Zone
  let zone = null;
  if (o.zone) { let z = mon.zones.filter(x => o.arena || !ARENAS.includes(x)); if (!z.length) z = mon.zones; zone = pick(R("zone"), z) }
  // Arme et élément
  const weapon = pick(R("weap"), WEAPONS);
  const elem = o.elem ? pick(R("elem"), ELEMENTS) : null;
  // Armure : un rang par tirage, puis une série (ou cinq en mixte)
  const ar = R("arm");
  let ranks = s.rank === "all" ? (o.ib ? ["L", "H", "M"] : ["L", "H"]) : [s.rank];
  const rank = pick(ar, ranks);
  const sets = MONSTERS.filter(m => m.set && m.ranks.includes(rank) && (rank !== "M" || o.end || !m.end));
  const pieceOf = () => { const m = pick(ar, sets); return { mon: m, name: m.set + pick(ar, RANKS[rank].sfx) } };
  const base = pieceOf();
  const armor = SLOTS.map(([k, fr]) => ({ k, fr, ...(o.mix ? pieceOf() : base) }));
  // Talisman
  const cr = R("charm");
  const charm = o.charm ? { skill: pick(cr, CHARM_SKILLS), lv: 1 + Math.floor(cr() * 3) } : null;
  // Malus cohérents avec la chasse
  const ctx = { mon, charm, weapon };
  const eligible = MALUS.filter(m => s.malus[m.id] && (!m.ok || m.ok(ctx)));
  const malus = shuffle(R("mal"), eligible).slice(0, Math.min(s.nmalus, eligible.length));
  // Difficulté estimée
  let score = mon.end ? 3 : !mon.trap ? 2.2 : mon.ib ? 1.6 : 1;
  score += tier * .9 + malus.length * .45 + (rank === "L" && (mon.ib || mon.end) ? 1 : 0);
  const stars = Math.max(1, Math.min(5, Math.round(score)));
  return { seed, mon, tier, zone, weapon, elem, rank, armor, charm, malus, stars, wanted: s.nmalus, eligible: eligible.length };
}
const DIFF = ["", "Accessible", "Corsé", "Éprouvant", "Redoutable", "Légendaire"];

/* ---------- Rendu de la fiche ---------- */
let current = null, rerolls = {};
const lastSeed = () => store.get("lastSeed", "");

function sheetHTML(d) {
  const zbg = d.zone ? `images/zones/${slug(ZONES[d.zone][1])}.webp` : "";
  const ecol = d.elem ? d.elem.color : "#c9b28a";
  const rr = k => `<button class="btn sm rr" data-rr="${k}" title="Retirer cet élément au sort">↻ Relancer</button>`;
  let i = 0; const delay = () => `style="animation-delay:${(++i) * 70}ms"`;
  return `<article class="sheet">
  <div class="sheet-head">
    <div class="sheet-bg" style="background-image:url('${zbg || d.mon.img}')"></div>
    <div class="sheet-info">
      <div class="eyebrow">Quête de chasse</div>
      <div class="mname">${esc(d.mon.fr)}</div>
      <div class="badges">
        ${d.tier ? `<span class="badge t${d.tier}">${TIER[d.tier]}</span>` : ""}
        ${d.zone ? `<span class="badge z">${svgIcon("water")} ${esc(ZONES[d.zone][0])}</span>` : ""}
        <span class="badge d">${"★".repeat(d.stars)} ${DIFF[d.stars]}</span>
      </div>
    </div>
    <div class="sheet-mon"><img src="${d.mon.img}" alt="${esc(d.mon.fr)}" onerror="this.style.opacity=.15"></div>
    ${rr("mon")}
  </div>
  <div class="sheet-body">
    <div class="hc w6" ${delay()}><h3>Arme</h3>${rr("weap")}
      <div class="wpn">${tintImg(d.weapon.img)}<div><div class="big">${esc(d.weapon.fr)}</div><div class="sm">N'importe quelle arme de ce type${d.elem && d.elem.id !== "raw" ? `, à condition qu'elle inflige ${d.elem.kind === "Affliction" ? "l'affliction" : "l'élément"} imposé` : d.elem ? ", sans élément ni affliction" : ""}.</div></div></div></div>
    ${d.elem ? `<div class="hc w6" style="--accent:${ecol};animation-delay:${(++i) * 70}ms"><h3>${d.elem.kind === "Brut" ? "Élément" : d.elem.kind}</h3>${rr("elem")}
      <div class="elem" style="--ec:${ecol}"><span class="orb">${svgIcon(d.elem.id, ecol)}</span><div><div class="big" style="color:${ecol}">${esc(d.elem.fr)}</div><div class="sm">${d.elem.id === "raw" ? "Arme sans élément ni affliction." : d.weapon.id.includes("Bowgun") ? "Munitions de ce type autorisées en priorité." : "Imposé à ton arme."}</div></div></div></div>` : ""}
    <div class="hc w12" ${delay()}><h3>Armure · ${RANKS[d.rank].fr}</h3>${rr("arm")}
      <div class="armor">${d.armor.map(a => `<div class="piece"><span class="pm" style="background-image:url('${a.mon.img}')"></span>${tintImg("images/armor/" + a.k + ".webp", "var(--silver)")}<b>${a.fr}</b><span>${esc(a.name)}</span></div>`).join("")}</div></div>
    ${d.charm ? `<div class="hc" style="--accent:var(--ice);animation-delay:${(++i) * 70}ms"><h3>Talisman</h3>${rr("charm")}
      <div class="charm">${tintImg("images/misc/charm.webp")}<div><div class="big">${esc(d.charm.skill)}</div><div class="sm">Talisman du talent, niveau ${d.charm.lv}</div></div></div></div>` : ""}
    ${d.zone ? `<div class="hc zonecard" style="--accent:var(--ice);animation-delay:${(++i) * 70}ms"><span class="zbg" style="background-image:url('${zbg}')"></span><div class="zin"><h3>Zone</h3><div class="big">${esc(ZONES[d.zone][0])}</div><div class="sm">Choisis une quête ou une expédition dans cette zone.</div></div>${rr("zone")}</div>` : ""}
    <div class="hc" ${delay()}><h3>Difficulté</h3>
      <div class="stars">${[1, 2, 3, 4, 5].map(n => `<i class="${n <= d.stars ? "on" : ""}"></i>`).join("")}</div>
      <div class="big">${DIFF[d.stars]}</div><div class="sm">${d.tier ? TIER[d.tier] + " · " : ""}${d.malus.length} malus · ${RANKS[d.rank].fr.toLowerCase()}</div></div>
    <div class="hc ${d.charm && d.zone ? "w12" : "w8"}" style="--accent:var(--blood);animation-delay:${(++i) * 70}ms"><h3>Malus (${d.malus.length})</h3>${rr("mal")}
      ${d.malus.length ? `<ul class="mlist">${d.malus.map(m => `<li><div><b>${esc(m.t)}</b><span>${esc(m.d)}</span></div></li>`).join("")}</ul>` : `<div class="sm">Aucun malus : chasse libre.</div>`}
      ${d.malus.length < d.wanted ? `<div class="sm" style="margin-top:8px">Seulement ${d.eligible} malus autorisé${d.eligible > 1 ? "s" : ""} et cohérent${d.eligible > 1 ? "s" : ""} avec ce monstre.</div>` : ""}</div>
  </div>
  <div class="sheet-foot"><span class="seedtag">Graine : ${esc(d.seed)}</span><button class="btn sm" id="cp">Copier le résumé</button><button class="btn sm gold" id="again">Nouvelle chasse</button></div>
</article>`;
}
function summary(d) {
  return [`Chasse MHW Iceborne (graine ${d.seed})`,
  `Monstre : ${d.mon.fr}${d.tier ? " (" + TIER[d.tier] + ")" : ""}`,
  d.zone ? `Zone : ${ZONES[d.zone][0]}` : "",
  `Arme : ${d.weapon.fr}${d.elem ? " · " + d.elem.fr : ""}`,
  `Armure (${RANKS[d.rank].fr}) : ${d.armor.map(a => a.fr + " " + a.name).join(", ")}`,
  d.charm ? `Talisman : ${d.charm.skill} niv. ${d.charm.lv}` : "",
  `Difficulté : ${"★".repeat(d.stars)} ${DIFF[d.stars]}`,
  `Malus : ${d.malus.map(m => m.t).join(" / ") || "aucun"}`].filter(Boolean).join("\n");
}
function render(animate) {
  const d = current = build(current.seed, settings, rerolls);
  const box = $("#result");
  box.innerHTML = sheetHTML(d);
  box.querySelectorAll("[data-rr]").forEach(b => b.onclick = () => { rerolls[b.dataset.rr] = (rerolls[b.dataset.rr] || 0) + 1; render(b.dataset.rr === "mon") });
  $("#cp").onclick = () => copy(summary(d), "Résumé copié");
  $("#again").onclick = launch;
  if (animate) roll(d);
}
/* Animation de tirage : défilement des monstres avant la révélation */
function roll(d) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const sheet = $(".sheet"), name = sheet.querySelector(".mname"), img = sheet.querySelector(".sheet-mon img");
  sheet.classList.add("rolling");
  const pool = shuffle(Math.random, MONSTERS).slice(0, 12);
  let n = 0;
  const step = () => {
    if (n < pool.length) { name.textContent = pool[n].fr; img.src = pool[n].img; n++; setTimeout(step, 45 + n * 9) }
    else { name.textContent = d.mon.fr; img.src = d.mon.img; sheet.classList.remove("rolling"); img.style.animation = "none"; img.offsetWidth; img.style.animation = "" }
  };
  step();
}
function launch() {
  const fixed = $("#seed").value.trim();
  const seed = fixed || randCode(6);
  store.set("lastSeed", seed);
  current = { seed }; rerolls = {};
  render(true);
  $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
}
$("#go").onclick = launch;
$("#seed-last").onclick = () => { const s = lastSeed(); if (s) { $("#seed").value = s; toast("Graine " + s + " reprise") } else toast("Aucun tirage précédent") };
$("#seed-clear").onclick = () => { $("#seed").value = "" };

// Préchargement discret des images de monstres (animation fluide)
window.addEventListener("load", () => setTimeout(() => MONSTERS.forEach(m => { const i = new Image(); i.src = m.img }), 800));
drawSettings();
