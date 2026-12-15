// scenes.js — five hand-painted picture pairs for Twinlight Atelier.
// Every scene is drawn from code on a 600x540 canvas. paint(ctx, applied)
// draws the Original when `applied` is empty and the Twin when it holds the
// level's difference ids; each difference is one small, findable change.
export const W = 600, H = 540;

// Deterministic rng so both panels share identical texture (stars, flowers…).
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const TAU = Math.PI * 2;
function circ(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function ell(c, x, y, rx, ry, fill) { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function rrect(c, x, y, w, h, r, fill) {
  c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
}
function poly(c, pts, fill) {
  c.fillStyle = fill; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function skyGrad(c, stops) {
  const g = c.createLinearGradient(0, 0, 0, H);
  for (const [at, col] of stops) g.addColorStop(at, col);
  rect(c, 0, 0, W, H, g);
}
function cloud(c, x, y, s, fill = 'rgba(255,250,240,.92)') {
  ell(c, x, y, 46 * s, 20 * s, fill); ell(c, x - 34 * s, y + 6 * s, 32 * s, 15 * s, fill);
  ell(c, x + 36 * s, y + 6 * s, 34 * s, 16 * s, fill); ell(c, x + 2 * s, y - 13 * s, 30 * s, 17 * s, fill);
}
function gull(c, x, y, s, col = '#3d4a5a') {
  c.strokeStyle = col; c.lineWidth = 3.2 * s; c.lineCap = 'round'; c.beginPath();
  c.moveTo(x - 16 * s, y); c.quadraticCurveTo(x - 6 * s, y - 9 * s, x, y);
  c.quadraticCurveTo(x + 6 * s, y - 9 * s, x + 16 * s, y); c.stroke();
}
function pine(c, x, y, s, body = '#2e6b4f', snow = false) {
  rect(c, x - 4 * s, y - 14 * s, 8 * s, 16 * s, '#6b4226');
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 11) * s, top = y - (96 - i * 26) * s;
    poly(c, [[x - w / 2, top + 34 * s], [x + w / 2, top + 34 * s], [x, top]], body);
    if (snow) poly(c, [[x - w / 4, top + 17 * s], [x + w / 4, top + 17 * s], [x, top]], '#f4f9ff');
  }
}
function house(c, x, y, w, h, wall, roof, litWindow) {
  rect(c, x, y - h, w, h, wall);
  poly(c, [[x - 7, y - h], [x + w + 7, y - h], [x + w / 2, y - h - 30]], roof);
  rrect(c, x + w / 2 - 10, y - 34, 20, 34, 8, '#5d3a1e');
  circ(c, x + w / 2 + 5, y - 17, 2.6, '#ffd98a');
  for (const wx of [x + 11, x + w - 27]) {
    rrect(c, wx, y - h + 16, 16, 20, 3, litWindow ? '#ffd35c' : '#33455c');
    line(c, wx + 8, y - h + 16, wx + 8, y - h + 36, 'rgba(90,55,25,.7)', 2);
  }
}
function lampPost(c, x, y, on) {
  line(c, x, y, x, y - 74, '#37424f', 5);
  line(c, x, y - 74, x + 16, y - 82, '#37424f', 4);
  if (on) { const g = c.createRadialGradient(x + 19, y - 80, 2, x + 19, y - 80, 34);
    g.addColorStop(0, 'rgba(255,214,110,.95)'); g.addColorStop(1, 'rgba(255,214,110,0)');
    circ(c, x + 19, y - 80, 34, g); }
  circ(c, x + 19, y - 80, 8, on ? '#ffd35c' : '#9fb2c4');
  poly(c, [[x + 9, y - 86], [x + 29, y - 86], [x + 19, y - 97]], '#37424f');
}
function cat(c, x, y, s, body = '#e8873a', tailUp = true) {
  ell(c, x, y, 26 * s, 15 * s, body); circ(c, x + 24 * s, y - 12 * s, 13 * s, body);
  poly(c, [[x + 15 * s, y - 20 * s], [x + 19 * s, y - 32 * s], [x + 25 * s, y - 21 * s]], body);
  poly(c, [[x + 27 * s, y - 21 * s], [x + 33 * s, y - 31 * s], [x + 35 * s, y - 18 * s]], body);
  circ(c, x + 28 * s, y - 13 * s, 2 * s, '#2b2118');
  c.strokeStyle = body; c.lineWidth = 7 * s; c.lineCap = 'round'; c.beginPath();
  c.moveTo(x - 24 * s, y - 2 * s);
  if (tailUp) c.quadraticCurveTo(x - 40 * s, y - 16 * s, x - 34 * s, y - 36 * s);
  else c.quadraticCurveTo(x - 42 * s, y + 8 * s, x - 52 * s, y + 10 * s);
  c.stroke();
  line(c, x + 6 * s, y - 14 * s, x + 6 * s, y - 4 * s, 'rgba(120,60,20,.55)', 4 * s);
  line(c, x - 6 * s, y - 14 * s, x - 6 * s, y - 4 * s, 'rgba(120,60,20,.55)', 4 * s);
}

/* ================= Level 1 — Harbor at Dusk ================= */
function paintHarbor(c, d) {
  skyGrad(c, [[0, '#3a4a7a'], [.45, '#c65f6e'], [.72, '#f2a65a'], [1, '#f7c873']]);
  const R = rng(11);
  for (let i = 0; i < 46; i++) circ(c, R() * W, R() * 170, 1.6, 'rgba(255,240,200,.75)');
  // setting sun (diff: ring of rays appears in the twin)
  if (d.has('sun-rays')) for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU;
    line(c, 300 + Math.cos(a) * 56, 268 + Math.sin(a) * 56, 300 + Math.cos(a) * 76, 268 + Math.sin(a) * 76, 'rgba(255,205,110,.9)', 6);
  }
  circ(c, 300, 268, 48, '#ffd35c'); circ(c, 300, 268, 40, '#ffe29a');
  cloud(c, 108, 82, 1, 'rgba(255,214,190,.9)'); cloud(c, 472, 64, .85, 'rgba(255,205,180,.9)');
  if (!d.has('cloud-puff')) cloud(c, 392, 128, .62, 'rgba(255,220,195,.85)');
  gull(c, 168, 138, 1); gull(c, 212, 112, .8);
  if (!d.has('gull')) gull(c, 448, 148, .95);
  // distant headland + lighthouse
  poly(c, [[0, 330], [150, 292], [248, 330]], '#4a4468');
  const stripe = d.has('lighthouse') ? '#1f7a72' : '#c94f5e';
  poly(c, [[86, 300], [118, 300], [112, 196], [92, 196]], '#fff3da');
  poly(c, [[89.5, 268], [114.5, 268], [113, 240], [91, 240]], stripe);
  poly(c, [[91.5, 222], [112.5, 222], [112, 200], [92, 200]], stripe);
  rect(c, 88, 182, 28, 16, '#37424f'); circ(c, 102, 190, 7, '#ffd35c');
  poly(c, [[84, 182], [120, 182], [102, 162]], '#37424f');
  const beam = c.createLinearGradient(110, 190, 300, 150);
  beam.addColorStop(0, 'rgba(255,220,130,.5)'); beam.addColorStop(1, 'rgba(255,220,130,0)');
  poly(c, [[110, 184], [300, 128], [300, 196], [110, 196]], beam);
  // sea
  const sea = c.createLinearGradient(0, 322, 0, H);
  sea.addColorStop(0, '#e8875a'); sea.addColorStop(.25, '#7a5a8c'); sea.addColorStop(1, '#2e3a66');
  rect(c, 0, 322, W, H - 322, sea);
  for (let i = 0; i < 34; i++) {
    const y = 336 + R() * 180, x = 236 + (R() - .5) * (60 + (y - 322) * .9), w = 14 + R() * 42;
    line(c, x, y, x + w, y, 'rgba(255,205,110,.55)', 3);
  }
  for (let i = 0; i < 26; i++) {
    const y = 334 + R() * 190, x = R() * W;
    line(c, x, y, x + 16 + R() * 26, y, 'rgba(220,230,255,.28)', 2.5);
  }
  // sailboats
  const boat = (x, y, s, sailCol) => {
    poly(c, [[x - 34 * s, y], [x + 38 * s, y], [x + 26 * s, y + 15 * s], [x - 22 * s, y + 15 * s]], '#5d3a1e');
    line(c, x, y, x, y - 66 * s, '#4a2c14', 4 * s);
    poly(c, [[x + 3 * s, y - 64 * s], [x + 3 * s, y - 6 * s], [x + 34 * s, y - 6 * s]], sailCol);
    poly(c, [[x - 3 * s, y - 58 * s], [x - 3 * s, y - 6 * s], [x - 26 * s, y - 6 * s]], '#fff3da');
    ell(c, x, y + 22 * s, 40 * s, 5 * s, 'rgba(20,25,60,.35)');
  };
  boat(196, 392, 1, d.has('sail') ? '#1f7a72' : '#c94f5e');
  boat(452, 362, .78, '#f2a65a');
  if (!d.has('small-boat')) boat(352, 424, .58, '#7fb3d9');
  // pier with houses, lamps, crates, cat
  rect(c, 0, 470, W, 70, '#4a3550'); rect(c, 0, 462, W, 12, '#6b4a63');
  for (let x = 8; x < W; x += 46) rect(c, x, 486, 7, 54, 'rgba(0,0,0,.22)');
  house(c, 24, 466, 74, 62, '#e8b4a0', '#7a3b4f', true);
  house(c, 116, 466, 66, 50, '#a8c8b8', '#3d5a52', false);
  house(c, 486, 466, 80, 68, '#f2d492', '#8a5a33', true);
  lampPost(c, 222, 468, true);
  lampPost(c, 404, 468, !d.has('lamp'));
  for (const [x, y] of [[300, 446], [330, 446], [315, 420]]) {
    rect(c, x, y, 28, 24, '#a9763f'); rect(c, x, y, 28, 5, '#8a5a33');
    line(c, x, y + 24, x + 28, y, 'rgba(90,55,25,.6)', 2.5);
  }
  cat(c, 262, 452, .8, '#e8873a', true);
}

