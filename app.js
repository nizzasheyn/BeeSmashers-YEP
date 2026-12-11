"use strict";
const KEY = "yep-state-v1";
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function fresh() {
  return {
    teams: [0, 1].map(i => ({ name: "Team " + "AB"[i], players: Array(ROSTER_SIZE).fill("") })),
    lineups: {},   // lineups[gameId][teamIdx] = array of player indexes (or "")
    results: {},   // results[gameId] = {a:number|"", b:number|""}
    teamView: 0
  };
}
let S = load();
let tab = "schedule";

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return Object.assign(fresh(), JSON.parse(raw));
  } catch (e) {}
  return fresh();
}
function save() { SZ = null; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("show"), 2200);
}
const pname = (t, i) => (S.teams[t].players[i] || "").trim() || "Player " + (i + 1);
const named = (t, i) => (S.teams[t].players[i] || "").trim() !== "";
const namedIdx = t => [...Array(ROSTER_SIZE).keys()].filter(i => named(t, i));

// Players per game, so both sides are equal. Uses the smaller of the two named rosters.
// If a round needs more players than are named, the games with the most room are trimmed first.
let SZ = null;
function sizes() {
  if (SZ) return SZ;
  const ns = [0, 1].map(t => namedIdx(t).length).filter(n => n > 0);
  const m = ns.length ? Math.min(...ns) : ROSTER_SIZE;
  const size = {};
  for (let r = 1; r <= 5; r++) {
    const gs = GAMES.filter(g => g.round === r);
    gs.forEach(g => { size[g.id] = Math.min(g.slots, m); });
    const total = () => gs.reduce((a, g) => a + size[g.id], 0);
    while (total() > m) {
      const c = gs.filter(g => size[g.id] > g.min).sort((a, b) => (size[b.id] - b.min) - (size[a.id] - a.min))[0];
      if (!c) break;
      size[c.id]--;
    }
  }
  return (SZ = size);
}
const getSlots = (gid, t) => {
  const arr = (S.lineups[gid] && S.lineups[gid][t]) || [];
  return Array.from({ length: sizes()[gid] }, (_, k) => {
    const v = arr[k];
    return v === undefined || v === "" || !named(t, v) ? "" : v;
  });
};

/* ---------- derived data ---------- */
// Players already used in another game of the same round, or in another slot of this game.
function blockedFor(gid, slot, t) {
  const g = GAMES.find(x => x.id === gid), out = new Set();
  GAMES.filter(x => x.round === g.round).forEach(x => {
    getSlots(x.id, t).forEach((v, k) => { if (v !== "" && !(x.id === gid && k === slot)) out.add(v); });
  });
  return out;
}
function gamesCount(t) {
  const c = Array(ROSTER_SIZE).fill(0);
  GAMES.forEach(g => getSlots(g.id, t).forEach(v => { if (v !== "") c[v]++; }));
  return c;
}
function clashes(t) {
  const out = [];
  for (const p of namedIdx(t)) {
    for (let r = 1; r <= 5; r++) {
      const gs = GAMES.filter(g => g.round === r && getSlots(g.id, t).includes(p));
      if (gs.length > 1) out.push(`${pname(t, p)} is in two Round ${r} games (G${gs.map(g => g.n).join(" and G")})`);
    }
    GAMES.forEach(g => {
      if (getSlots(g.id, t).filter(v => v === p).length > 1) out.push(`${pname(t, p)} is listed twice in G${g.n}`);
    });
  }
  return out;
}
function standings() {
  const pts = [0, 0], played = [0, 0], wins = [0, 0];
  GAMES.forEach(g => {
    const r = S.results[g.id];
    if (!r || r.a === "" || r.b === "" || r.a == null || r.b == null) return;
    const a = +r.a, b = +r.b;
    if (a === b) return;
    played[0]++; played[1]++;
    const w = a > b ? 0 : 1;
    pts[w] += 3; pts[1 - w] += 1; wins[w]++;
  });
  return { pts, played, wins };
}

/* ---------- clock ---------- */
function now() { return new Date(); }
function isEventDay() {
  const d = now(), [y, m, day] = EVENT.date.split("-").map(Number);
  return d.getFullYear() === y && d.getMonth() + 1 === m && d.getDate() === day;
}
function fmt(min) {
  let h = Math.floor(min / 60), m = min % 60; const ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12; return `${h}:${String(m).padStart(2, "0")} ${ap}`;
}

