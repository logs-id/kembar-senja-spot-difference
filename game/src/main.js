// Kembar Senja — spot the difference between twin pictures.
// Two procedurally painted panels; click a difference in either one.

import { SCENES, PW, PH, buildLevel } from './scenes.js';
import { drawObject } from './painters.js';
import { makeRng, hashSeed, clamp } from './rng.js';
import { sfx, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const CW = canvas.width, CH = canvas.height;
const PANEL_Y = 36;
const PANEL_X = [14, CW - 14 - PW];

const $ = (id) => document.getElementById(id);
const els = {
  left: $('leftVal'), time: $('timeVal'), score: $('scoreVal'),
  combo: $('comboVal'), bar: $('bar'), overlay: $('overlay'),
  card: $('card'), levelName: $('levelName'), dots: $('dots'), msg: $('msg'),
};

const params = new URLSearchParams(location.search);
const BASE_SEED = Number(params.get('seed')) || 20261216;

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};
let progress = store.get('kembar-senja-progress', { unlocked: 1, stars: {} });
let best = store.get('kembar-senja-best', 0);

const G = {
  level: 0, data: null, state: 'title', // title|playing|paused|won|lost
  timeLeft: 0, timeTotal: 0, score: 0, scoreAtStart: 0,
  streak: 0, mistakes: 0, hintsUsed: 0,
  hintDiff: null, hintUntil: 0, wrongMarks: [], floaters: [],
  particles: [], shakeUntil: 0, lastTickSec: -1, staged: false,
  startedAt: 0,
};