/* ================= Level 2 — Market Morning ================= */
function paintMarket(c, d) {
  skyGrad(c, [[0, '#8fd0e8'], [.55, '#cdeef2'], [1, '#fdf3d0']]);
  circ(c, 84, 76, 34, '#ffd35c'); circ(c, 84, 76, 27, '#ffe9a8');
  cloud(c, 300, 70, .9); cloud(c, 500, 104, .75);
  // clock tower (diff: hands move)
  rect(c, 470, 150, 72, 250, '#e8c9a0'); rect(c, 470, 150, 72, 14, '#c9a06a');
  poly(c, [[458, 152], [554, 152], [506, 92]], '#c94f5e');
  circ(c, 506, 196, 27, '#fff8ec'); c.strokeStyle = '#8a5a33'; c.lineWidth = 4;
  c.beginPath(); c.arc(506, 196, 27, 0, TAU); c.stroke();
  const hourA = d.has('clock') ? -0.5 : -2.2, minA = d.has('clock') ? 2.6 : 0.4;
  line(c, 506, 196, 506 + Math.sin(hourA) * 14, 196 - Math.cos(hourA) * 14, '#4a2c14', 5);
  line(c, 506, 196, 506 + Math.sin(minA) * 20, 196 - Math.cos(minA) * 20, '#4a2c14', 3.5);
  circ(c, 506, 196, 3.5, '#c94f5e');
  rrect(c, 492, 330, 28, 70, 13, '#5d3a1e');
  // rooftops behind
  house(c, 16, 402, 92, 96, '#f2d492', '#b4552d', false);
  house(c, 356, 402, 84, 82, '#e8b4a0', '#7a3b4f', false);
  // bunting (diff: one flag vanishes)
  const flagCols = ['#c94f5e', '#e9a13b', '#1f7a72', '#7fb3d9', '#e8873a'];
  c.strokeStyle = 'rgba(90,55,25,.75)'; c.lineWidth = 2.5; c.beginPath();
  c.moveTo(20, 196); c.quadraticCurveTo(240, 258, 462, 200); c.stroke();
  for (let i = 0; i < 11; i++) {
    if (d.has('flag') && i === 5) continue;
    const t = i / 10, x = 20 + 442 * t, y = 196 + (200 - 196) * t + Math.sin(t * Math.PI) * 34;
    poly(c, [[x - 11, y], [x + 11, y], [x, y + 24]], flagCols[i % 5]);
  }
  // ground
  rect(c, 0, 400, W, 140, '#d9b77c');
  const R = rng(23);
  for (let i = 0; i < 60; i++) ell(c, R() * W, 412 + R() * 118, 13 + R() * 16, 4.5, 'rgba(160,120,70,.35)');
  // stalls
  const stall = (x, awnA, awnB, goods) => {
    rect(c, x, 356, 150, 84, '#8a5a33'); rect(c, x, 356, 150, 10, '#6b4226');
    line(c, x + 8, 356, x + 8, 282, '#6b4226', 6); line(c, x + 142, 356, x + 142, 282, '#6b4226', 6);
    for (let i = 0; i < 6; i++) poly(c, [[x - 8 + i * 27.7, 300], [x + 19.7 + i * 27.7, 300],
      [x + 12 + i * 27.7, 262], [x - 1 + i * 27.7, 262]], i % 2 ? awnB : awnA);
    for (let i = 0; i < 6; i++) ell(c, x + 5.8 + i * 27.7, 301, 13.8, 7, i % 2 ? awnB : awnA);
    goods(x);
  };
  stall(36, d.has('awning') ? '#1f7a72' : '#c94f5e', '#fff3da', (x) => {
    for (let i = 0; i < 3; i++) {
      rect(c, x + 12 + i * 46, 322, 40, 30, '#a9763f');
      const cols = [['#e23b3b', '#f26d5b'], ['#f28c28', '#ffb347'], ['#7bc950', '#a8d95a']][i];
      for (let j = 0; j < 6; j++) circ(c, x + 20 + i * 46 + (j % 3) * 13, 320 - Math.floor(j / 3) * 11, 8, cols[j % 2]);
    }
  });
  stall(226, '#e9a13b', '#fff3da', (x) => {
    for (let i = 0; i < 4; i++) { // flower buckets
      poly(c, [[x + 14 + i * 36, 352], [x + 40 + i * 36, 352], [x + 36 + i * 36, 322], [x + 18 + i * 36, 322]], '#7a8a99');
      const fc = ['#e86a92', '#ffd35c', '#b388eb', '#f26d5b'][i];
      for (let j = 0; j < 5; j++) circ(c, x + 20 + i * 36 + (j % 3) * 8, 314 - Math.floor(j / 3) * 10, 6.5, fc);
    }
  });
  // bicycle + cat + balloon (diffs)
  const bx = 448, by = 486;
  for (const wx of [bx - 34, bx + 36]) { c.strokeStyle = '#37424f'; c.lineWidth = 4;
    c.beginPath(); c.arc(wx, by, 21, 0, TAU); c.stroke(); circ(c, wx, by, 3.5, '#37424f'); }
  line(c, bx - 34, by, bx - 4, by - 30, '#c94f5e', 4.5); line(c, bx - 4, by - 30, bx + 36, by, '#c94f5e', 4.5);
  line(c, bx - 4, by - 30, bx + 2, by, '#c94f5e', 4.5); line(c, bx + 2, by, bx - 34, by, '#c94f5e', 4.5);
  line(c, bx - 12, by - 36, bx + 4, by - 36, '#5d3a1e', 6);
  if (!d.has('cat')) cat(c, 150, 486, .95, '#5a5a6e', true);
  if (d.has('balloon')) {
    ell(c, 120, 150, 26, 32, '#e23b3b'); ell(c, 111, 138, 8, 13, 'rgba(255,255,255,.55)');
    poly(c, [[114, 180], [126, 180], [120, 190]], '#b92c2c');
    c.strokeStyle = 'rgba(90,55,25,.8)'; c.lineWidth = 2; c.beginPath();
    c.moveTo(120, 190); c.quadraticCurveTo(132, 226, 118, 258); c.stroke();
  }
  // bread stall right edge + sacks
  if (d.has('basket')) { poly(c, [[bx + 22, by - 34], [bx + 52, by - 34], [bx + 47, by - 12], [bx + 27, by - 12]], '#a9763f');
    for (let i = 0; i < 3; i++) circ(c, bx + 30 + i * 8, by - 38, 6, '#e86a92'); }
  for (const [x, col] of (d.has('sack') ? [[524, '#c9a06a']] : [[524, '#c9a06a'], [560, '#b98d54']])) {
    ell(c, x, 470, 24, 30, col); rect(c, x - 13, 436, 26, 10, '#8a5a33');
  }
}

