/* Palm Drive 4.0 · readable menus, phone controls, Garage, Time Trial with ghost, Oredor Pass.
   Loaded after index.html's inline engine, rivals.js, ned.js and race-upgrade.js. The engine's
   const/let globals (G, K, TRACKS, SKIES, CAREER, rivals, cars, segments) are reachable by name
   from classic scripts; function declarations (showResults, hideAll, render, update...) are
   replaced by assignment so the engine's own calls pick up the new versions.
   Balance note: nothing here changes car performance. Credits buy paint only, so the rival
   calibration in NOTES.txt stays true. */
(function(){
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ─── 1. OREDOR PASS: a fifth circuit above the treeline ──────────────────────
SKIES.snow = { stops: [[0, '#0c1430'], [.42, '#263766'], [.72, '#7684b4'], [1, '#e3cfe0']],
  sun: '#f6f2ff', sunGlow: '215,220,255', ridge1: ['#eef3fb', '#b9c6da'], ridge2: ['#94a3c2', '#65739a'],
  city: '#18213c', win: '255,214,150', ground: ['#c9d4e4', '#97a8bf'], fog: '#56628c', grassA: '#e4ebf4', grassB: '#cfd9e6' };
if (!TRACKS.some(t => t.id === 'oredor')) TRACKS.push({ id: 'oredor', name: 'OREDOR PASS', sky: 'snow', laps: 2, sprites: 'lamps',
  desc: 'switchbacks above the treeline, the feed cannot follow',
  build(){ addStraight(ROAD.LEN.SHORT); addHill(ROAD.LEN.MEDIUM, ROAD.HILL.HIGH);
    addCurve(ROAD.LEN.MEDIUM, ROAD.CURVE.HARD, ROAD.HILL.MEDIUM); addCurve(ROAD.LEN.MEDIUM, -ROAD.CURVE.HARD, ROAD.HILL.MEDIUM);
    addSCurves(); addStraight(ROAD.LEN.SHORT); addCurve(ROAD.LEN.LONG, ROAD.CURVE.MEDIUM, -ROAD.HILL.HIGH);
    addHill(ROAD.LEN.MEDIUM, -ROAD.HILL.MEDIUM); addCurve(ROAD.LEN.MEDIUM, -ROAD.CURVE.EASY, 0); addStraight(ROAD.LEN.MEDIUM); } });
const FLAKES = Array.from({ length: 140 }, () => [Math.random(), Math.random(), Math.random() * .8 + .4]);
const _render = render;
render = function(){
  _render();
  if (TRACKS[G.track] && TRACKS[G.track].id === 'oredor') {
    const t = performance.now() / 1000, sp = G.speed / MAX_SPEED;
    CTX.save(); CTX.fillStyle = 'rgba(255,255,255,.85)';
    for (const f of FLAKES) {
      const x = ((f[0] * W + Math.sin(t + f[2] * 9) * 30 - G.steer * 40 * f[2]) % W + W) % W;
      const y = (f[1] * H + t * (60 + sp * 260) * f[2]) % H;
      CTX.fillRect(x, y, 2.2 * f[2], 2.2 * f[2] + sp * 6 * f[2]);
    }
    CTX.restore();
  }
};

// ─── 2. GARAGE AND CREDITS (paint only) ──────────────────────────────────────
const PAINTS = [
  { id: 'sunset', name: 'Sunset Pink', col: '#ef398c', cost: 0 },
  { id: 'coast', name: 'Coast Cyan', col: '#35c6f0', cost: 300 },
  { id: 'gold', name: 'Gold Leaf', col: '#e8b43a', cost: 500 },
  { id: 'violet', name: 'Night Violet', col: '#8a5cff', cost: 500 },
  { id: 'mint', name: 'Meridian Mint', col: '#3ddc97', cost: 700 },
  { id: 'ember', name: 'Collapse Ember', col: '#ff6a2a', cost: 900 },
  { id: 'bone', name: 'Bone White', col: '#e8e2d4', cost: 1200 },
  { id: 'fcn', name: 'FCN Red', col: '#d8312b', cost: 1500 },
  { id: 'ice', name: 'Oredor Ice', col: '#bfe6ff', cost: 2000 },
  { id: 'mirror', name: 'Fractured Mirror', col: '#c7cfdc', cost: 3000 }];
function garage(){ if (!CAREER.garage) CAREER.garage = { credits: 0, paint: 'sunset', owned: ['sunset'] }; return CAREER.garage; }
function applyPaint(){ const p = PAINTS.find(x => x.id === garage().paint) || PAINTS[0]; window.PD_PAINT = p.col; }
applyPaint();
const REWARD = [300, 220, 170, 130, 100, 80, 60];
function tierMult(){ const k = window.PalmRivals && window.PalmRivals.tier && window.PalmRivals.tier().key; return k === 'fracture' ? 1.35 : k === 'rookie' ? .75 : 1; }

// ─── 3. TIME TRIAL AND THE GHOST ─────────────────────────────────────────────
const GHOST_KEY = id => 'palmdrive_ghost_v1:' + id;
const GHOST_COL = '#9fe8ff';
let rec = null, ghost = null, ghostCar = null, ghostSeg = null;
function loadGhost(id){ try { const g = JSON.parse(localStorage.getItem(GHOST_KEY(id)) || 'null'); return g && Array.isArray(g.s) && g.s.length > 4 ? g : null; } catch (e) { return null; } }
function saveGhost(id, g){ try { localStorage.setItem(GHOST_KEY(id), JSON.stringify(g)); } catch (e) {} }
const _drawCar = drawCar;
drawCar = function(x, y, scale, col, fog, offset){
  if (col !== GHOST_COL) return _drawCar(x, y, scale, col, fog, offset);
  CTX.save(); CTX.globalAlpha = .42; CTX.globalCompositeOperation = 'lighter'; _drawCar(x, y, scale, col, fog, offset); CTX.restore();
};
function ghostAt(t){
  const s = ghost.s; if (t >= ghost.t) return null;
  let lo = 0, hi = s.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (s[m][0] <= t) lo = m; else hi = m; }
  const a = s[lo], b = s[hi], k = b[0] === a[0] ? 0 : Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])));
  let z = a[1] + (b[1] - a[1]) * k; if (b[1] < a[1]) z = a[1];
  return { z, x: a[2] + (b[2] - a[2]) * k };
}
function startTrial(i){
  startRace(i, 'trial');
  if (window.PDHost) PDHost.rivals = []; else rivals = [];
  for (const s of segments) { if (s.cars) s.cars.length = 0; if (s.rivals) s.rivals.length = 0; }
  if (Array.isArray(cars)) cars.length = 0;
  ghost = loadGhost(TRACKS[i].id); ghostCar = ghost ? { name: 'GHOST', col: GHOST_COL, z: 0, offset: 0, ghost: true } : null; ghostSeg = null;
  rec = { lap: 1, s: [], last: -1 };
  flash(ghost ? 'GHOST ' + fmtLap(ghost.t) : 'SET A LAP', '#9fe8ff');
}

