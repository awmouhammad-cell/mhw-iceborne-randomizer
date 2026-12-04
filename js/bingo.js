/* Bingo 4 × 4 « Vaincre un monstre » + salles multijoueur en direct.
   Multijoueur : WebRTC via PeerJS (pair-à-pair). Le serveur public gratuit de PeerJS
   (0.peerjs.com) sert uniquement à mettre les deux navigateurs en relation ; aucun compte,
   aucun serveur à installer. Le créateur de la salle fait autorité : il reçoit les coches de
   chacun, désigne le vainqueur et renvoie l'état complet à tous les joueurs. */
"use strict";

const N = 4, CELLS = N * N;
const LINES = (() => { const L = []; for (let i = 0; i < N; i++) { L.push([...Array(N)].map((_, j) => i * N + j)); L.push([...Array(N)].map((_, j) => j * N + i)) } L.push([...Array(N)].map((_, i) => i * N + i)); L.push([...Array(N)].map((_, i) => i * N + N - 1 - i)); return L })();
const linesOf = m => LINES.filter(l => l.every(i => m >> i & 1));
const COLORS = ["#d4a94f", "#7fd4ff", "#ff7a5c", "#8be07a"];
const PREFIX = "mhwi-rdz2-";
const MAX_PLAYERS = 4;

/* Article français : « Vaincre le Barroth », « Vaincre la Rathian », « Vaincre Fatalis » */
const NO_ART = new Set(["Fatalis", "Alatreon", "Safi'jiiva", "Shara Ishvalda", "Xeno'jiiva", "Kulve Taroth", "Zorah Magdaros"]);
const FEM = new Set(["Rathian", "Pink Rathian", "Gold Rathian", "Black Diablos", "Legiana", "Shrieking Legiana", "Lunastra", "Namielle"]);
function defeat(m) {
  if (NO_ART.has(m.id)) return m.fr;
  if (/^[AEIOUÉÈ]/i.test(m.fr)) return "l'" + m.fr;
  return (FEM.has(m.id) ? "la " : "le ") + m.fr;
}

/* ---------- État ---------- */
const me = { pid: store.get("pid") || ("u" + randCode(8)), name: store.get("pseudo", "") };
store.set("pid", me.pid);
$("#pseudo").value = me.name;
$("#pseudo").addEventListener("input", () => { me.name = $("#pseudo").value.trim().slice(0, 16); store.set("pseudo", me.name) });
const myName = () => me.name || "Chasseur";

let game = store.get("bingoSolo", null) || { seed: randCode(6), ib: true, end: true, round: 1, marks: {}, winner: null, players: [] };
let net = null;  // { role: "host"|"guest", code, peer, conns|conn, ... }

function gridOf(g) {
  const r = rng("bingo|" + g.seed + "|" + (g.ib ? 1 : 0) + (g.end ? 1 : 0));
  let pool = MONSTERS.filter(m => (g.ib || !m.ib) && (g.end || !m.end));
  return shuffle(r, pool).slice(0, CELLS);  // 16 monstres distincts, aucune case libre
}

