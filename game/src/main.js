// main.js — Twinlight Atelier game engine: two painted panels, seven
// differences per level, found-ring markers on both pictures, a remaining
// counter, hints, a magnifier lens, keyboard play, score/streak/stars.
import { LEVELS, W, H } from './scenes.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const panels = [$('panel-a'), $('panel-b')];
const ctxs = panels.map((p) => p.getContext('2d'));
const fx = $('fx'), fxc = fx.getContext('2d');
const params = new URLSearchParams(location.search);

const save = JSON.parse(localStorage.getItem('twinlight') || '{"unlocked":1,"stars":{},"best":{}}');
const persist = () => localStorage.setItem('twinlight', JSON.stringify(save));

const G = {
  level: 0, found: new Set(), score: 0, streak: 1, mistakes: 0, hints: 3,
  startedAt: 0, elapsed: 0, playing: false, paused: false, over: false,
  hintPulse: null, misses: [], cursor: { panel: 0, x: W / 2, y: H / 2, show: false },
  lens: { on: false, panel: 0, x: 0, y: 0 }, particles: [], shake: 0,
};
const level = () => LEVELS[G.level];
const remaining = () => level().diffs.length - G.found.size;

/* ---------------- rendering ---------------- */
function drawPanel(i) {
  const c = ctxs[i], applied = i === 1 ? new Set(level().diffs.map((d) => d.id)) : new Set();
  c.clearRect(0, 0, W, H);
  level().paint(c, applied);
  // found markers: gold ring + check on BOTH pictures
  for (const d of level().diffs) if (G.found.has(d.id)) {
    c.save();
    c.strokeStyle = '#e9a13b'; c.lineWidth = 5;
    c.shadowColor = 'rgba(233,161,59,.95)'; c.shadowBlur = 12;
    c.beginPath(); c.arc(d.x, d.y, d.r * 0.82, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#fff8ec'; c.lineWidth = 2;
    c.beginPath(); c.arc(d.x, d.y, d.r * 0.82 + 4, 0, Math.PI * 2); c.stroke();
    const bx = d.x + d.r * 0.58, by = d.y - d.r * 0.58;
    c.shadowBlur = 6; c.fillStyle = '#1f7a72';
    c.beginPath(); c.arc(bx, by, 13, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.lineCap = 'round'; c.shadowBlur = 0;
    c.beginPath(); c.moveTo(bx - 6, by); c.lineTo(bx - 1.5, by + 5); c.lineTo(bx + 7, by - 5); c.stroke();
    c.restore();
  }
  // recent miss marks
  const now = performance.now();
  for (const m of G.misses) if (m.panel === i && now - m.at < 650) {
    const a = 1 - (now - m.at) / 650;
    c.strokeStyle = `rgba(201,79,94,${a})`; c.lineWidth = 4.5; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(m.x - 11, m.y - 11); c.lineTo(m.x + 11, m.y + 11);
    c.moveTo(m.x + 11, m.y - 11); c.lineTo(m.x - 11, m.y + 11); c.stroke();
  }
  // hint pulse
  if (G.hintPulse && now - G.hintPulse.at < 2400) {
    const t = ((now - G.hintPulse.at) % 800) / 800, d = G.hintPulse.diff;
    c.strokeStyle = `rgba(31,122,114,${1 - t})`; c.lineWidth = 4;
    c.beginPath(); c.arc(d.x, d.y, 14 + t * 52, 0, Math.PI * 2); c.stroke();
  }
  // keyboard cursor
  if (G.cursor.show && G.cursor.panel === i && G.playing && !G.paused) {
    const { x, y } = G.cursor;
    c.strokeStyle = '#fff'; c.lineWidth = 5;
    c.beginPath(); c.arc(x, y, 21, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#c94f5e'; c.lineWidth = 2.6;
    c.beginPath(); c.arc(x, y, 21, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#c94f5e'; c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.fill();
  }
  // magnifier lens: redraw the scene zoomed inside a brass ring
  if (G.lens.on && G.lens.panel === i) {
    const { x, y } = G.lens, R = 92, Z = 2.1;
    c.save();
    c.beginPath(); c.arc(x, y, R, 0, Math.PI * 2); c.clip();
    c.fillStyle = '#fff8ec'; c.fillRect(x - R, y - R, R * 2, R * 2);
    c.translate(x, y); c.scale(Z, Z); c.translate(-x, -y);
    level().paint(c, applied);
    c.restore();
    c.strokeStyle = '#8a5a33'; c.lineWidth = 7;
    c.beginPath(); c.arc(x, y, R + 3, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#e9a13b'; c.lineWidth = 2.5;
    c.beginPath(); c.arc(x, y, R + 8, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.arc(x, y, R - 14, Math.PI * 1.05, Math.PI * 1.45); c.stroke();
  }
}
function drawAll() { drawPanel(0); drawPanel(1); }

function updateHud() {
  const total = level().diffs.length, got = G.found.size, left = total - got;
  $('counter-big').textContent = `${got} of ${total} found`;
  $('counter-sub').textContent = left === 0 ? 'All differences found! 🎉'
    : `${left} difference${left === 1 ? '' : 's'} remain${left === 1 ? 's' : ''}`;
  $('pips').innerHTML = level().diffs.map((d) =>
    `<i class="${G.found.has(d.id) ? 'found' : ''}"></i>`).join('');
  $('score').textContent = G.score.toLocaleString();
  $('streak').textContent = '×' + G.streak;
  $('hints-left').textContent = `(${G.hints})`;
  $('btn-hint').disabled = G.hints <= 0 || !G.playing || G.over;
  $('level-name').textContent = `Level ${G.level + 1} · ${level().name}`;
}
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/* ---------------- fx particles ---------------- */
function burst(clientX, clientY, colors = ['#e9a13b', '#1f7a72', '#c94f5e', '#ffd35c']) {
  const r = fx.getBoundingClientRect();
  const x = (clientX - r.left) * fx.width / r.width, y = (clientY - r.top) * fx.height / r.height;
  for (let i = 0; i < 34; i++) {
    const a = Math.random() * Math.PI * 2, v = 1.6 + Math.random() * 4.4;
    G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.2,
      life: 1, size: 3 + Math.random() * 5, col: colors[i % colors.length], rot: Math.random() * 6 });
  }
}
function confetti() {
  for (let i = 0; i < 160; i++) G.particles.push({
    x: Math.random() * fx.width, y: -20 - Math.random() * 260,
    vx: (Math.random() - .5) * 2, vy: 2 + Math.random() * 3.4, life: 1.6,
    size: 4 + Math.random() * 6, col: ['#e9a13b', '#1f7a72', '#c94f5e', '#7fb3d9', '#ffd35c'][i % 5],
    rot: Math.random() * 6 });
}
function drawFx() {
  fxc.clearRect(0, 0, fx.width, fx.height);
  G.particles = G.particles.filter((p) => p.life > 0);
  for (const p of G.particles) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.09; p.life -= 0.011; p.rot += 0.09;
    fxc.save(); fxc.translate(p.x, p.y); fxc.rotate(p.rot);
    fxc.globalAlpha = Math.max(0, Math.min(1, p.life));
    fxc.fillStyle = p.col; fxc.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.62);
    fxc.restore();
  }
}

/* ---------------- game flow ---------------- */
let toastTimer = 0;
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}
function showCard(html) { $('overlay-card').innerHTML = html; $('overlay').classList.add('show'); }
function hideCard() { $('overlay').classList.remove('show'); }

function startLevel(n, keepScore = false) {
  G.level = n; G.found = new Set(); G.mistakes = 0; G.hints = 3; G.streak = 1;
  G.elapsed = 0; G.startedAt = performance.now(); G.playing = true; G.paused = false; G.over = false;
  G.hintPulse = null; G.misses = []; G.lens.on = false;
  if (!keepScore) G.score = 0;
  hideCard(); updateHud(); drawAll();
  toast(`Level ${n + 1}: ${level().name} — find ${level().diffs.length} differences!`);
}
function starsFor() {
  if (G.mistakes === 0 && G.hints === 3) return 3;
  if (G.mistakes <= 3) return 2;
  return 1;
}
function levelComplete() {
  G.over = true; G.playing = false;
  const secs = Math.round(G.elapsed), stars = starsFor();
  const timeBonus = Math.max(0, 300 - secs * 2);
  G.score += timeBonus;
  save.stars[level().id] = Math.max(save.stars[level().id] || 0, stars);
  save.best[level().id] = Math.max(save.best[level().id] || 0, G.score);
  if (G.level + 2 > save.unlocked && G.level + 1 < LEVELS.length) { save.unlocked = G.level + 2; sfx.unlock(); }
  persist(); sfx.win(); confetti(); updateHud(); drawAll();
  const last = G.level === LEVELS.length - 1;
  showCard(`
    <h2>${last ? '🏆 Gallery Complete!' : '🎉 Level Complete!'}</h2>
    <div class="big-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
    <p><b>${level().name}</b> solved in <b>${fmt(secs)}</b> · ${G.mistakes} mistake${G.mistakes === 1 ? '' : 's'}
       · time bonus <b>+${timeBonus}</b> · score <b>${G.score.toLocaleString()}</b></p>
    <ul class="found-list">${level().diffs.map((d) => `<li>${d.label}</li>`).join('')}</ul>
    ${last ? `<button class="cta" id="card-again">Play again</button>`
           : `<button class="cta" id="card-next">Next: ${LEVELS[G.level + 1].name} →</button>`}
    <button class="cta secondary" id="card-levels">Levels</button>`);
  const next = $('card-next'); if (next) next.onclick = () => { sfx.click(); startLevel(G.level + 1, true); };
  const again = $('card-again'); if (again) again.onclick = () => { sfx.click(); startLevel(0); };
  $('card-levels').onclick = () => { sfx.click(); showLevels(); };
}
function showLevels() {
  G.playing = false;
  showCard(`
    <h2>🖼️ Twinlight Atelier</h2>
    <p>Every painting has a twin — and <b>seven sneaky differences</b> hide between them.
       Click a difference on <b>either</b> picture to ring it. Wrong clicks cost 25 points and your streak.
       Hold <b>M</b> for the magnifier, press <b>H</b> for a hint, or play by keyboard with arrows + Enter.</p>
    <div class="level-grid">${LEVELS.map((lv, i) => `
      <button class="level-btn" data-level="${i}" ${i < save.unlocked ? '' : 'disabled'}>
        <canvas class="thumb" width="120" height="108" data-thumb="${i}"></canvas>
        <b>${i + 1}. ${lv.name}</b>
        <span class="stars">${'★'.repeat(save.stars[lv.id] || 0)}${'☆'.repeat(3 - (save.stars[lv.id] || 0))}</span>
        <small>${i < save.unlocked ? (save.best[lv.id] ? 'best ' + save.best[lv.id].toLocaleString() : '7 differences') : '🔒 locked'}</small>
      </button>`).join('')}
    </div>
    <button class="cta" id="card-play">▶ Play level ${Math.min(save.unlocked, LEVELS.length)}</button>`);
  document.querySelectorAll('[data-thumb]').forEach((cv) => {
    const c = cv.getContext('2d'); c.scale(120 / W, 108 / H);
    LEVELS[+cv.dataset.thumb].paint(c, new Set());
  });
  document.querySelectorAll('.level-btn').forEach((b) =>
    b.onclick = () => { sfx.click(); startLevel(+b.dataset.level); });
  $('card-play').onclick = () => { sfx.click(); startLevel(Math.min(save.unlocked, LEVELS.length) - 1); };
}
function togglePause() {
  if (!G.playing || G.over) return;
  G.paused = !G.paused;
  if (G.paused) showCard(`<h2>⏸ Paused</h2><p>The twins are holding still… mostly.</p>
    <button class="cta" id="card-resume">Resume</button>
    <button class="cta secondary" id="card-levels2">Levels</button>`);
  else { hideCard(); G.startedAt = performance.now() - G.elapsed * 1000; }
  const r = $('card-resume'); if (r) r.onclick = togglePause;
  const l = $('card-levels2'); if (l) l.onclick = () => { G.paused = false; showLevels(); };
}
function useHint() {
  if (!G.playing || G.paused || G.over || G.hints <= 0) return;
  const left = level().diffs.filter((d) => !G.found.has(d.id));
  if (!left.length) return;
  G.hints--; G.score = Math.max(0, G.score - 50);
  G.hintPulse = { diff: left[Math.floor(Math.random() * left.length)], at: performance.now() };
  sfx.hint(); updateHud();
  toast('💡 A difference is pulsing… (−50)');
}

/* ---------------- input ---------------- */
function guess(panel, x, y, clientX, clientY) {
  if (!G.playing || G.paused || G.over) return;
  const hit = level().diffs.find((d) => !G.found.has(d.id) &&
    Math.hypot(d.x - x, d.y - y) <= Math.max(d.r, 34));
  if (hit) {
    G.found.add(hit.id);
    const gain = 100 * G.streak; G.score += gain; G.streak = Math.min(G.streak + 1, 8);
    sfx.found(G.streak); burst(clientX, clientY);
    toast(`✓ ${hit.label} (+${gain}) — ${remaining()} to go`);
    updateHud(); drawAll();
    if (remaining() === 0) setTimeout(levelComplete, 650);
  } else {
    const already = level().diffs.some((d) => G.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
    if (already) { toast('Already ringed — keep looking!'); return; }
    G.mistakes++; G.streak = 1; G.score = Math.max(0, G.score - 25);
    G.misses.push({ panel, x, y, at: performance.now() });
    G.shake = 7; sfx.miss(); updateHud(); drawAll();
    toast('✗ No difference there (−25)');
  }
}
function panelPos(panel, e) {
  const r = panel.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
panels.forEach((panel, i) => {
  panel.addEventListener('pointerdown', (e) => {
    const p = panelPos(panel, e); G.cursor.show = false;
    guess(i, p.x, p.y, e.clientX, e.clientY);
  });
  panel.addEventListener('pointermove', (e) => {
    const p = panelPos(panel, e);
    G.lens.panel = i; G.lens.x = p.x; G.lens.y = p.y;
    if (G.lens.on) drawAll();
  });
  panel.addEventListener('pointerleave', () => { if (G.lens.on) drawAll(); });
});
let lensHeld = false;
function setLens(on) {
  G.lens.on = on;
  $('btn-lens').setAttribute('aria-pressed', String(on));
  drawAll();
}
$('btn-lens').addEventListener('pointerdown', () => setLens(true));
addEventListener('pointerup', () => { if (!lensHeld) setLens(false); });
$('btn-hint').onclick = useHint;
$('btn-pause').onclick = togglePause;
$('btn-restart').onclick = () => { sfx.click(); startLevel(G.level, true); };
$('btn-levels').onclick = () => { sfx.click(); showLevels(); };
$('btn-sound').onclick = (e) => {
  const on = sfx.toggle();
  e.currentTarget.textContent = on ? '♪ Sound on' : '♪ Sound off';
  e.currentTarget.setAttribute('aria-pressed', String(on));
};
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'p' || k === 'escape') togglePause();
  else if (k === 'm' && !lensHeld) { lensHeld = true; setLens(true); }
  else if (k === 'tab') { e.preventDefault(); G.cursor.panel = 1 - G.cursor.panel; G.cursor.show = true; drawAll(); }
  else if (k.startsWith('arrow')) {
    e.preventDefault(); G.cursor.show = true;
    const step = e.shiftKey ? 6 : 22;
    if (k === 'arrowleft') G.cursor.x -= step;
    if (k === 'arrowright') G.cursor.x += step;
    if (k === 'arrowup') G.cursor.y -= step;
    if (k === 'arrowdown') G.cursor.y += step;
    G.cursor.x = Math.max(8, Math.min(W - 8, G.cursor.x));
    G.cursor.y = Math.max(8, Math.min(H - 8, G.cursor.y));
    drawAll();
  } else if (k === 'enter' || k === ' ') {
    if (G.playing && !G.paused && G.cursor.show) {
      e.preventDefault();
      const r = panels[G.cursor.panel].getBoundingClientRect();
      guess(G.cursor.panel, G.cursor.x, G.cursor.y,
        r.left + G.cursor.x / W * r.width, r.top + G.cursor.y / H * r.height);
    }
  }
});
addEventListener('keyup', (e) => {
  if (e.key.toLowerCase() === 'm') { lensHeld = false; setLens(false); }
});

