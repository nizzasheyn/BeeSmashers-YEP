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
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("show"), 2200);
}
const pname = (t, i) => (S.teams[t].players[i] || "").trim() || "Player " + (i + 1);
const getSlots = (gid, t) => {
  const g = GAMES.find(x => x.id === gid);
  const arr = (S.lineups[gid] && S.lineups[gid][t]) || [];
  return Array.from({ length: g.slots }, (_, k) => (arr[k] === undefined ? "" : arr[k]));
};

/* ---------- derived data ---------- */
// Finale rotation: roster is a ring of 10. Shift k puts players 2k..2k+5 (wrapping) on court, so each plays 3 of 5 shifts.
function finaleRotation(t) {
  return Array.from({ length: 5 }, (_, k) => Array.from({ length: 6 }, (_, j) => pname(t, (2 * k + j) % ROSTER_SIZE)));
}
function gamesCount(t) {
  const c = Array(ROSTER_SIZE).fill(0);
  GAMES.forEach(g => getSlots(g.id, t).forEach(v => { if (v !== "") c[v]++; }));
  return c;
}
function clashes(t) {
  const out = [];
  for (let p = 0; p < ROSTER_SIZE; p++) {
    for (let r = 1; r <= 4; r++) {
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
  const counts = gamesCount(t), cl = clashes(t);
  const needed = GAMES.filter(g => !g.everyone).reduce((a, g) => a + g.slots, 0);
  h += `<div class="card"><div class="row sp"><b>Roster (${ROSTER_SIZE})</b><span class="muted">${needed} slots to fill + the Finale</span></div>
    <div class="muted" style="margin-bottom:6px">Type names. Empty names show as "Player N".</div>`;
  for (let i = 0; i < ROSTER_SIZE; i++) {
    const c = counts[i];
    const badge = c < FAIR_MIN ? `<span class="pill bad">${c} games</span>` : c > FAIR_MAX ? `<span class="pill bad">${c} games</span>` : `<span class="pill ok">${c} games</span>`;
    h += `<div class="row" style="margin-bottom:6px"><span class="muted" style="width:20px">${i + 1}</span><input type="text" data-roster="${i}" value="${esc(S.teams[t].players[i])}" placeholder="Player ${i + 1}" maxlength="30"><span style="min-width:72px;text-align:right">${badge}</span></div>`;
  }
  h += `<div class="muted">Target: ${FAIR_MIN} games each, plus the Finale (everyone plays).</div></div>`;
  if (cl.length) h += `<div class="warnbox"><b>Check these:</b><br>${cl.map(esc).join("<br>")}</div>`;
  for (let r = 1; r <= 4; r++) {
    h += `<h3>Round ${r}</h3>`;
    GAMES.filter(g => g.round === r).forEach(g => {
      const sl = getSlots(g.id, t);
      h += `<div class="card"><div class="row sp"><b>G${g.n}. ${esc(g.name)}</b><span class="pill">Court ${g.court}</span></div><div class="muted" style="margin-bottom:6px">${g.slots} players needed</div><div class="slots">`;
      sl.forEach((v, k) => {
        h += `<select data-game="${g.id}" data-slot="${k}"><option value="">Slot ${k + 1}: pick</option>` +
          Array.from({ length: ROSTER_SIZE }, (_, p) => `<option value="${p}" ${v === p ? "selected" : ""}>${esc(pname(t, p))}</option>`).join("") + `</select>`;
      });
      h += `</div></div>`;
    });
  }
  h += `<h3>Finale: G9. Shuttle Stampede</h3><div class="card"><div class="muted" style="margin-bottom:6px">6 per team on court at a time. 5 shifts of 2 minutes; everyone plays exactly 3 shifts. Roster order matters.</div>` +
    finaleRotation(t).map((names, k) => `<div style="margin:4px 0"><b>Shift ${k + 1}:</b> ${names.map(esc).join(", ")}</div>`).join("") + `</div>`;
  h += `<button class="btn sec" id="autofill">Auto-fill a fair lineup</button><button class="btn red" id="clearlineup">Clear this team's lineup</button>`;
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
    S.lineups[g] = S.lineups[g] || {}; const arr = (S.lineups[g][t] = getSlots(g, t));
    arr[+el.dataset.slot] = el.value === "" ? "" : +el.value; save(); return render();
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
  Object.entries(buildFair()).forEach(([gid, arr]) => {
    S.lineups[gid] = S.lineups[gid] || {};
    S.lineups[gid][t] = arr;
  });
  save(); render(); toast("Lineup filled. Adjust as needed.");
}
// Fixed fair rotation for 10 players: everyone plays exactly 3 games, never two games in the same round.
// Values are player indexes (0-9). Slot counts match the games in data.js.
const FAIR_PLAN = {
  g1: [1, 5, 3],            // R1
  g5: [0, 2, 4, 6],         // R1
  g2: [1, 8],               // R2
  g3: [0, 7, 9],            // R2
  g4: [2, 3, 4, 5, 6, 8],   // R3
  g6: [7, 9],               // R3
  g7: [0, 1, 2],            // R4
  g8: [3, 4, 5, 6, 7, 8, 9] // R4
};
function buildFair() {
  const res = {};
  GAMES.forEach(g => { res[g.id] = (FAIR_PLAN[g.id] || []).slice(0, g.slots); });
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