// ─── 4. TOUCH: own controls in the margins, auto-gas on by default ───────────
const TOUCH = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0;
let autoGas = true; try { autoGas = (localStorage.getItem('palmdrive_autogas') ?? '1') === '1'; } catch (e) {}
let touchBrake = false;
// A finished lap becomes the ghost if it beats the stored one. Called after every update and
// again from showResults, because the final lap ends the race inside the engine's update.
function lapCheck(){
  if (G.mode !== 'trial' || !rec || G.lap === rec.lap) return;
    const lapT = G.lastLap, id = TRACKS[G.track].id, old = loadGhost(id);
    if (rec.s.length > 10 && lapT && (!old || lapT < old.t)) { saveGhost(id, { t: lapT, s: rec.s, at: Date.now() }); ghost = { t: lapT, s: rec.s }; ghostCar = ghostCar || { name: 'GHOST', col: GHOST_COL, z: 0, offset: 0, ghost: true }; G.trialNewGhost = true; flash('NEW GHOST  ' + fmtLap(lapT), '#9fe8ff'); }
    rec = { lap: G.lap, s: [], last: -1 };
}
const _update = update;
update = function(dt){
  if (TOUCH && autoGas && G.running && !G.paused) K.ArrowUp = !touchBrake;
  _update(dt);
  if (G.mode !== 'trial' || !rec) return;
  lapCheck();
  if (!G.running || G.countdown > 0) return;
  const t = G.raceT - G.lapStart;
  if (t - rec.last >= .1) { rec.s.push([+t.toFixed(2), Math.round(G.pos), +G.playerX.toFixed(3)]); rec.last = t; }
  // place the ghost
  if (ghostSeg && ghostSeg.rivals) { const i = ghostSeg.rivals.indexOf(ghostCar); if (i >= 0) ghostSeg.rivals.splice(i, 1); }
  ghostSeg = null;
  if (ghost && ghostCar) {
    const p = ghostAt(t);
    if (p) { ghostCar.z = p.z; ghostCar.offset = p.x; ghostSeg = findSegment(p.z); (ghostSeg.rivals = ghostSeg.rivals || []).push(ghostCar); }
  }
};