/* ================= Level 3 — Garden Tea Party ================= */
function paintGarden(c, d) {
  skyGrad(c, [[0, '#a8dcf0'], [.6, '#dff3e2'], [1, '#fdf6d8']]);
  circ(c, 528, 70, 32, '#ffd35c'); circ(c, 528, 70, 25, '#ffe9a8');
  cloud(c, 150, 66, .9); if (!d.has('cloud')) cloud(c, 380, 96, .7);
  // rolling lawn + path
  ell(c, 90, 560, 420, 190, '#7bc950'); ell(c, 540, 575, 420, 200, '#68b843');
  rect(c, 0, 452, W, 88, '#5da83c');
  const R = rng(37);
  for (let i = 0; i < 90; i++) {
    const x = R() * W, y = 400 + R() * 132;
    line(c, x, y, x + 2, y - 9, 'rgba(40,110,40,.5)', 2.2);
  }
  // picket fence
  for (let x = 6; x < W; x += 34) {
    poly(c, [[x, 392], [x + 18, 392], [x + 18, 336], [x + 9, 324], [x, 336]], '#fff6e3');
  }
  rect(c, 0, 348, W, 7, '#e8dcc0'); rect(c, 0, 374, W, 7, '#e8dcc0');
  // big tree with birdhouse (diff: roof color)
  poly(c, [[86, 452], [118, 452], [106, 300], [96, 300]], '#7a4a26');
  line(c, 100, 330, 52, 268, '#7a4a26', 13); line(c, 102, 318, 162, 256, '#7a4a26', 12);
  for (const [x, y, r, col] of [[70, 238, 58, '#3e8e4f'], [140, 216, 66, '#4aa35c'], [105, 168, 62, '#57b06a'],
      [176, 262, 44, '#3e8e4f'], [40, 292, 42, '#4aa35c']]) circ(c, x, y, r, col);
  for (let i = 0; i < 16; i++) circ(c, 45 + R() * 150, 140 + R() * 150, 5, '#e23b3b'); // apples
  rect(c, 196, 300, 40, 44, '#e9a13b');
  poly(c, [[190, 302], [242, 302], [216, 272]], d.has('birdhouse') ? '#1f7a72' : '#c94f5e');
  circ(c, 216, 318, 9, '#4a2c14'); line(c, 216, 332, 216, 344, '#8a5a33', 5);
  circ(c, 216, 306, 7, '#7fb3d9'); poly(c, [[222, 306], [231, 309], [222, 312]], '#e9a13b'); // bird
  // tea table
  ell(c, 368, 478, 150, 20, 'rgba(40,90,30,.35)');
  rect(c, 356, 404, 12, 66, '#8a5a33'); rect(c, 404, 404, 12, 66, '#8a5a33');
  ell(c, 386, 402, 132, 26, '#fff8ec'); ell(c, 386, 396, 132, 26, '#ffffff');
  c.strokeStyle = '#e86a92'; c.lineWidth = 3; c.beginPath(); c.ellipse(386, 396, 118, 21, 0, 0, TAU); c.stroke();
  // teapot (diff: color)
  const pot = d.has('teapot') ? '#7fb3d9' : '#e86a92';
  ell(c, 322, 372, 34, 26, pot); circ(c, 322, 348, 9, pot); circ(c, 322, 340, 5, '#ffd35c');
  poly(c, [[292, 366], [268, 350], [290, 382]], pot);
  c.strokeStyle = pot; c.lineWidth = 8; c.beginPath(); c.arc(360, 370, 16, -1.2, 1.2); c.stroke();
  for (const [x, y] of [[312, 366], [330, 378], [322, 358]]) circ(c, x, y, 4, 'rgba(255,255,255,.8)');
  // cake stand (diff: cherry on top)
  rect(c, 428, 384, 8, 16, '#b9c6d4'); ell(c, 432, 384, 42, 9, '#dfe9f2');
  rrect(c, 402, 352, 60, 30, 6, '#f7c8d8'); rrect(c, 402, 352, 60, 11, 6, '#fff0f5');
  for (let i = 0; i < 5; i++) circ(c, 410 + i * 12, 366, 4.5, '#e23b3b');
  if (!d.has('cherry')) { circ(c, 432, 344, 8, '#c2183f'); line(c, 432, 338, 440, 328, '#3e8e4f', 3); }
  // cups
  for (const x of [282, 478]) {
    poly(c, [[x - 15, 392], [x + 15, 392], [x + 11, 408], [x - 11, 408]], '#fff');
    ell(c, x, 392, 15, 4.5, '#b46a35');
    c.strokeStyle = '#d9d9d9'; c.lineWidth = 3.5; c.beginPath(); c.arc(x + 19, 400, 7, -1.2, 1.2); c.stroke();
  }
  // flower beds (diff: one patch changes color)
  const bed = (x0, cols) => {
    for (let i = 0; i < 26; i++) {
      const x = x0 + R() * 120, y = 470 + R() * 52;
      line(c, x, y + 12, x, y, '#2e7a3a', 2.5);
      circ(c, x, y, 6, cols[i % cols.length]); circ(c, x, y, 2.4, '#ffd35c');
    }
  };
  bed(18, ['#e86a92', '#f26d5b', '#ffd35c']);
  bed(452, d.has('flowers') ? ['#7fb3d9', '#b388eb', '#ffffff'] : ['#e86a92', '#f26d5b', '#ffd35c']);
  // butterflies (diff: one changes color), watering can, mushroom (diff: appears)
  const butterfly = (x, y, col) => {
    ell(c, x - 11, y - 6, 12, 8, col); ell(c, x + 11, y - 6, 12, 8, col);
    ell(c, x - 9, y + 7, 9, 6, col); ell(c, x + 9, y + 7, 9, 6, col);
    ell(c, x, y, 3.4, 11, '#4a2c14');
  };
  butterfly(262, 238, d.has('butterfly') ? '#e8873a' : '#7fb3d9');
  butterfly(486, 196, '#e86a92');
  poly(c, [[520, 452], [560, 452], [554, 416], [526, 416]], '#1f7a72');
  line(c, 526, 428, 498, 408, '#1f7a72', 9); circ(c, 494, 404, 9, '#17635c');
  c.strokeStyle = '#1f7a72'; c.lineWidth = 7; c.beginPath(); c.arc(562, 434, 15, -1.3, 1.3); c.stroke();
  if (d.has('mushroom')) {
    rect(c, 150, 478, 14, 22, '#fff3da');
    c.fillStyle = '#c94f5e'; c.beginPath(); c.arc(157, 480, 26, Math.PI, 0); c.fill();
    for (const [x, y] of [[144, 468], [162, 460], [172, 472]]) circ(c, x, y, 4.5, '#fff');
  }
}