/* ---------- Affichage ---------- */
function players() {
  if (!net) return [{ pid: me.pid, name: myName(), online: true, color: COLORS[0] }];
  return game.players;
}
function draw() {
  const cells = gridOf(game);
  const mine = game.marks[me.pid] || 0;
  const others = players().filter(p => p.pid !== me.pid);
  const win = game.winner;
  const winLines = win ? linesOf(game.marks[win.pid] || 0).flat() : [];
  $("#bingo").classList.toggle("locked", !!win);
  $("#bingo").innerHTML = cells.map((m, i) => {
    const pips = others.filter(p => (game.marks[p.pid] || 0) >> i & 1).map(p => `<i style="--pc:${p.color}" title="${esc(p.name)} l'a vaincu"></i>`).join("");
    const on = mine >> i & 1;
    return `<div class="cell ${on ? "me" : ""} ${win && win.pid === me.pid && winLines.includes(i) ? "win" : ""}" data-i="${i}" role="button" tabindex="0" aria-pressed="${!!on}" style="animation-delay:${i * 25}ms" aria-label="Vaincre ${esc(defeat(m))}">
      <span class="pips">${pips}</span><img src="${m.img}" alt="" loading="lazy"><span class="lbl"><small>Vaincre</small>${esc(m.fr)}</span></div>`;
  }).join("");
  // Bandeau de victoire
  $("#banner").innerHTML = win ? (win.pid === me.pid
    ? `<div class="banner win">Bingo ! Tu remportes la partie<small>${net ? "Clique sur « Recommencer une partie » pour une revanche." : "Clique sur « Nouvelle grille » pour rejouer."}</small></div>`
    : `<div class="banner lose">${esc(win.name)} remporte la partie<small>Clique sur « Recommencer une partie » pour une revanche.</small></div>`) : "";
  $("#b-ib").setAttribute("aria-pressed", game.ib);
  $("#b-end").setAttribute("aria-pressed", game.end);
  const guest = net && net.role === "guest";
  ["#b-ib", "#b-end", "#newgrid"].forEach(s => $(s).disabled = guest);
  $("#gridopts").title = guest ? "Seul le créateur de la salle choisit la grille" : "";
  drawPlayers();
}
function drawPlayers() {
  if (!net) return;
  $("#players").innerHTML = game.players.map(p => {
    const m = game.marks[p.pid] || 0, n = [...Array(CELLS)].filter((_, i) => m >> i & 1).length, l = linesOf(m).length;
    return `<div class="player ${p.pid === me.pid ? "me" : ""}" style="--pc:${p.color}"><span class="sw"></span><span class="nm">${esc(p.name)}${p.pid === me.pid ? " (toi)" : ""}${p.host ? " ★" : ""}</span>
      <span class="pr">${n}/16${l ? " · bingo" : ""}</span><span class="dot ${p.online ? "on" : "err"}" title="${p.online ? "Connecté" : "Déconnecté"}"></span></div>`;
  }).join("") + (game.players.length < 2 ? `<div class="hint">En attente d'un adversaire…</div>` : "");
}
function setStatus(kind, text) { $("#dot").className = "dot " + kind; $("#status").textContent = text }
function showRoom(inRoom) { $("#room-out").hidden = inRoom; $("#room-in").hidden = !inRoom; if (net) $("#roomcode").textContent = net.code }
function saveSolo() { if (!net) store.set("bingoSolo", game) }

/* ---------- Actions du joueur ---------- */
function toggle(i) {
  if (game.winner) return;
  const m = (game.marks[me.pid] || 0) ^ (1 << i);
  if (!net) { game.marks[me.pid] = m; checkWinner(); saveSolo(); draw(); return }
  if (net.role === "host") { game.marks[me.pid] = m; checkWinner(); broadcast(); draw() }
  else { game.marks[me.pid] = m; draw(); send({ t: "mark", marks: m, round: game.round }) }
}
$("#bingo").addEventListener("click", e => { const c = e.target.closest(".cell"); if (c) toggle(+c.dataset.i) });
$("#bingo").addEventListener("keydown", e => { const c = e.target.closest(".cell"); if (c && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); toggle(+c.dataset.i) } });
function checkWinner() {
  if (game.winner) return;
  const order = net ? game.players : [{ pid: me.pid, name: myName() }];
  for (const p of order) if (linesOf(game.marks[p.pid] || 0).length) { game.winner = { pid: p.pid, name: p.name }; return }
}
function newRound() { game.seed = randCode(6); game.round++; game.marks = {}; game.winner = null }
$("#newgrid").onclick = () => { if (net && net.role === "guest") return; newRound(); after() };
$("#b-ib").onclick = () => { if (net && net.role === "guest") return; game.ib = !game.ib; newRound(); after() };
$("#b-end").onclick = () => { if (net && net.role === "guest") return; game.end = !game.end; newRound(); after() };
function after() { if (net && net.role === "host") broadcast(); saveSolo(); draw() }
$("#restart").onclick = () => {
  if (!net) return;
  if (net.role === "host") { newRound(); broadcast(); draw(); toast("Nouvelle partie lancée") }
  else { send({ t: "restart" }); toast("Demande envoyée") }
};
$("#copycode").onclick = () => copy(net ? net.code : "", "Code copié");

/* ---------- Réseau (PeerJS) ---------- */
const peerOK = () => typeof Peer !== "undefined";
const peerOpts = { debug: 0 };
// Tests locaux uniquement : ?signal=hôte:port utilise un serveur PeerJS local (sans effet en production)
{ const s = new URLSearchParams(location.search).get("signal"); if (s && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) { const [h, p] = s.split(":"); Object.assign(peerOpts, { host: h, port: +p, path: "/", secure: false }) } }
function send(msg) { if (net && net.conn && net.conn.open) net.conn.send(msg) }
function broadcast() {
  if (!net || net.role !== "host") return;
  const state = { t: "state", game };
  for (const c of net.conns.values()) if (c.open) c.send(state);
  store.set("hostGame", { code: net.code, game });
}