const remaining = () => G.data.diffs.filter((d) => !d.found).length;
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.max(0, Math.ceil(s % 60))).padStart(2, '0')}`;

function loadLevel(idx, { keepScore = false } = {}) {
  G.level = clamp(idx, 0, SCENES.length - 1);
  G.data = buildLevel(G.level, BASE_SEED);
  G.timeTotal = G.data.scene.time;
  G.timeLeft = G.timeTotal;
  if (!keepScore) G.score = G.scoreAtStart;
  G.scoreAtStart = G.score;
  G.streak = 0; G.mistakes = 0; G.hintsUsed = 0;
  G.hintDiff = null; G.wrongMarks = []; G.floaters = []; G.particles = [];
  G.lastTickSec = -1;
  G.state = 'playing';
  hideOverlay();
  setMsg('');
  syncHud(); renderDots();
}

function setMsg(t) { els.msg.textContent = t; }

function syncHud() {
  const left = remaining();
  els.left.textContent = `${left} / ${G.data.diffs.length}`;
  els.time.textContent = fmtTime(G.timeLeft);
  els.score.textContent = G.score.toLocaleString('id-ID');
  els.combo.textContent = `×${1 + Math.min(G.streak, 8) * 0.25}`.replace('.00', '');
  const frac = clamp(G.timeLeft / G.timeTotal, 0, 1);
  els.bar.style.width = `${frac * 100}%`;
  els.bar.classList.toggle('low', G.timeLeft <= 15 && G.state === 'playing');
  const sc = G.data.scene;
  els.levelName.innerHTML =
    `Level ${G.level + 1} · ${sc.name} <span>${sc.en} — find ${sc.diffs} differences</span>`;
  $('hintBtn').disabled = G.state !== 'playing' || left === 0;
  $('pauseBtn').textContent = G.state === 'paused' ? '▶ Resume' : '⏸ Pause';
}

function renderDots() {
  els.dots.innerHTML = '';
  SCENES.forEach((sc, i) => {
    const b = document.createElement('button');
    b.className = 'dot' + (i === G.level ? ' cur' : '') +
      (progress.stars[i] ? ' done' : '') + (i >= progress.unlocked ? ' lock' : '');
    b.textContent = i >= progress.unlocked ? '🔒' : String(i + 1);
    b.title = `${sc.name} (${sc.en})`;
    b.onclick = () => {
      if (i >= progress.unlocked) { setMsg('Selesaikan level sebelumnya dulu · Finish the previous level first'); return; }
      sfx.click(); G.score = 0; G.scoreAtStart = 0; loadLevel(i);
    };
    els.dots.appendChild(b);
  });
}

// ---------------------------------------------------------------- drawing
function roundRectPath(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function drawPanel(side, now) {
  const ox = PANEL_X[side];
  // label
  ctx.fillStyle = side === 0 ? '#9fc6c9' : '#ffb84d';
  ctx.font = '800 17px "Trebuchet MS", system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(side === 0 ? '🖼  GAMBAR A · ORIGINAL' : '🪞  GAMBAR B · THE TWIN', ox + 4, 18);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(159,198,201,0.75)';
  ctx.font = '700 14px "Trebuchet MS", system-ui, sans-serif';
  const foundN = G.data.diffs.length - remaining();
  ctx.fillText(`✓ ${foundN} found`, ox + PW - 4, 18);

  ctx.save();
  roundRectPath(ctx, ox, PANEL_Y, PW, PH, 16);
  ctx.clip();
  ctx.translate(ox, PANEL_Y);
  const bgRng = makeRng(hashSeed('bg', G.data.scene.id, BASE_SEED));
  G.data.scene.bg(ctx, bgRng);
  const objs = [...(side === 0 ? G.data.left : G.data.right)].sort((a, b) => a.y - b.y);
  for (const o of objs) drawObject(ctx, o);

  // found rings on BOTH panels
  for (const d of G.data.diffs) {
    if (!d.found) continue;
    const pulse = 1 + Math.sin(now / 320 + d.x) * 0.045;
    for (const p of d.pts) {
      ctx.beginPath(); ctx.arc(p.x, p.y, d.r * 0.82 * pulse, 0, Math.PI * 2);
      ctx.lineWidth = 5; ctx.strokeStyle = '#ff7a59'; ctx.stroke();
      ctx.beginPath(); ctx.arc(p.x, p.y, d.r * 0.82 * pulse + 5, 0, Math.PI * 2);
      ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,209,102,0.9)'; ctx.stroke();
      // check badge
      const bx = p.x + d.r * 0.62, by = p.y - d.r * 0.62;
      ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#3fd9b6'; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#0b2e3a'; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx - 6, by); ctx.lineTo(bx - 1.5, by + 5); ctx.lineTo(bx + 7, by - 5);
      ctx.lineWidth = 3.4; ctx.strokeStyle = '#08303a'; ctx.lineCap = 'round'; ctx.stroke();
    }
  }
  // hint ring
  if (G.hintDiff && now < G.hintUntil && !G.hintDiff.found) {
    const d = G.hintDiff;
    for (const p of d.pts) {
      ctx.save();
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -now / 28;
      ctx.beginPath(); ctx.arc(p.x, p.y, d.r + 12 + Math.sin(now / 160) * 5, 0, Math.PI * 2);
      ctx.lineWidth = 5; ctx.strokeStyle = '#ffd166'; ctx.stroke();
      ctx.restore();
      ctx.font = '26px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('💡', p.x, p.y - d.r - 24);
    }
  }
  // wrong-click X marks (only on the panel that was clicked)
  for (const m of G.wrongMarks) {
    if (m.side !== side) continue;
    const age = (now - m.at) / 650;
    if (age > 1) continue;
    ctx.globalAlpha = 1 - age;
    ctx.strokeStyle = '#ff5d5d'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    const r = 15 + age * 8;
    ctx.beginPath();
    ctx.moveTo(m.x - r, m.y - r); ctx.lineTo(m.x + r, m.y + r);
    ctx.moveTo(m.x + r, m.y - r); ctx.lineTo(m.x - r, m.y + r);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // frame
  roundRectPath(ctx, ox, PANEL_Y, PW, PH, 16);
  ctx.lineWidth = 3;
  ctx.strokeStyle = side === 0 ? 'rgba(159,214,220,0.55)' : 'rgba(255,184,77,0.65)';
  ctx.stroke();
}

function drawFx(now, dt) {
  // particles (canvas coords)
  G.particles = G.particles.filter((p) => now - p.at < p.life);
  for (const p of G.particles) {
    const t = (now - p.at) / 1000;
    const x = p.x + p.vx * t, y = p.y + p.vy * t + 340 * t * t;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(p.rot + t * p.spin);
    ctx.globalAlpha = clamp(1 - (now - p.at) / p.life, 0, 1);
    ctx.fillStyle = p.col;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  }
  // floating score text
  G.floaters = G.floaters.filter((f) => now - f.at < 1100);
  for (const f of G.floaters) {
    const t = (now - f.at) / 1100;
    ctx.globalAlpha = 1 - t * t;
    ctx.font = '800 25px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(4,26,34,0.85)';
    const y = f.y - t * 52;
    ctx.strokeText(f.text, f.x, y);
    ctx.fillStyle = f.col; ctx.fillText(f.text, f.x, y);
    ctx.globalAlpha = 1;
  }
  void dt;
}

function burst(cx, cy, n = 26) {
  const cols = ['#ffd166', '#ff7a59', '#3fd9b6', '#ff8fab', '#5ec8e6', '#fff1d6'];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 90 + Math.random() * 260;
    G.particles.push({
      x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 150,
      w: 5 + Math.random() * 7, h: 3 + Math.random() * 5,
      rot: Math.random() * 6.28, spin: (Math.random() - 0.5) * 14,
      col: cols[i % cols.length], at: performance.now(), life: 950 + Math.random() * 500,
    });
  }
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (G.state === 'playing' && !G.staged) {
    G.timeLeft -= dt;
    const sec = Math.ceil(G.timeLeft);
    if (sec <= 10 && sec > 0 && sec !== G.lastTickSec) { G.lastTickSec = sec; sfx.tick(); }
    if (G.timeLeft <= 0) { G.timeLeft = 0; lose(); }
    syncHud();
  }
  ctx.clearRect(0, 0, CW, CH);
  ctx.save();
  if (now < G.shakeUntil) {
    ctx.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 7);
  }
  drawPanel(0, now);
  drawPanel(1, now);
  ctx.restore();
  drawFx(now, dt);
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- gameplay
function applyFound(d, side, now) {
  d.found = true;
  G.streak += 1;
  const pts = Math.round(100 * (1 + Math.min(G.streak - 1, 8) * 0.25));
  G.score += pts;
  if (G.hintDiff === d) G.hintDiff = null;
  const p = d.pts[0];
  burst(PANEL_X[side] + p.x, PANEL_Y + p.y, 22);
  G.floaters.push({
    x: PANEL_X[side] + p.x, y: PANEL_Y + p.y - d.r - 8,
    text: `+${pts}`, col: '#ffd166', at: now,
  });
  sfx.found(G.streak);
  const left = remaining();
  setMsg(left === 0 ? 'Semua ketemu! · All found!'
    : `Ketemu! ${left} lagi · Found it — ${left} to go`);
  syncHud();
  if (left === 0) win();
}

function wrongClick(side, x, y, now) {
  G.mistakes += 1;
  G.streak = 0;
  G.score = Math.max(0, G.score - 50);
  G.timeLeft = Math.max(0, G.timeLeft - 5);
  G.wrongMarks.push({ side, x, y, at: now });
  G.shakeUntil = now + 220;
  G.floaters.push({
    x: PANEL_X[side] + x, y: PANEL_Y + y - 26,
    text: '−50 · −5s', col: '#ff8a7a', at: now,
  });
  sfx.wrong();
  setMsg('Bukan di situ · Not there — −5s, −50 pts');
  syncHud();
  if (G.timeLeft <= 0) lose();
}

function useHint() {
  if (G.state !== 'playing') return;
  const open = G.data.diffs.filter((d) => !d.found);
  if (!open.length) return;
  G.hintsUsed += 1;
  G.score = Math.max(0, G.score - 150);
  G.hintDiff = open[Math.floor(Math.random() * open.length)];
  G.hintUntil = performance.now() + 2600;
  sfx.hint();
  setMsg('Petunjuk: lingkaran emas · Hint: follow the golden ring (−150)');
  syncHud();
}

function starsFor() {
  const frac = G.timeLeft / G.timeTotal;
  if (G.mistakes <= 1 && G.hintsUsed === 0 && frac > 0.3) return 3;
  if (G.mistakes <= 3 && frac > 0.12) return 2;
  return 1;
}

function win() {
  G.state = 'won';
  const bonus = Math.round(G.timeLeft) * 10;
  G.score += bonus;
  const stars = starsFor();
  progress.stars[G.level] = Math.max(progress.stars[G.level] || 0, stars);
  progress.unlocked = Math.max(progress.unlocked, Math.min(SCENES.length, G.level + 2));
  store.set('kembar-senja-progress', progress);
  if (G.score > best) { best = G.score; store.set('kembar-senja-best', best); }
  sfx.win();
  for (let i = 0; i < 5; i++)
    setTimeout(() => burst(180 + i * 220, 130 + (i % 2) * 60, 34), i * 130);
  const last = G.level >= SCENES.length - 1;
  showCard(`
    <h2>🎉 Level Selesai!</h2>
    <div class="stars">${[1, 2, 3].map((i) =>
      `<span class="${i <= stars ? 'on' : ''}">★</span>`).join('')}</div>
    <p>${G.data.scene.name} tuntas · all ${G.data.diffs.length} differences found<br>
    Time bonus <b>+${bonus}</b> · Mistakes ${G.mistakes} · Hints ${G.hintsUsed}</p>
    <div class="bigscore">Score ${G.score.toLocaleString('id-ID')}</div>
    <p>Best ${best.toLocaleString('id-ID')}</p>
    <div class="row">
      ${last ? '' : '<button class="primary" id="nextBtn">Next level ▶ (N)</button>'}
      <button id="againBtn">↻ Replay (R)</button>
      ${last ? '<button class="primary" id="againBtn2">▶ Play again from level 1</button>' : ''}
    </div>`);
  const nb = $('nextBtn'); if (nb) nb.onclick = nextLevel;
  const ab = $('againBtn'); if (ab) ab.onclick = () => loadLevel(G.level);
  const ab2 = $('againBtn2');
  if (ab2) ab2.onclick = () => { G.score = 0; G.scoreAtStart = 0; loadLevel(0); };
  syncHud(); renderDots();
}

function lose() {
  if (G.state !== 'playing') return;
  G.state = 'lost';
  sfx.lose();
  const left = remaining();
  showCard(`
    <h2>⏰ Waktu Habis!</h2>
    <p>Time's up — <b>${left}</b> difference${left === 1 ? '' : 's'} still hiding in
    ${G.data.scene.name}.<br>Found ${G.data.diffs.length - left} of ${G.data.diffs.length}.</p>
    <div class="bigscore">Score ${G.score.toLocaleString('id-ID')}</div>
    <div class="row">
      <button class="primary" id="retryBtn">↻ Try again (R)</button>
    </div>`);
  $('retryBtn').onclick = () => loadLevel(G.level);
  syncHud();
}

function nextLevel() {
  if (G.level < SCENES.length - 1) loadLevel(G.level + 1, { keepScore: true });
}

function showCard(html) {
  els.card.innerHTML = html;
  els.overlay.classList.add('show');
}
function hideOverlay() { els.overlay.classList.remove('show'); }

function showTitle() {
  G.state = 'title';
  showCard(`
    <h2>🌇 Kembar Senja</h2>
    <p>Two twin pictures, a handful of sneaky differences.<br>
    <b>Click a difference in either picture</b> before time runs out.<br>
    Klik perbedaan di gambar mana pun — 6 level, makin sulit!</p>
    <p>✓ Found = ring on both twins &nbsp;·&nbsp; ✗ Wrong = −5s, −50 pts<br>
    💡 Hint = golden ring, −150 pts &nbsp;·&nbsp; 🔥 Streaks multiply your score</p>
    ${best ? `<div class="bigscore">Best ${best.toLocaleString('id-ID')}</div>` : ''}
    <div class="row"><button class="primary" id="playBtn">▶ Mulai · Play</button></div>`);
  $('playBtn').onclick = () => { sfx.click(); loadLevel(G.level); };
  syncHud(); renderDots();
}

function togglePause() {
  if (G.state === 'playing') {
    G.state = 'paused';
    showCard(`<h2>⏸ Jeda · Paused</h2>
      <p>${G.data.scene.name} — ${remaining()} differences left, ${fmtTime(G.timeLeft)} on the clock.</p>
      <div class="row"><button class="primary" id="resumeBtn">▶ Resume (P)</button>
      <button id="restartBtn2">↻ Restart (R)</button></div>`);
    $('resumeBtn').onclick = togglePause;
    $('restartBtn2').onclick = () => loadLevel(G.level);
  } else if (G.state === 'paused') {
    G.state = 'playing';
    hideOverlay();
  }
  syncHud();
}

// ---------------------------------------------------------------- input
canvas.addEventListener('pointerdown', (ev) => {
  if (G.state !== 'playing') return;
  const rect = canvas.getBoundingClientRect();
  const cx = ((ev.clientX - rect.left) / rect.width) * CW;
  const cy = ((ev.clientY - rect.top) / rect.height) * CH;
  for (let side = 0; side < 2; side++) {
    const x = cx - PANEL_X[side], y = cy - PANEL_Y;
    if (x < 0 || x > PW || y < 0 || y > PH) continue;
    const now = performance.now();
    let bestD = null, bestDist = 1e9;
    for (const d of G.data.diffs) {
      if (d.found) continue;
      for (const p of d.pts) {
        const dist = Math.hypot(p.x - x, p.y - y);
        if (dist <= d.r && dist < bestDist) { bestDist = dist; bestD = d; }
      }
    }
    if (bestD) applyFound(bestD, side, now);
    else wrongClick(side, x, y, now);
    return;
  }
});

$('hintBtn').onclick = useHint;
$('pauseBtn').onclick = () => { sfx.click(); togglePause(); };
$('restartBtn').onclick = () => { sfx.click(); loadLevel(G.level); };
$('muteBtn').onclick = () => {
  setMuted(!isMuted());
  $('muteBtn').textContent = isMuted() ? '🔇' : '🔊';
};

window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'r') { if (G.state !== 'title') loadLevel(G.level); }
  else if (k === 'p' || k === 'escape') togglePause();
  else if (k === 'm') $('muteBtn').click();
  else if (k === 'n' && G.state === 'won') nextLevel();
  else if ((k === 'enter' || k === ' ') && G.state === 'title') loadLevel(G.level);
  else if (/^[1-6]$/.test(k)) {
    const i = Number(k) - 1;
    if (i < progress.unlocked) { G.score = 0; G.scoreAtStart = 0; loadLevel(i); }
  }
});

// ------------------------------------------------- screenshot staging
// ?shot=cover|play|scene|win (or ?level=&found=&hint=1) plays the real
// rules forward: differences are marked through applyFound(), the timer
// is frozen at a believable value, several differences stay unfound.
function stage() {
  const shot = params.get('shot');
  const presets = {
    cover: { level: 0, found: 2, timeFrac: 0.78 },
    play: { level: 1, found: 3, hint: true, timeFrac: 0.64 },
    scene: { level: 2, found: 3, timeFrac: 0.58 },
    win: { level: 0, found: 99, timeFrac: 0.46 },
  };
  if (!shot && !params.has('found')) return false;
  const p = presets[shot] || {
    level: clamp(Number(params.get('level') || 1) - 1, 0, 5),
    found: Number(params.get('found') || 0),
    hint: params.has('hint'),
    timeFrac: 0.66,
  };
  G.staged = true;
  progress.unlocked = SCENES.length; // staging only; not persisted
  loadLevel(p.level);
  G.state = 'playing';
  G.timeLeft = Math.round(G.timeTotal * p.timeFrac);
  const now = performance.now();
  const order = [...G.data.diffs].sort((a, b) => a.x - b.x);
  const n = Math.min(p.found, order.length);
  for (let i = 0; i < n; i++) {
    if (i === n - 1 && n === order.length) break; // win() fires below
    applyFound(order[i], i % 2, now);
  }
  G.particles = []; G.floaters = [];
  if (p.found >= order.length) {
    // finish through the real win path
    const lastD = order.find((d) => !d.found);
    if (lastD) applyFound(lastD, 0, now);
    G.particles = [];
  } else if (p.hint) {
    G.score = Math.max(0, G.score - 150);
    G.hintsUsed = 1;
    G.hintDiff = G.data.diffs.find((d) => !d.found);
    G.hintUntil = now + 60000;
    setMsg('Petunjuk: lingkaran emas · Hint: follow the golden ring (−150)');
  }
  syncHud(); renderDots();
  return true;
}

// ---------------------------------------------------------------- boot
G.data = buildLevel(0, BASE_SEED);
G.timeTotal = G.data.scene.time;
G.timeLeft = G.timeTotal;
if (!stage()) showTitle();
requestAnimationFrame(frame);