/* ---------- views ---------- */
function vSchedule() {
  let t = START_MIN, cur = -1;
  const rows = SCHEDULE.map(b => { const o = { ...b, s: t, e: t + b.min }; t += b.min; return o; });
  if (isEventDay()) {
    const d = now(), m = d.getHours() * 60 + d.getMinutes();
    cur = rows.findIndex(r => m >= r.s && m < r.e);
  }
  let h = `<h2>Court Schedule</h2><div class="muted" style="margin-bottom:8px">2 courts · each round: Court A and Court B play at the same time</div>`;
  rows.forEach((r, i) => {
    const cls = i === cur ? "now" : i === cur + 1 && cur >= 0 ? "next" : "";
    let body = "";
    if (r.round) {
      body = GAMES.filter(g => g.round === r.round).map(g =>
        `<div class="row" style="margin-top:6px"><span class="pill">Court ${g.court}</span><span class="grow"><b>G${g.n}</b> ${esc(g.name)}<div class="muted">${g.format} · ${g.slots} per team</div></span></div>`).join("");
    } else if (r.note) body = `<div class="muted">${esc(r.note)}</div>`;
    h += `<div class="card ${cls}"><div class="row"><div class="t">${fmt(r.s)}<br><span class="muted">to ${fmt(r.e)}</span></div><div class="grow"><b>${esc(r.name)}</b> ${i === cur ? '<span class="pill ok">NOW</span>' : i === cur + 1 && cur >= 0 ? '<span class="pill warn">NEXT</span>' : ""}${body}</div></div></div>`;
  });
  h += `<div class="muted">Ends ${fmt(t)}. ${isEventDay() ? "" : "The NOW/NEXT highlight appears on event day."}</div>`;
  return h;
}

function vGames() {
  let h = `<h2>Game Rules</h2>`;
  h += `<details><summary>General rules (all games)</summary><div class="body"><ol>${GENERAL_RULES.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div></details>`;
  GAMES.forEach(g => {
    h += `<details><summary>G${g.n}. ${esc(g.name)}<div class="muted" style="font-weight:400">${g.round === 5 ? "Finale" : "Round " + g.round} · Court ${g.court} · ${esc(g.format)}</div></summary><div class="body">
      <div class="warnbox"><b>Twist:</b> ${esc(g.twist)}</div>
      <ol>${g.rules.map(x => `<li>${esc(x)}</li>`).join("")}</ol>
      <div class="muted">First to 11 · sudden death at 10-10 · 15-minute cap</div></div></details>`;
  });
  EXTRAS.forEach(e => {
    h += `<details><summary>${esc(e.title)}</summary><div class="body"><ul>${e.items.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div></details>`;
  });
  return h;
}

function vPlayers() {
  const t = S.teamView;
  let h = `<h2>Assign Players</h2>
  <div class="seg">${S.teams.map((tm, i) => `<button data-team="${i}" class="${i === t ? "on" : ""}">${esc(tm.name)}</button>`).join("")}</div>`;
  const counts = gamesCount(t), cl = clashes(t), idx = namedIdx(t), sz = sizes();
  const total = counts.reduce((a, b) => a + b, 0), n = idx.length;
  const lo = n ? Math.floor(total / n) : 0, hi = n ? Math.ceil(total / n) : 0;
  const needed = GAMES.reduce((a, g) => a + sz[g.id], 0);
  h += `<div class="card"><div class="row sp"><b>Roster (${n} named)</b><span class="muted">${needed} game slots</span></div>
    <div class="muted" style="margin-bottom:6px">Type names for players who are here. Leave no-shows blank and they are skipped everywhere.</div>`;
  for (let i = 0; i < ROSTER_SIZE; i++) {
    let badge = "";
    if (named(t, i)) { const c = counts[i]; badge = `<span class="pill ${c < lo || c > hi ? "bad" : "ok"}">${c} game${c === 1 ? "" : "s"}</span>`; }
    h += `<div class="row" style="margin-bottom:6px"><span class="muted" style="width:20px">${i + 1}</span><input type="text" data-roster="${i}" value="${esc(S.teams[t].players[i])}" placeholder="Player ${i + 1} (blank = not here)" maxlength="30"><span style="min-width:72px;text-align:right">${badge}</span></div>`;
  }
  h += n ? `<div class="muted">Fair target: ${lo === hi ? lo : lo + " to " + hi} games each.</div></div>` : `<div class="muted">Type at least one name to start.</div></div>`;
  const warn = [...cl];
  for (let r = 1; r <= 5; r++) {
    const need = GAMES.filter(g => g.round === r).reduce((a, g) => a + g.min, 0);
    if (n && n < need) warn.push(`${r === 5 ? "Finale" : "Round " + r} needs at least ${need} players to run every game, but only ${n} are named.`);
  }
  GAMES.forEach(g => {
    const f = [0, 1].map(x => getSlots(g.id, x).filter(v => v !== "").length);
    if (f[0] !== f[1] && f[0] + f[1] > 0) warn.push(`G${g.n} ${g.name}: ${S.teams[0].name} has ${f[0]}, ${S.teams[1].name} has ${f[1]} (sides are unequal).`);
  });
  if (GAMES.some(g => sz[g.id] < g.slots)) h += `<div class="warnbox">Fewer players are named than a full lineup needs, so some games are smaller than planned.</div>`;
  if (warn.length) h += `<div class="warnbox"><b>Check these:</b><br>${warn.map(esc).join("<br>")}</div>`;
  for (let r = 1; r <= 5; r++) {
    h += `<h3>${r === 5 ? "Finale" : "Round " + r}</h3>`;
    GAMES.filter(g => g.round === r).forEach(g => {
      const sl = getSlots(g.id, t);
      h += `<div class="card"><div class="row sp"><b>G${g.n}. ${esc(g.name)}</b><span class="pill">Court ${g.court}</span></div><div class="muted" style="margin-bottom:6px">${sz[g.id]} players needed · players already in this round are hidden</div><div class="slots">`;
      sl.forEach((v, k) => {
        const bl = blockedFor(g.id, k, t);
        h += `<select data-game="${g.id}" data-slot="${k}"><option value="">Slot ${k + 1}: pick</option>` +
          idx.filter(p => v === p || !bl.has(p)).map(p => `<option value="${p}" ${v === p ? "selected" : ""}>${esc(pname(t, p))}</option>`).join("") + `</select>`;
      });
      h += `</div></div>`;
    });
  }
  h += `<button class="btn sec" id="autofill">Auto-fill a fair lineup (named players only)</button><button class="btn red" id="clearlineup">Clear this team's lineup</button>`;
  return h;
}