/* ================= Level 4 — Snowy Mountain Cabin ================= */
function paintCabin(c, d) {
  skyGrad(c, [[0, '#1d2a52'], [.55, '#3d4a7a'], [1, '#7a86b8']]);
  const R = rng(41);
  for (let i = 0; i < 110; i++) circ(c, R() * W, R() * 300, R() * 1.8 + .7, 'rgba(255,255,255,.85)');
  // moon (diff: crescent vs full)
  circ(c, 510, 82, 34, '#fdf6d8'); circ(c, 498, 72, 6, 'rgba(200,190,150,.6)'); circ(c, 522, 94, 4.5, 'rgba(200,190,150,.6)');
  if (d.has('moon')) circ(c, 528, 70, 30, '#26335e');
  // mountains
  poly(c, [[-20, 360], [140, 150], [300, 360]], '#54628f');
  poly(c, [[108, 196], [140, 150], [174, 198], [156, 186], [140, 202], [124, 186]], '#f4f9ff');
  poly(c, [[240, 360], [430, 180], [620, 360]], '#46557f');
  poly(c, [[396, 222], [430, 180], [466, 224], [448, 212], [430, 228], [414, 212]], '#f4f9ff');
  // snow field + frozen pond
  rect(c, 0, 352, W, 188, '#eaf2fb'); ell(c, 120, 380, 260, 44, '#f7fbff'); ell(c, 520, 396, 240, 40, '#f7fbff');
  ell(c, 452, 478, 118, 34, '#b9d9ef'); ell(c, 452, 472, 104, 27, '#d6ecfa');
  line(c, 392, 478, 452, 466, 'rgba(255,255,255,.8)', 3); line(c, 452, 488, 516, 476, 'rgba(255,255,255,.7)', 3);
  // pines (diff: star on the tall pine)
  pine(c, 52, 428, 1.15, '#24503e', true); pine(c, 112, 448, .9, '#2e6b4f', true);
  pine(c, 556, 440, 1.05, '#24503e', true); pine(c, 500, 420, .75, '#2e6b4f', true);
  if (d.has('tree-star')) {
    c.fillStyle = '#ffd35c'; c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 7 : 16;
      const x = 52 + Math.cos(a) * r, y = 306 + Math.sin(a) * r;
      i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.closePath(); c.fill();
  }
  // cabin
  rect(c, 196, 356, 190, 112, '#7a4a26');
  for (let y = 368; y < 468; y += 16) line(c, 196, y, 386, y, 'rgba(60,35,15,.55)', 3);
  poly(c, [[176, 360], [406, 360], [291, 282]], '#5d3a1e');
  poly(c, [[176, 360], [406, 360], [291, 282]], 'rgba(0,0,0,0)');
  c.strokeStyle = '#f4f9ff'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath();
  c.moveTo(184, 356); c.lineTo(291, 286); c.lineTo(398, 356); c.stroke();
  rect(c, 338, 292, 26, 44, '#8a5a4a'); rect(c, 334, 286, 34, 10, '#f4f9ff');
  // chimney smoke (diff: extra ring)
  const rings = d.has('smoke') ? 4 : 3;
  for (let i = 0; i < rings; i++) circ(c, 352 + i * 13, 268 - i * 24, 11 + i * 5, 'rgba(240,246,255,.75)');
  rrect(c, 272, 398, 40, 70, 16, '#4a2c14'); circ(c, 302, 434, 3.5, '#ffd35c');
  circ(c, 292, 388, 15, '#2e6b4f'); circ(c, 292, 388, 9, '#7a4a26');
  for (let i = 0; i < 7; i++) circ(c, 292 + Math.cos(i) * 12, 388 + Math.sin(i) * 12, 3, '#e23b3b'); // wreath
  for (const wx of [216, 330]) {
    rrect(c, wx, 386, 34, 34, 4, d.has('window') && wx === 330 ? '#33455c' : '#ffd35c');
    line(c, wx + 17, 386, wx + 17, 420, '#5d3a1e', 3); line(c, wx, 403, wx + 34, 403, '#5d3a1e', 3);
    rect(c, wx - 3, 418, 40, 7, '#f4f9ff');
  }
  // icicles (diff: they appear)
  if (d.has('icicles')) for (let i = 0; i < 6; i++)
    poly(c, [[206 + i * 30, 362], [218 + i * 30, 362], [212 + i * 30, 388]], 'rgba(190,225,250,.95)');
  // snowman (diff: scarf color)
  circ(c, 140, 482, 34, '#ffffff'); circ(c, 140, 428, 24, '#ffffff'); circ(c, 140, 388, 17, '#ffffff');
  circ(c, 134, 384, 2.6, '#2b2118'); circ(c, 147, 384, 2.6, '#2b2118');
  poly(c, [[140, 388], [140, 394], [162, 391]], '#f28c28');
  const scarf = d.has('scarf') ? '#1f7a72' : '#c94f5e';
  rrect(c, 122, 400, 37, 11, 5, scarf); rrect(c, 148, 408, 11, 30, 4, scarf);
  line(c, 118, 428, 88, 404, '#6b4226', 5); line(c, 162, 428, 192, 410, '#6b4226', 5);
  circ(c, 140, 428, 3.4, '#2b2118'); circ(c, 140, 444, 3.4, '#2b2118');
  // sled (diff: color)
  const sled = d.has('sled') ? '#7fb3d9' : '#c94f5e';
  rrect(c, 408, 404, 74, 10, 5, sled);
  for (let i = 0; i < 4; i++) rect(c, 416 + i * 17, 392, 8, 14, sled);
  c.strokeStyle = '#8a5a33'; c.lineWidth = 5; c.beginPath();
  c.moveTo(404, 424); c.lineTo(492, 424); c.quadraticCurveTo(508, 424, 504, 408); c.stroke();
  // falling snow
  for (let i = 0; i < 70; i++) circ(c, R() * W, R() * H, 2.2, 'rgba(255,255,255,.8)');
}