// ─── 5. SCREENS ──────────────────────────────────────────────────────────────
const css = document.createElement('style');
css.textContent = `
#wrap{font-family:'Avenir Next Condensed','DIN Condensed','Arial Narrow','Roboto Condensed',system-ui,sans-serif}
#wrap h1{font-family:inherit;letter-spacing:.12em;font-size:76px;font-weight:800}
#wrap .sub{font-family:inherit;font-size:17px;letter-spacing:.42em;margin-bottom:22px;color:#9ff0ff}
#wrap .keys{font-family:inherit;font-size:15px;letter-spacing:.06em;line-height:2.2;color:#d6c8f0}
#wrap .keys b{font-family:ui-monospace,Menlo,monospace;font-size:13px}
#wrap .btn{font-family:inherit;font-size:20px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;padding:15px 34px;min-width:250px;border-radius:3px}
#wrap .btn.small{font-size:15px;min-width:0;padding:11px 20px}
#wrap .btn.gold{border-color:#ffd166;color:#fff1c9;text-shadow:0 0 10px rgba(255,200,90,.8)}
#wrap .foot{font-family:inherit;font-size:15px;letter-spacing:.12em;color:#a596cc}
#wrap .stat{font-family:inherit;font-size:18px;letter-spacing:.06em}
#tier-blurb{font-size:14px!important;color:#b5a6dc!important}
#tier-btns button{font-size:14px!important;padding:10px 20px!important}
#hint{font-size:13px!important;letter-spacing:.12em!important;color:rgba(220,205,250,.65)!important}
.pd4-row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.pd4-card{width:560px;display:grid;grid-template-columns:1fr auto;gap:4px 18px;text-align:left;align-items:center}
.pd4-card small{grid-column:1;font-size:14px;letter-spacing:.06em;text-transform:none;color:#b5a6dc;font-weight:500}
.pd4-card em{grid-row:1/3;grid-column:2;font-style:normal;font-size:15px;color:#9ff0ff;text-align:right}
.pd4-table{border-collapse:collapse;margin:0 auto 12px;font-size:19px}
.pd4-table td{padding:5px 14px}
.pd4-table tr.you{background:rgba(255,61,149,.16);color:#ffe3f2;font-weight:700}
.pd4-credit{display:inline-block;margin:6px 0 14px;padding:8px 18px;border:1px solid #ffd166;color:#ffe8a8;font-size:18px;letter-spacing:.1em}
.pd4-paints{display:grid;grid-template-columns:repeat(5,150px);gap:12px;margin:8px 0 18px}
.pd4-paint{padding:12px 8px;border:1px solid rgba(255,255,255,.18);background:rgba(20,6,30,.7);color:#e8dcff;cursor:pointer;font:inherit;font-size:14px;border-radius:3px}
.pd4-paint i{display:block;height:44px;margin-bottom:8px;border-radius:6px;box-shadow:inset 0 -10px 18px rgba(0,0,0,.35)}
.pd4-paint.on{border-color:#ffd166;box-shadow:0 0 18px rgba(255,209,102,.45)}
.pd4-paint.locked{opacity:.55}
.pd4-paint b{display:block;color:#ffd166;font-weight:600;margin-top:2px}
#pd4-touch{position:fixed;inset:0;pointer-events:none;z-index:50;display:none}
#pd4-touch.on{display:block}
#pd4-touch button{position:absolute;pointer-events:auto;width:84px;height:84px;border-radius:50%;border:2px solid rgba(255,120,200,.6);background:rgba(30,6,40,.55);color:#ffe3f2;font:800 15px system-ui,sans-serif;letter-spacing:.04em;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);touch-action:none;user-select:none;-webkit-user-select:none}
#pd4-touch button.held{background:rgba(255,61,149,.55);border-color:#fff}
#pd4-touch .tl{left:calc(env(safe-area-inset-left) + 14px);bottom:calc(env(safe-area-inset-bottom) + 16px)}
#pd4-touch .tr{left:calc(env(safe-area-inset-left) + 110px);bottom:calc(env(safe-area-inset-bottom) + 16px)}
#pd4-touch .nitro{right:calc(env(safe-area-inset-right) + 14px);bottom:calc(env(safe-area-inset-bottom) + 108px);border-color:#9ff0ff}
#pd4-touch .drift{right:calc(env(safe-area-inset-right) + 110px);bottom:calc(env(safe-area-inset-bottom) + 16px)}
#pd4-touch .brake{right:calc(env(safe-area-inset-right) + 14px);bottom:calc(env(safe-area-inset-bottom) + 16px)}
#pd4-touch .gas{right:calc(env(safe-area-inset-right) + 110px);bottom:calc(env(safe-area-inset-bottom) + 108px);border-color:#3ddc97}
#pd4-touch .auto{left:calc(env(safe-area-inset-left) + 12px);top:calc(env(safe-area-inset-top) + 70px);width:48px;height:48px;border-radius:12px;font-size:9px;line-height:1.15}
#pd4-touch .pause{left:calc(env(safe-area-inset-left) + 12px);top:calc(env(safe-area-inset-top) + 12px);width:48px;height:48px;border-radius:12px;font-size:16px}
#pd4-rotate{position:fixed;inset:0;z-index:60;display:none;place-items:center;text-align:center;padding:30px;background:#05030c;color:#ffd9f2;font:600 20px system-ui,sans-serif;letter-spacing:.06em}
@media (orientation:portrait) and (pointer:coarse){#pd4-rotate{display:grid}}
`;
document.head.appendChild(css);
$('hint').textContent = TOUCH ? '' : 'arrows or WASD to drive · space to drift · shift for nitro · P to pause';
const label = (id, t) => { const b = $(id); if (b) b.textContent = t; };
label('btn-champ', 'Championship'); label('btn-single', 'Single race'); label('btn-back', 'Back');
label('btn-again', 'Retry'); label('btn-menu', 'Menu'); label('btn-st-next', 'Next round'); label('btn-st-menu', 'Menu');
const sub = document.querySelector('#s-title .sub'); if (sub) sub.textContent = 'DUSK HIGHWAY';
// New title buttons beside the existing two.
const row = $('btn-single').parentElement;
const mk = (id, text, cls) => { const b = document.createElement('button'); b.className = 'btn ' + (cls || ''); b.id = id; b.textContent = text; row.appendChild(b); return b; };
mk('btn-trial', 'Time trial').onclick = () => showModeList('trial');
mk('btn-garage', 'Garage', 'gold').onclick = showGarage;
// Garage screen.
const gs = document.createElement('div'); gs.id = 's-garage'; gs.className = 'screen hidden';
gs.innerHTML = '<h1 style="font-size:58px">GARAGE</h1><div class="sub" id="g-sub"></div><div class="pd4-paints" id="g-paints"></div><div class="pd4-row"><button class="btn" id="g-back">Back</button></div>';
$('wrap').appendChild(gs);
$('g-back').onclick = showTitle;
const _hideAll = hideAll;
hideAll = function(){ _hideAll(); gs.classList.add('hidden'); };
function showGarage(){
  hideAll(); const g = garage();
  $('g-sub').textContent = 'CREDITS ' + g.credits.toLocaleString() + ' · PAINT ONLY · THE CAR STAYS FAIR';
  $('g-paints').innerHTML = PAINTS.map(p => { const own = g.owned.includes(p.id); return `<button class="pd4-paint ${g.paint === p.id ? 'on' : ''} ${own ? '' : 'locked'}" data-p="${p.id}"><i style="background:linear-gradient(180deg,${p.col},${p.col}99)"></i>${esc(p.name)}<b>${g.paint === p.id ? 'ON THE CAR' : own ? 'OWNED' : p.cost.toLocaleString() + ' cr'}</b></button>`; }).join('');
  $('g-paints').querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
    const p = PAINTS.find(x => x.id === b.dataset.p), g = garage();
    if (!g.owned.includes(p.id)) { if (g.credits < p.cost) { flash('NEED ' + (p.cost - g.credits) + ' MORE', '#ff8a3d'); b.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 240); return; } g.credits -= p.cost; g.owned.push(p.id); }
    g.paint = p.id; saveCareer(); applyPaint(); showGarage();
  });
  gs.classList.remove('hidden');
}
const _refresh = refreshCareerLine;
refreshCareerLine = function(){ _refresh(); const el = $('career-line'); el.textContent += ' · credits ' + garage().credits.toLocaleString(); };
showModeList = function(mode){
  hideAll();
  const list = $('mode-list'); list.innerHTML = '';
  $('mode-sub').textContent = mode === 'champ' ? TRACKS.length + ' ROUNDS · POINTS AFTER EVERY RACE' : mode === 'trial' ? 'NO RIVALS · NO TRAFFIC · BEAT YOUR GHOST' : 'PICK A CIRCUIT';
  const card = (title, small, right, fn) => { const b = document.createElement('button'); b.className = 'btn pd4-card'; b.innerHTML = `<span>${esc(title)}</span><small>${esc(small)}</small><em>${right}</em>`; b.onclick = fn; list.appendChild(b); };
  if (mode === 'champ') {
    const c = CAREER.champ, resume = c && c.round > 0 && c.round < TRACKS.length;
    if (resume) card('Resume season', `Round ${c.round + 1} of ${TRACKS.length}`, `${c.points.YOU || 0} pts`, () => nextChampRound());
    card('New season', TRACKS.map(t => t.name.toLowerCase().replace(/\b\w/g, m => m.toUpperCase())).join(' · '), '', () => startChampionship());
    if (c) card('Standings', 'Current points table', '', () => showStandings(false));
  } else {
    TRACKS.forEach((t, i) => {
      const g = mode === 'trial' ? loadGhost(t.id) : null, recd = CAREER.bestLap[t.id];
      card(t.name, `${t.laps} laps · ${t.desc}`, mode === 'trial' ? (g ? 'ghost ' + fmtLap(g.t) : 'no ghost yet') : 'record ' + fmtLap(recd), () => mode === 'trial' ? startTrial(i) : startRace(i, 'quick'));
    });
  }
  $('s-mode').classList.remove('hidden');
};
showResults = function(){
  lapCheck();
  const def = TRACKS[G.track], g = garage();
  let earned = 0;
  if (!G.paidThisRace) {
    if (G.mode === 'trial') earned = 60 + (G.trialNewGhost ? 150 : 0) + (G.newRecord ? 120 : 0);
    else earned = Math.round((REWARD[G.place - 1] || 40) * tierMult()) + (G.newRecord ? 120 : 0);
    g.credits += earned; G.paidThisRace = true; saveCareer();
  }
  const trial = G.mode === 'trial';
  $('res-title').textContent = trial ? (G.trialNewGhost ? 'NEW GHOST' : 'TIME TRIAL') : G.place === 1 ? 'WINNER' : G.place <= 3 ? 'PODIUM' : 'FINISHED';
  $('res-sub').textContent = trial ? def.name : `${def.name} · P${G.place} of ${G.finishOrder.length}`;
  if (trial) {
    const gh = loadGhost(def.id);
    $('res-table').innerHTML = `<table class="pd4-table"><tr><td>Total</td><td>${fmtLap(G.raceT)}</td></tr><tr><td>Best lap</td><td>${fmtLap(G.bestLap)}</td></tr><tr><td>Ghost to beat</td><td>${gh ? fmtLap(gh.t) : '—'}</td></tr></table>`;
  } else {
    $('res-table').innerHTML = '<table class="pd4-table">' + G.finishOrder.map((o, i) => `<tr class="${o.you ? 'you' : ''}"><td style="text-align:right">${i + 1}</td><td style="color:${o.you ? (window.PD_PAINT || '#ff3d95') : o.col};text-align:left">${esc(o.name)}</td><td style="text-align:right">${o.t ? fmtLap(o.t) : '—'}</td></tr>`).join('') + '</table>';
  }
  $('res-laps').innerHTML = `<div class="pd4-credit">+${earned} CREDITS · ${g.credits.toLocaleString()} IN THE GARAGE</div><br>best lap <b>${fmtLap(G.bestLap)}</b>${G.newRecord ? ' <span style="color:#7fe8ff">NEW RECORD</span>' : ''} · track record <b>${fmtLap(CAREER.bestLap[def.id])}</b> · top speed <b>${Math.round((G.topSpeed / MAX_SPEED) * 312)} km/h</b>`;
  const nb = $('btn-next');
  if (G.mode === 'champ' && CAREER.champ && CAREER.champ.round < TRACKS.length) { nb.textContent = 'Next round'; nb.classList.remove('hidden'); }
  else if (G.mode === 'champ') { nb.textContent = 'Final standings'; nb.classList.remove('hidden'); }
  else nb.classList.add('hidden');
  $('s-over').classList.remove('hidden');
};
// Retry must respect trial mode; the original listener restarts with G.mode, which works for
// races, so trials get their own path.
$('btn-again').addEventListener('click', e => { if (G.mode === 'trial') { e.stopImmediatePropagation(); startTrial(G.track); } }, true);
const _start = startRace;
startRace = function(i, mode){ G.paidThisRace = false; G.trialNewGhost = false; if (mode !== 'trial') { ghost = null; ghostCar = null; } _start(i, mode); };