function vStandings() {
  const st = standings();
  const [a, b] = S.teams;
  const done = st.played[0];
  let lead = "";
  if (done === 0) lead = "No games played yet";
  else if (st.pts[0] === st.pts[1]) lead = done === GAMES.length ? "Tied! Sudden-death tie-break needed" : "All tied";
  else lead = `${esc(S.teams[st.pts[0] > st.pts[1] ? 0 : 1].name)} leads`;
  let h = `<h2>Standings</h2>
  <div class="card"><div class="versus">
    <div><div class="muted">${esc(a.name)}</div><div class="big">${st.pts[0]}</div><div class="muted">${st.wins[0]} wins</div></div>
    <div><div class="muted">${esc(b.name)}</div><div class="big">${st.pts[1]}</div><div class="muted">${st.wins[1]} wins</div></div>
  </div><div class="lead">${lead} · ${done}/${GAMES.length} games played</div></div>
  <div class="muted" style="margin-bottom:6px">Enter each game's final score. Win = 3 points, loss = 1.</div>`;
  GAMES.forEach(g => {
    const r = S.results[g.id] || { a: "", b: "" };
    let res = "";
    if (r.a !== "" && r.b !== "" && r.a != null && r.b != null) {
      if (+r.a === +r.b) res = `<span class="pill warn">Tied: play one sudden-death point</span>`;
      else res = `<span class="pill ok">${esc(S.teams[+r.a > +r.b ? 0 : 1].name)} wins (+3 / +1)</span>`;
    }
    h += `<div class="card"><div class="row sp"><b>G${g.n}. ${esc(g.name)}</b><span class="muted">R${g.round}·${g.court}</span></div>
      <div class="score" style="margin-top:6px"><div><label>${esc(a.name)}</label><input type="number" inputmode="numeric" min="0" max="99" data-res="${g.id}" data-side="a" value="${r.a ?? ""}"></div>
      <div><label>${esc(b.name)}</label><input type="number" inputmode="numeric" min="0" max="99" data-res="${g.id}" data-side="b" value="${r.b ?? ""}"></div></div>
      <div style="margin-top:6px">${res}</div></div>`;
  });
  return h;
}

function vMore() {
  let h = `<h2>More</h2>
  <div class="card"><b>Team names</b>${S.teams.map((t, i) => `<input type="text" data-tname="${i}" value="${esc(t.name)}" maxlength="20" style="margin-top:6px">`).join("")}</div>
  <div class="card"><b>Share with the other team leader</b>
    <div class="muted">Phones don't sync automatically. After you enter scores or lineups, send your link to the other leader. Opening it replaces the data on their phone.</div>
    <button class="btn" id="sharelink">Copy share link</button>
    <button class="btn sec" id="export">Download backup file</button>
    <button class="btn sec" id="import">Restore from backup file</button>
    <input type="file" id="file" accept="application/json" hidden></div>
  <div class="card"><b>Reset everything</b><div class="muted">Deletes players, lineups and scores on this phone.</div><button class="btn red" id="reset">Reset all data</button></div>
  <div class="muted" style="text-align:center">Data is stored only on this phone.</div>`;
  return h;
}