/* --- Créateur de la salle --- */
function host(attempt = 0) {
  if (!peerOK()) return toast("Module réseau indisponible : vérifie ta connexion");
  leave(true);
  const prev = store.get("hostGame", null);
  const code = attempt === 0 && prev && prev.code ? prev.code : randCode(5);
  const peer = new Peer(PREFIX + code, peerOpts);
  net = { role: "host", code, peer, conns: new Map(), seen: new Map() };
  game = { seed: randCode(6), ib: game.ib, end: game.end, round: 1, marks: {}, winner: null, players: [{ pid: me.pid, name: myName(), online: true, color: COLORS[0], host: true }] };
  if (prev && prev.code === code && prev.game) { game = prev.game; game.players.forEach(p => p.online = p.pid === me.pid); const h = game.players.find(p => p.pid === me.pid); if (h) h.name = myName() }
  showRoom(true); setStatus("wait", "Création de la salle…"); draw();
  peer.on("open", () => { setStatus("on", game.players.length > 1 ? "Salle ouverte" : "Salle ouverte : envoie le code à ton adversaire"); store.set("room", { role: "host", code }) });
  peer.on("connection", c => hostConn(c));
  peer.on("disconnected", () => { if (net && net.peer === peer && !peer.destroyed) { setStatus("wait", "Reconnexion au serveur…"); setTimeout(() => { try { peer.reconnect() } catch { } }, 1500) } });
  peer.on("error", e => {
    if (e.type === "unavailable-id") { clearInterval(net && net.timer); peer.destroy(); net = null; store.set("hostGame", null); if (attempt < 5) return host(attempt + 1); showRoom(false); return toast("Impossible de créer la salle, réessaie") }
    if (e.type === "network" || e.type === "server-error" || e.type === "socket-error") setStatus("err", "Serveur de mise en relation injoignable, nouvelle tentative…");
    else setStatus("err", "Erreur réseau : " + e.type);
  });
  net.timer = setInterval(() => {
    const now = Date.now(); let dirty = false;
    for (const p of game.players) {
      if (p.pid === me.pid) continue;
      const on = now - (net.seen.get(p.pid) || 0) < 12000 && [...net.conns.entries()].some(([pid, c]) => pid === p.pid && c.open);
      if (p.online !== on) { p.online = on; dirty = true }
    }
    for (const c of net.conns.values()) if (c.open) c.send({ t: "ping" });
    if (dirty) { broadcast(); draw() }
  }, 4000);
}
function hostConn(c) {
  let pid = null; const self = net;
  c.on("data", d => {
    if (!d || typeof d !== "object" || net !== self) return;
    if (d.t === "hello") {
      pid = String(d.pid || "").slice(0, 20);
      const known = game.players.find(p => p.pid === pid);
      if (!known && game.players.length >= MAX_PLAYERS) { c.send({ t: "full" }); setTimeout(() => c.close(), 300); return }
      const old = net.conns.get(pid); if (old && old !== c) try { old.close() } catch { }
      net.conns.set(pid, c); net.seen.set(pid, Date.now());
      const name = String(d.name || "Chasseur").slice(0, 16);
      if (known) { known.online = true; known.name = name }
      else game.players.push({ pid, name, online: true, color: COLORS[game.players.length % COLORS.length] });
      broadcast(); draw(); toast(name + " a rejoint la salle"); setStatus("on", "Salle ouverte");
      return;
    }
    if (!pid) return;
    net.seen.set(pid, Date.now());
    if (d.t === "mark" && d.round === game.round && !game.winner) { game.marks[pid] = (d.marks >>> 0) & 0xFFFF; checkWinner(); broadcast(); draw() }
    else if (d.t === "restart") { newRound(); broadcast(); draw(); toast("Nouvelle partie lancée") }
    else if (d.t === "bye") { game.players = game.players.filter(p => p.pid !== pid); delete game.marks[pid]; net.conns.delete(pid); broadcast(); draw() }
  });
  c.on("close", () => { if (net !== self || !pid) return; if (net.conns.get(pid) === c) net.conns.delete(pid); const p = game.players.find(x => x.pid === pid); if (p && p.online) { p.online = false; broadcast(); draw() } });
}