/* ================= Level 5 — Desert Oasis Caravan ================= */
function paintOasis(c, d) {
  skyGrad(c, [[0, '#7ec8e8'], [.5, '#cdeef2'], [.78, '#fdeec9'], [1, '#f7d492']]);
  // sun with rays (diff: rays vanish)
  if (!d.has('sun')) for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU;
    line(c, 96 + Math.cos(a) * 46, 88 + Math.sin(a) * 46, 96 + Math.cos(a) * 64, 88 + Math.sin(a) * 64, 'rgba(249,178,51,.9)', 6);
  }
  circ(c, 96, 88, 38, '#ffd35c'); circ(c, 96, 88, 30, '#ffe9a8');
  cloud(c, 330, 76, .85); cloud(c, 512, 128, .65);
  gull(c, 252, 140, .9, '#7a5a35'); if (!d.has('bird')) gull(c, 300, 116, .7, '#7a5a35');
  // dunes
  ell(c, 60, 470, 420, 170, '#f2c879'); ell(c, 560, 490, 430, 190, '#eab45e');
  rect(c, 0, 446, W, 94, '#e8ac52');
  const R = rng(53);
  for (let i = 0; i < 40; i++) {
    const y = 380 + R() * 140, x = R() * W;
    c.strokeStyle = 'rgba(190,130,55,.4)'; c.lineWidth = 2.5; c.beginPath();
    c.moveTo(x, y); c.quadraticCurveTo(x + 26, y - 7, x + 54, y); c.stroke();
  }
  // oasis pool
  ell(c, 128, 472, 112, 36, '#3aa6a0'); ell(c, 128, 466, 96, 28, '#5fc4bc');
  ell(c, 96, 462, 34, 7, 'rgba(255,255,255,.55)');
  for (const x of [36, 52, 206, 222]) { // reeds
    line(c, x, 478, x - 4, 428, '#2e7a3a', 4); ell(c, x - 5, 422, 5, 12, '#8a5a33');
  }
  // palms (diff: coconuts on the tall palm)
  const palm = (x, y, s, coconuts) => {
    c.strokeStyle = '#8a5a33'; c.lineWidth = 13 * s; c.lineCap = 'round'; c.beginPath();
    c.moveTo(x, y); c.quadraticCurveTo(x + 14 * s, y - 90 * s, x + 34 * s, y - 150 * s); c.stroke();
    const tx = x + 34 * s, ty = y - 150 * s;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.08 + i * 0.14);
      c.strokeStyle = i % 2 ? '#2e8e4f' : '#3aa35c'; c.lineWidth = 7 * s; c.beginPath();
      c.moveTo(tx, ty);
      c.quadraticCurveTo(tx + Math.cos(a) * 62 * s, ty - Math.sin(a) * 52 * s,
        tx + Math.cos(a) * 92 * s, ty - Math.sin(a) * 30 * s + 34 * s);
      c.stroke();
    }
    if (coconuts) for (const [dx, dy] of [[-10, 12], [8, 16], [0, 26]]) circ(c, tx + dx * s, ty + dy * s, 9 * s, '#6b4226');
  };
  palm(196, 486, 1.05, !d.has('coconuts'));
  palm(64, 452, .72, true);
  // tent (diff: stripe color)
  poly(c, [[330, 452], [478, 452], [404, 322]], '#f2e2c4');
  poly(c, [[330, 452], [404, 322], [404, 452]], 'rgba(200,160,105,.45)');
  const stripe = d.has('tent') ? '#1f7a72' : '#c94f5e';
  poly(c, [[362, 398], [446, 398], [430, 370], [378, 370]], stripe);
  poly(c, [[384, 452], [424, 452], [404, 398]], '#4a2c14');
  line(c, 404, 322, 404, 296, '#8a5a33', 4);
  poly(c, [[404, 296], [404, 314], [430, 305]], '#e9a13b');
  line(c, 330, 452, 300, 478, 'rgba(90,55,25,.7)', 2.5); line(c, 478, 452, 508, 478, 'rgba(90,55,25,.7)', 2.5);
  // rug (diff: center diamond color)
  poly(c, [[356, 492], [456, 492], [476, 522], [336, 522]], '#a63d50');
  poly(c, [[368, 496], [444, 496], [458, 518], [354, 518]], '#e8873a');
  poly(c, [[406, 497], [428, 507], [406, 517], [384, 507]], d.has('rug') ? '#1f7a72' : '#ffd35c');
  // camel (diff: saddle blanket color)
  const cx = 498, cy = 420;
  ell(c, cx, cy, 52, 30, '#d9a45e');
  ell(c, cx - 16, cy - 30, 24, 20, '#d9a45e'); ell(c, cx + 20, cy - 28, 20, 17, '#d9a45e');
  rrect(c, cx - 30, cy - 52, 58, 26, 8, d.has('saddle') ? '#7fb3d9' : '#c94f5e');
  for (let i = 0; i < 4; i++) circ(c, cx - 20 + i * 15, cy - 39, 4, '#ffd35c');
  c.strokeStyle = '#d9a45e'; c.lineWidth = 17; c.lineCap = 'round'; c.beginPath();
  c.moveTo(cx + 44, cy - 14); c.quadraticCurveTo(cx + 66, cy - 44, cx + 62, cy - 78); c.stroke();
  ell(c, cx + 66, cy - 84, 19, 12, '#d9a45e'); circ(c, cx + 72, cy - 88, 2.8, '#2b2118');
  poly(c, [[cx + 52, cy - 94], [cx + 58, cy - 106], [cx + 63, cy - 93]], '#c98f45');
  for (const lx of [cx - 36, cx - 18, cx + 26, cx + 42]) {
    line(c, lx, cy + 22, lx, cy + 72, '#c98f45', 11);
    ell(c, lx + 3, cy + 74, 10, 5, '#b97f3a');
  }
  c.strokeStyle = '#c98f45'; c.lineWidth = 6; c.beginPath();
  c.moveTo(cx - 50, cy - 8); c.quadraticCurveTo(cx - 66, cy + 22, cx - 58, cy + 48); c.stroke();
  // cactus (diff: flower) + clay pots (diff: one pot missing)
  rrect(c, 268, 408, 26, 84, 13, '#2e8e4f');
  rrect(c, 240, 430, 18, 44, 9, '#2e8e4f'); rrect(c, 240, 462, 34, 16, 8, '#2e8e4f');
  rrect(c, 302, 420, 18, 40, 9, '#35995a'); rrect(c, 290, 450, 30, 16, 8, '#35995a');
  if (d.has('cactus-flower')) for (let i = 0; i < 6; i++)
    circ(c, 281 + Math.cos(i * TAU / 6) * 9, 402 + Math.sin(i * TAU / 6) * 9, 7, '#e86a92');
  const pot = (x, y, s) => {
    poly(c, [[x - 16 * s, y], [x + 16 * s, y], [x + 11 * s, y + 34 * s], [x - 11 * s, y + 34 * s]], '#b4552d');
    rect(c, x - 18 * s, y - 8 * s, 36 * s, 9 * s, '#8a3d1e');
  };
  pot(318, 486, 1); pot(486, 492, .85);
}