// ─── 6. TOUCH OVERLAY ────────────────────────────────────────────────────────
if (TOUCH) {
  const pad = document.createElement('div'); pad.id = 'pd4-touch';
  pad.innerHTML = '<button class="tl" data-k="ArrowLeft" aria-label="Steer left">◀</button><button class="tr" data-k="ArrowRight" aria-label="Steer right">▶</button>' +
    '<button class="drift" data-k="Space">DRIFT</button><button class="nitro" data-k="ShiftLeft">NITRO</button><button class="brake" data-k="ArrowDown">BRAKE</button>' +
    '<button class="gas" id="pd4-gas" aria-label="Accelerate">GAS</button><button class="pause" id="pd4-pause" aria-label="Pause">II</button><button class="auto" id="pd4-auto"></button>';
  document.body.appendChild(pad);
  const rot = document.createElement('div'); rot.id = 'pd4-rotate'; rot.textContent = 'Turn your phone sideways to drive.'; document.body.appendChild(rot);
  const held = new Map();
  const set = (k, v) => { K[k] = v; if (k === 'ArrowDown') { touchBrake = v; if (!autoGas) K.ArrowUp = false; } };
  pad.querySelectorAll('[data-k]').forEach(b => {
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); held.set(e.pointerId, b); b.classList.add('held'); set(b.dataset.k, true); });
    const up = e => { const h = held.get(e.pointerId); if (!h) return; held.delete(e.pointerId); h.classList.remove('held'); if (![...held.values()].includes(h)) set(h.dataset.k, false); };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
  });
  const gasBtn = $('pd4-gas'), autoBtn = $('pd4-auto');
  const paintGas = () => { autoBtn.innerHTML = 'AUTO<br>' + (autoGas ? 'ON' : 'OFF'); gasBtn.style.display = autoGas ? 'none' : ''; };
  paintGas();
  gasBtn.addEventListener('pointerdown', e => { e.preventDefault(); gasBtn.setPointerCapture(e.pointerId); K.ArrowUp = true; gasBtn.classList.add('held'); });
  const gasUp = () => { K.ArrowUp = false; gasBtn.classList.remove('held'); };
  gasBtn.addEventListener('pointerup', gasUp); gasBtn.addEventListener('pointercancel', gasUp);
  autoBtn.onclick = () => { autoGas = !autoGas; try { localStorage.setItem('palmdrive_autogas', autoGas ? '1' : '0'); } catch (e) {} K.ArrowUp = false; paintGas(); };
  $('pd4-pause').onclick = () => { if (G.running) G.paused = !G.paused; };
  const show = () => pad.classList.toggle('on', !!G.running);
  setInterval(show, 250);
  addEventListener('blur', () => { for (const b of held.values()) { b.classList.remove('held'); set(b.dataset.k, false); } held.clear(); });
}
window.PalmDrive4 = { PAINTS, garage, startTrial, loadGhost };
})();