/* --- Joueur qui rejoint --- */
function join(code, retry = 0) {
  if (!peerOK()) return toast("Module réseau indisponible : vérifie ta connexion");
  code = (code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (code.length !== 5) return toast("Le code de salle contient 5 caractères");
  if (!retry) leave(true);
  const peer = net && net.peer && !net.peer.destroyed && net.code === code ? net.peer : new Peer(peerOpts);
  const self = net = { role: "guest", code, peer, conn: null, retry, everOpen: retry > 0, lastSeen: Date.now() };
  game = { seed: game.seed, ib: game.ib, end: game.end, round: 0, marks: {}, winner: null, players: [] };
  showRoom(true); setStatus("wait", retry ? "Reconnexion…" : "Connexion à la salle…"); draw();
  const go = () => {
    const conn = peer.connect(PREFIX + code, { reliable: true });
    if (net !== self) return;
    net.conn = conn;
    conn.on("open", () => { if (net !== self) return; net.retry = 0; net.everOpen = true; net.lastSeen = Date.now(); conn.send({ t: "hello", pid: me.pid, name: myName() }); setStatus("on", "Connecté à la salle"); store.set("room", { role: "guest", code }) });
    conn.on("data", d => {
      if (!d || typeof d !== "object" || net !== self) return;
      net.lastSeen = Date.now();
      if (d.t === "state") { const mine = game.round === d.game.round ? game.marks[me.pid] : undefined; game = d.game; if (mine !== undefined && !game.winner && game.marks[me.pid] !== mine) game.marks[me.pid] = mine; draw() }
      else if (d.t === "ping") conn.send({ t: "pong" });
      else if (d.t === "full") { toast("Salle complète"); leave() }
      else if (d.t === "closed") { toast("Le créateur a fermé la salle"); leave() }
    });
    conn.on("close", () => { if (net === self) lost() });
    conn.on("error", () => { if (net === self) lost() });
  };
  if (peer.open) go(); else peer.on("open", go);
  // Filet de sécurité : salle qui ne répond pas
  if (!retry) setTimeout(() => {
    if (net === self && !net.everOpen) {
      toast("Salle introuvable ou injoignable : vérifie le code"); leave(true); store.set("room", null);
      game = store.get("bingoSolo", null) || game; showRoom(false); draw();
    }
  }, 12000);
  peer.on("error", e => {
    if (net !== self) return;
    if (e.type === "peer-unavailable") { if (net.retry > 0 && net.retry < 6) return lost(); toast("Salle introuvable : vérifie le code"); leave(true); store.set("room", null); game = store.get("bingoSolo", null) || game; showRoom(false); draw() }
    else lost();
  });
  clearInterval(net.timer);
  net.timer = setInterval(() => { if (net && net.role === "guest" && net.conn && net.conn.open && Date.now() - net.lastSeen > 14000) lost() }, 4000);
}
function lost() {
  if (!net || net.role !== "guest" || net.lostPending) return;
  if (!net.everOpen) { toast("Salle introuvable ou injoignable : vérifie le code"); leave(true); store.set("room", null); game = store.get("bingoSolo", null) || game; showRoom(false); draw(); return }
  net.lostPending = true;
  const n = (net.retry || 0) + 1;
  if (n > 6) { setStatus("err", "Connexion perdue. Clique sur Quitter puis rejoins à nouveau."); return }
  setStatus("wait", `Connexion perdue, nouvelle tentative (${n}/6)…`);
  const code = net.code;
  setTimeout(() => { if (net && net.role === "guest" && net.code === code) { try { net.conn && net.conn.close() } catch { } clearInterval(net.timer); join(code, n) } }, 2500);
}

/* --- Quitter --- */
function leave(silent) {
  if (!net) return;
  const n = net; net = null;
  clearInterval(n.timer);
  try {
    if (n.role === "host") { for (const c of n.conns.values()) if (c.open) c.send({ t: "closed" }); store.set("hostGame", null) }
    else if (n.conn && n.conn.open) n.conn.send({ t: "bye" });
  } catch { }
  setTimeout(() => { try { n.peer.destroy() } catch { } }, 250);
  store.set("room", null);
  if (!silent) { game = store.get("bingoSolo", null) || { seed: randCode(6), ib: true, end: true, round: 1, marks: {}, winner: null, players: [] }; showRoom(false); draw(); toast("Tu as quitté la salle") }
}
$("#host").onclick = () => host();
$("#join").onclick = () => join($("#joincode").value);
$("#joincode").addEventListener("keydown", e => { if (e.key === "Enter") join($("#joincode").value) });
$("#leave").onclick = () => leave();

// Dernière salle rejointe : code pré-rempli (la progression est conservée en rejoignant)
{ const r = store.get("room", null); if (r && r.role === "guest") $("#joincode").value = r.code }
// Code de salle passé dans l'adresse (?salle=ABCDE) : pré-remplissage
{ const q = new URLSearchParams(location.search).get("salle"); if (q) { $("#joincode").value = q.toUpperCase(); $("#t-bingo").click() } }
draw();