export const LEVELS = [
  { id: 'harbor', name: 'Harbor at Dusk', paint: paintHarbor, diffs: [
    { id: 'sun-rays', x: 300, y: 268, r: 62, label: 'The sun grew rays' },
    { id: 'cloud-puff', x: 392, y: 128, r: 44, label: 'A small cloud drifted away' },
    { id: 'gull', x: 448, y: 148, r: 34, label: 'One gull flew off' },
    { id: 'lighthouse', x: 102, y: 248, r: 42, label: 'The lighthouse stripes changed color' },
    { id: 'sail', x: 208, y: 362, r: 44, label: 'The big sail changed color' },
    { id: 'small-boat', x: 352, y: 406, r: 42, label: 'The little boat sailed away' },
    { id: 'lamp', x: 423, y: 388, r: 36, label: 'A pier lamp went out' },
  ]},
  { id: 'market', name: 'Market Morning', paint: paintMarket, diffs: [
    { id: 'clock', x: 506, y: 196, r: 38, label: 'The tower clock tells a new time' },
    { id: 'flag', x: 241, y: 238, r: 36, label: 'A bunting flag is missing' },
    { id: 'awning', x: 111, y: 282, r: 52, label: 'The fruit stall awning changed color' },
    { id: 'cat', x: 150, y: 478, r: 42, label: 'The market cat wandered off' },
    { id: 'balloon', x: 120, y: 152, r: 44, label: 'A red balloon floated in' },
    { id: 'basket', x: 485, y: 456, r: 40, label: 'The bicycle gained a flower basket' },
    { id: 'sack', x: 560, y: 466, r: 38, label: 'A grain sack is missing' },
  ]},
  { id: 'garden', name: 'Garden Tea Party', paint: paintGarden, diffs: [
    { id: 'cloud', x: 380, y: 96, r: 46, label: 'A cloud floated away' },
    { id: 'birdhouse', x: 216, y: 300, r: 42, label: 'The birdhouse roof changed color' },
    { id: 'teapot', x: 322, y: 368, r: 46, label: 'The teapot changed color' },
    { id: 'cherry', x: 432, y: 344, r: 34, label: 'The cherry on the cake is gone' },
    { id: 'flowers', x: 512, y: 494, r: 52, label: 'The flower bed changed color' },
    { id: 'butterfly', x: 262, y: 238, r: 36, label: 'A butterfly changed color' },
    { id: 'mushroom', x: 157, y: 476, r: 40, label: 'A toadstool popped up' },
  ]},
  { id: 'cabin', name: 'Snowy Mountain Cabin', paint: paintCabin, diffs: [
    { id: 'moon', x: 510, y: 82, r: 46, label: 'The moon became a crescent' },
    { id: 'tree-star', x: 52, y: 306, r: 38, label: 'A star appeared on the pine' },
    { id: 'smoke', x: 388, y: 208, r: 44, label: 'The chimney puffed an extra ring' },
    { id: 'window', x: 347, y: 403, r: 36, label: 'A cabin window went dark' },
    { id: 'icicles', x: 281, y: 374, r: 48, label: 'Icicles grew along the roof' },
    { id: 'scarf', x: 140, y: 412, r: 40, label: "The snowman's scarf changed color" },
    { id: 'sled', x: 445, y: 406, r: 46, label: 'The sled changed color' },
  ]},
  { id: 'oasis', name: 'Desert Oasis Caravan', paint: paintOasis, diffs: [
    { id: 'sun', x: 96, y: 88, r: 58, label: 'The sun lost its rays' },
    { id: 'bird', x: 300, y: 116, r: 34, label: 'A bird flew away' },
    { id: 'coconuts', x: 232, y: 340, r: 42, label: 'The coconuts fell from the palm' },
    { id: 'tent', x: 404, y: 384, r: 48, label: 'The tent stripe changed color' },
    { id: 'rug', x: 406, y: 507, r: 40, label: 'The rug diamond changed color' },
    { id: 'saddle', x: 497, y: 381, r: 44, label: "The camel's blanket changed color" },
    { id: 'cactus-flower', x: 281, y: 402, r: 36, label: 'The cactus bloomed' },
  ]},
];