/* ---------- render + events ---------- */
function render() {
  $("#view").innerHTML = ({ schedule: vSchedule, games: vGames, players: vPlayers, standings: vStandings, more: vMore })[tab]();
  document.querySelectorAll("#nav button").forEach(b => b.classList.toggle("on", b.dataset.tab === tab));
}
function go(t) { tab = t; render(); window.scrollTo(0, 0); }

document.addEventListener("click", e => {
  const nb = e.target.closest("#nav button"); if (nb) return go(nb.dataset.tab);
  const tb = e.target.closest("[data-team]"); if (tb) { S.teamView = +tb.dataset.team; save(); return render(); }
  const id = e.target.id;
  if (id === "autofill") return autofill();
  if (id === "clearlineup") { if (confirm("Clear this team's lineup?")) { GAMES.forEach(g => { if (S.lineups[g.id]) S.lineups[g.id][S.teamView] = []; }); save(); render(); } return; }
  if (id === "sharelink") return shareLink();
  if (id === "export") return exportFile();
  if (id === "import") return $("#file").click();
  if (id === "reset") { if (confirm("Delete all data on this phone?")) { S = fresh(); save(); render(); toast("Reset"); } }
});
document.addEventListener("change", e => {
  const el = e.target;
  if (el.dataset.roster !== undefined) { S.teams[S.teamView].players[+el.dataset.roster] = el.value.trim(); save(); return render(); }
  if (el.dataset.game) {
    const g = el.dataset.game, t = S.teamView;
    const slot = +el.dataset.slot;
    if (el.value !== "" && blockedFor(g, slot, t).has(+el.value)) { toast(pname(t, +el.value) + " is already playing this round"); return render(); }
    S.lineups[g] = S.lineups[g] || {}; const arr = (S.lineups[g][t] = getSlots(g, t));
    arr[slot] = el.value === "" ? "" : +el.value; save(); return render();
  }
  if (el.dataset.res) {
    const r = (S.results[el.dataset.res] = S.results[el.dataset.res] || { a: "", b: "" });
    r[el.dataset.side] = el.value === "" ? "" : Math.max(0, Math.min(99, +el.value)); save(); return render();
  }
  if (el.dataset.tname !== undefined) { S.teams[+el.dataset.tname].name = el.value.trim() || "Team " + "AB"[+el.dataset.tname]; save(); return toast("Saved"); }
  if (el.id === "file" && el.files[0]) {
    const fr = new FileReader();
    fr.onload = () => { try { S = Object.assign(fresh(), JSON.parse(fr.result)); save(); render(); toast("Restored"); } catch (x) { toast("Invalid file"); } };
    fr.readAsText(el.files[0]);
  }
});

function autofill() {
  const t = S.teamView;
  if (!namedIdx(t).length) return toast("Type some player names first");
  Object.entries(buildFair(t)).forEach(([gid, arr]) => {
    S.lineups[gid] = S.lineups[gid] || {};
    S.lineups[gid][t] = arr;
  });
  save(); render(); toast("Lineup filled. Adjust as needed.");
}
// Fair fill from the named players only. Each round, the least-played available players are picked first.
// Nobody plays two games in the same round, and the two courts in a round never share a player.
function buildFair(t) {
  const idx = namedIdx(t), sz = sizes(), cnt = {}, res = {};
  idx.forEach(p => { cnt[p] = 0; });
  for (let r = 1; r <= 5; r++) {
    const used = new Set();
    GAMES.filter(g => g.round === r).sort((a, b) => sz[b.id] - sz[a.id] || a.n - b.n).forEach(g => {
      const pick = [];
      for (let k = 0; k < sz[g.id]; k++) {
        const c = idx.filter(p => !used.has(p)).sort((a, b) => cnt[a] - cnt[b] || a - b)[0];
        if (c === undefined) break;
        pick.push(c); used.add(c); cnt[c]++;
      }
      res[g.id] = pick;
    });
  }
  return res;
}

function encode() { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
function decode(s) { return JSON.parse(decodeURIComponent(escape(atob(s)))); }
async function shareLink() {
  const url = location.origin + location.pathname + "#s=" + encode();
  try { await navigator.clipboard.writeText(url); toast("Link copied. Send it to the other leader."); }
  catch (e) { prompt("Copy this link:", url); }
}
function exportFile() {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: "application/json" }));
  a.download = "yep-backup.json"; a.click();
}
function checkHash() {
  const m = location.hash.match(/^#s=(.+)$/);
  if (!m) return;
  try {
    const incoming = decode(m[1]);
    if (confirm("Load the shared data? This replaces the data on this phone.")) { S = Object.assign(fresh(), incoming); save(); toast("Loaded shared data"); }
  } catch (e) { toast("Bad share link"); }
  history.replaceState(null, "", location.pathname);
}

checkHash();
render();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