/* ---------------- loop ---------------- */
function loop() {
  if (G.playing && !G.paused && !G.over) {
    G.elapsed = (performance.now() - G.startedAt) / 1000;
    $('clock').textContent = fmt(G.elapsed);
  }
  if (G.shake > 0) {
    G.shake--;
    $('stage').style.transform = `translateX(${(Math.random() - .5) * G.shake}px)`;
    if (G.shake === 0) $('stage').style.transform = '';
  }
  if (G.hintPulse || G.misses.length) drawAll();
  G.misses = G.misses.filter((m) => performance.now() - m.at < 700);
  drawFx();
  requestAnimationFrame(loop);
}

/* ---------------- boot + screenshot staging ---------------- */
function stageShot(kind) {
  // ?shot=cover|play|win|levels — deterministic staging for screenshots.
  if (kind === 'levels') {
    save.unlocked = 5; save.stars = { harbor: 3, market: 2, garden: 2, cabin: 1 };
    save.best = { harbor: 1450, market: 1120, garden: 1202, cabin: 860 };
    startLevel(0); showLevels(); $('toast').classList.remove('show'); return;
  }
  const lvl = kind === 'win' ? 2 : kind.startsWith('lvl') ? +kind.slice(3) : 0;
  startLevel(lvl);
  const n = kind === 'cover' ? 3 : kind === 'play' ? 4 : 7;
  level().diffs.slice(0, n).forEach((d) => G.found.add(d.id));
  G.score = n * 150; G.streak = 4; G.elapsed = 74; G.hints = 2;
  G.startedAt = performance.now() - G.elapsed * 1000;
  $('toast').classList.remove('show');
  $('clock').textContent = fmt(G.elapsed);
  if (kind === 'play') { G.lens = { on: true, panel: 1, x: 196, y: 372 }; }
  updateHud(); drawAll();
  if (kind === 'win') { G.mistakes = 1; levelComplete(); }
}
const shot = params.get('shot');
if (shot) stageShot(shot); else { startLevel(0); G.playing = false; showLevels(); }
updateHud(); drawAll();
requestAnimationFrame(loop);
