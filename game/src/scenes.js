// scenes.js — five hand-painted-by-code picture plates. Each painter draws the same
// scene twice; the right-hand plate is handed a set of mutation ids (`has`) and each
// difference in the scene's list is one small, fair change: a colour swapped, an
// object gone, a hand moved, a number altered. Decorative scatter is seeded, so the
// two plates are identical except for the listed differences.

import { rng, skyGrad, rr, circ, ell, poly, line, curve, ring, star, cloud, bird, gear, glow, text, scatterStars, grain, vignette } from './paint.js';

export const PANEL_W = 600;
export const PANEL_H = 560;

/* ------------------------------------------------------------------ station */
function paintStation(c, w, h, has, t) {
  skyGrad(c, w, h, [[0, '#7fb2dd'], [0.42, '#c9d9e8'], [0.66, '#f6cf9a'], [1, '#e8a56b']]);
  glow(c, 88, 88, 120, 'rgba(255,214,140,0.55)');
  circ(c, 88, 88, 34, '#ffe3a3');
  circ(c, 88, 88, 27, '#fff3c4');
  cloud(c, 210, 66, 1.0, 'rgba(255,250,240,0.92)');
  cloud(c, 352, 44, 0.72, 'rgba(255,250,240,0.85)');
  cloud(c, 540, 150, 0.8, 'rgba(255,244,226,0.8)');
  // bunting across the top
  const flagCols = ['#c94f4f', '#e9a13b', '#4f7ec9', '#5da65d', '#9b59b6'];
  curve(c, -10, 18, 300, 74, 610, 14, 'rgba(70,50,60,0.55)', 2);
  for (let i = 0; i < 15; i++) {
    const x = 14 + i * 40, y = 24 + Math.sin((i / 14) * Math.PI) * 26;
    poly(c, [[x, y], [x + 22, y + 2], [x + 11, y + 24]], flagCols[i % 5]);
  }
  // birds — one of the flock is a difference
  bird(c, 150, 118, 1.1, '#3d4a63', t * 6);
  bird(c, 196, 96, 0.9, '#3d4a63', t * 6 + 1.4);
  bird(c, 238, 128, 0.8, '#54627e', t * 6 + 2.6);
  if (!has('bird')) bird(c, 112, 150, 1.0, '#3d4a63', t * 6 + 0.7);
  bird(c, 300, 150, 0.7, '#54627e', t * 6 + 3.4);
  // distant rooftops
  poly(c, [[0, 268], [0, 214], [52, 188], [104, 214], [104, 268]], '#8a7a96');
  poly(c, [[96, 268], [96, 226], [150, 202], [204, 226], [204, 268]], '#7a6a8c');
  poly(c, [[196, 268], [196, 232], [244, 212], [292, 232], [292, 268]], '#8a7a96');
  for (let i = 0; i < 12; i++) {
    const r = rng(40 + i);
    rr(c, 18 + (i % 6) * 44, 224 + Math.floor(i / 6) * 22, 11, 14, 2);
    c.fillStyle = r() > 0.4 ? '#ffd98a' : '#5d5470'; c.fill();
  }
  // clock tower
  c.fillStyle = '#a4553f'; c.fillRect(428, 150, 96, 300);
  c.fillStyle = '#93482f'; c.fillRect(428, 150, 18, 300);
  poly(c, [[416, 152], [476, 84], [536, 152]], '#4a5d7e');
  line(c, 476, 84, 476, 58, '#3a4a66', 4);
  poly(c, [[476, 58], [500, 64], [476, 72]], '#c94f4f');
  for (let y = 250; y < 430; y += 46) {
    rr(c, 458, y, 36, 34, 14); c.fillStyle = '#ffe9b8'; c.fill();
    line(c, 476, y, 476, y + 34, '#8a5a3a', 3);
  }
  circ(c, 476, 196, 40, '#f7ecd2');
  ring(c, 476, 196, 40, '#6b4a2f', 6);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circ(c, 476 + Math.cos(a) * 31, 196 + Math.sin(a) * 31, i % 3 === 0 ? 3.4 : 1.8, '#6b4a2f');
  }
  const hourA = has('clock') ? -0.5 : -2.25;   // ten past vs twenty to
  const minA = has('clock') ? 0.55 : 2.6;
  line(c, 476, 196, 476 + Math.cos(hourA) * 20, 196 + Math.sin(hourA) * 20, '#43301e', 5);
  line(c, 476, 196, 476 + Math.cos(minA) * 29, 196 + Math.sin(minA) * 29, '#43301e', 3.5);
  circ(c, 476, 196, 4.5, '#c94f4f');
  gear(c, 552, 300, 26, 9, '#b08a4f', t * 0.25, '#e8c9a0');
  gear(c, 552, 356, 17, 8, '#8a6a3d', -t * 0.4, '#e8c9a0');
  // hanging platform sign
  line(c, 84, 150, 84, 190, '#4a3a30', 4);
  line(c, 196, 150, 196, 190, '#4a3a30', 4);
  rr(c, 58, 190, 164, 48, 8); c.fillStyle = '#2f4a5e'; c.fill();
  rr(c, 64, 196, 152, 36, 6); c.fillStyle = '#f4e8cf'; c.fill();
  text(c, has('sign') ? 'PLATFORM 7' : 'PLATFORM 9', 140, 215, 24, '#2f4a5e');
  // canopy with a scalloped valance
  poly(c, [[0, 292], [600, 262], [600, 288], [0, 320]], '#5d6e8a');
  for (let x = 8; x < 600; x += 34) {
    const yy = 320 - (x / 600) * 32;
    ell(c, x, yy, 17, 9, '#47566e');
  }
  poly(c, [[0, 320], [600, 288], [600, 296], [0, 328]], '#47566e');
  for (let x = 30; x < 600; x += 68) line(c, x, 316 - (x / 600) * 32, x + 26, 288 - (x / 600) * 28, 'rgba(255,255,255,0.16)', 5);
  for (const x of [26, 392, 566]) {
    c.fillStyle = '#3d4a63'; c.fillRect(x, 300, 10, 168);
    circ(c, x + 5, 300, 8, '#b08a4f');
  }
  // the train
  rr(c, 30, 336, 348, 104, 16); c.fillStyle = '#38618c'; c.fill();
  rr(c, 30, 336, 348, 26, 13); c.fillStyle = '#2c4d70'; c.fill();
  c.fillStyle = '#e9a13b'; c.fillRect(30, 418, 348, 9);
  for (let i = 0; i < 4; i++) {
    const x = 52 + i * 84;
    rr(c, x, 356, 62, 52, 10); c.fillStyle = '#cfe6f2'; c.fill();
    rr(c, x + 5, 361, 52, 42, 8); c.fillStyle = '#a8cfe4'; c.fill();
    line(c, x + 31, 356, x + 31, 408, '#38618c', 4);
  }
  // passengers: a lady with a hat, a man reading — the lady is a difference
  if (!has('passenger')) {
    circ(c, 167, 386, 11, '#e8b48c');
    ell(c, 167, 376, 17, 6, '#c94f4f');
    poly(c, [[154, 408], [180, 408], [174, 394], [160, 394]], '#7a4a8c');
  }
  circ(c, 251, 386, 11, '#c98d64');
  poly(c, [[238, 408], [264, 408], [258, 394], [244, 394]], '#4a6b4f');
  rr(c, 240, 392, 22, 15, 2); c.fillStyle = '#f4e8cf'; c.fill();
  circ(c, 335, 390, 10, '#e8b48c');
  ell(c, 335, 380, 13, 5, '#2f4a5e');
  for (const x of [78, 168, 258, 340]) {
    circ(c, x, 452, 17, '#333a48'); circ(c, x, 452, 7, '#8a94a8');
  }
  // platform
  c.fillStyle = '#9b8b7a'; c.fillRect(0, 466, 600, 94);
  c.fillStyle = '#b3a28c'; c.fillRect(0, 466, 600, 12);
  for (const yy of [496, 524, 548]) line(c, 0, yy, 600, yy, 'rgba(90,74,58,0.32)', 2);
  for (let x = 0; x <= 600; x += 75) line(c, x, 478, x - 14, 560, 'rgba(90,74,58,0.36)', 2);
  const pr = rng(7);
  for (let i = 0; i < 40; i++) circ(c, pr() * 600, 484 + pr() * 68, 1.7, 'rgba(90,74,58,0.3)');
  // lamp posts — the middle lamp is lit on one plate only
  for (const [x, lit] of [[392, !has('lamp')], [566, true]]) {
    line(c, x + 5, 468, x + 5, 372, '#333a48', 6);
    if (lit) glow(c, x + 5, 356, 52, 'rgba(255,205,110,0.6)');
    circ(c, x + 5, 356, 13, lit ? '#ffe3a3' : '#9aa4b4');
    poly(c, [[x - 12, 348], [x + 22, 348], [x + 5, 330]], '#333a48');
  }
  // luggage stack — the big suitcase changes colour
  rr(c, 66, 496, 118, 44, 9); c.fillStyle = has('suitcase') ? '#2e8b8b' : '#c94f4f'; c.fill();
  line(c, 96, 496, 96, 540, 'rgba(0,0,0,0.25)', 5);
  line(c, 154, 496, 154, 540, 'rgba(0,0,0,0.25)', 5);
  rr(c, 104, 488, 42, 12, 6); c.strokeStyle = '#5d4030'; c.lineWidth = 5; c.stroke();
  rr(c, 84, 458, 84, 40, 8); c.fillStyle = '#8a6a4a'; c.fill();
  line(c, 84, 478, 168, 478, 'rgba(0,0,0,0.25)', 4);
  circ(c, 196, 522, 20, '#e9a13b'); ring(c, 196, 522, 20, '#b87a24', 4);
  text(c, '9¾', 196, 523, 17, '#6b4a1e');
  // bench and the station cat
  c.fillStyle = '#6b4a2f';
  c.fillRect(428, 486, 128, 10); c.fillRect(428, 462, 128, 9);
  c.fillRect(438, 496, 9, 34); c.fillRect(536, 496, 9, 34);
  if (!has('cat')) {
    ell(c, 486, 452, 24, 12, '#e08a3c');
    circ(c, 508, 444, 11, '#e08a3c');
    poly(c, [[500, 436], [503, 426], [508, 435]], '#e08a3c');
    poly(c, [[510, 435], [516, 426], [518, 437]], '#e08a3c');
    curve(c, 464, 450, 446, 438, 452, 424, '#e08a3c', 6);
    circ(c, 511, 443, 1.8, '#333');
    line(c, 478, 442, 478, 460, 'rgba(120,60,20,0.6)', 3);
    line(c, 490, 442, 490, 460, 'rgba(120,60,20,0.6)', 3);
  }
  grain(c, w, h, 11);
  vignette(c, w, h);
}

/* -------------------------------------------------------------------- oasis */
function palm(c, x, y, s, lean, fronds, col) {
  curve(c, x, y, x + lean * 30 * s, y - 70 * s, x + lean * 52 * s, y - 128 * s, '#7a5a38', 11 * s);
  for (let i = 1; i < 5; i++) {
    const yy = y - i * 26 * s, xx = x + lean * i * 11 * s;
    line(c, xx - 6 * s, yy, xx + 7 * s, yy - 4 * s, 'rgba(90,60,35,0.55)', 3 * s);
  }
  const tx = x + lean * 52 * s, ty = y - 128 * s;
  for (let i = 0; i < fronds; i++) {
    const a = Math.PI * (1.08 - (i / (fronds - 1)) * 1.16); // fan from left-down to right-down over the top
    const len = (66 + (i % 3) * 10) * s;
    const ex = tx + Math.cos(a) * len, ey = ty - Math.sin(a) * len * 0.62 + 30 * s;
    curve(c, tx, ty, tx + Math.cos(a) * len * 0.55, ty - Math.sin(a) * len * 0.72, ex, ey, col, 6 * s);
    curve(c, tx, ty, tx + Math.cos(a) * len * 0.4, ty - Math.sin(a) * len * 0.55,
      tx + Math.cos(a) * len * 0.8, ty - Math.sin(a) * len * 0.4 + 22 * s, col, 3.4 * s);
  }
  return [tx, ty];
}

function paintOasis(c, w, h, has, t) {
  skyGrad(c, w, h, [[0, '#2c2a5e'], [0.34, '#7a4a7e'], [0.58, '#d97b5a'], [0.78, '#f2b06e'], [1, '#f7cf8e']]);
  scatterStars(c, w, h, 23, 70, 'rgba(255,255,255,0.8)', 0.34);
  if (!has('brightstar')) star(c, 84, 66, 11, '#fff6d8', 4);
  // low sun — on one plate it has already set behind a crescent moon
  if (has('sun')) {
    glow(c, 472, 108, 66, 'rgba(220,225,255,0.35)');
    circ(c, 472, 108, 27, '#f2ecd8');
    circ(c, 486, 100, 23, '#4a3a6e');
  } else {
    glow(c, 472, 108, 96, 'rgba(255,170,90,0.55)');
    circ(c, 472, 108, 30, '#ffb35c');
    circ(c, 472, 108, 23, '#ffd08a');
  }
  cloud(c, 180, 120, 0.9, 'rgba(90,60,110,0.55)');
  cloud(c, 330, 82, 0.65, 'rgba(90,60,110,0.45)');
  cloud(c, 96, 196, 0.55, 'rgba(120,70,110,0.4)');
  // a far caravan crosses the dune ridge
  for (let i = 0; i < 4; i++) {
    const x = 356 + i * 44, y = 288 - Math.sin(i * 1.1) * 7;
    ell(c, x, y, 13, 6.5, 'rgba(90,50,60,0.75)');
    ell(c, x - 5, y - 6, 5.5, 4.5, 'rgba(90,50,60,0.75)');
    curve(c, x + 11, y - 2, x + 17, y - 12, x + 20, y - 16, 'rgba(90,50,60,0.75)', 4);
    for (const dx of [-8, -3, 6, 10]) line(c, x + dx, y + 4, x + dx + 1, y + 15, 'rgba(90,50,60,0.75)', 2.6);
  }
  // dunes
  poly(c, [[0, 330], [130, 262], [300, 316], [450, 258], [600, 318], [600, 560], [0, 560]], '#c98a52');
  poly(c, [[0, 392], [170, 322], [360, 384], [520, 330], [600, 368], [600, 560], [0, 560]], '#e0a55e');
  curve(c, 0, 392, 170, 322, 360, 384, 'rgba(255,225,170,0.7)', 3);
  poly(c, [[0, 470], [200, 420], [430, 466], [600, 432], [600, 560], [0, 560]], '#eebd78');
  // pond
  ell(c, 300, 512, 196, 40, '#3f7e9e');
  ell(c, 300, 506, 182, 34, '#5aa3c4');
  const wr = rng(31);
  for (let i = 0; i < 16; i++) {
    const x = 150 + wr() * 300, y = 488 + wr() * 42;
    line(c, x, y, x + 16 + wr() * 26, y, 'rgba(255,240,200,0.55)', 2.5);
  }
  // little boat — its sail changes colour
  poly(c, [[262, 508], [330, 508], [314, 526], [278, 526]], '#7a4a2f');
  line(c, 296, 508, 296, 462, '#5d4030', 4);
  poly(c, [[296, 464], [296, 504], [326, 504]], has('sail') ? '#c94f4f' : '#f4e8cf');
  poly(c, [[292, 470], [292, 504], [270, 504]], '#e9d9b8');
  // palms — coconuts on the left palm, an extra frond on the right
  const [lx, ly] = palm(c, 92, 452, 1.15, 1, 7, '#3f7e52');
  if (!has('coconuts')) { circ(c, lx - 10, ly + 10, 8, '#6b4a2f'); circ(c, lx + 8, ly + 13, 8, '#7a5636'); circ(c, lx, ly + 20, 7, '#6b4a2f'); }
  palm(c, 528, 446, 1.0, -1, has('frond') ? 9 : 7, '#356b46');
  palm(c, 196, 420, 0.62, 1, 6, '#4a8c5e');
  // tents — the pennant changes colour
  for (const [x, y, s, col] of [[238, 438, 1, '#e8dcc0'], [368, 452, 0.78, '#dcc9a4']]) {
    poly(c, [[x - 62 * s, y], [x, y - 78 * s], [x + 62 * s, y]], col);
    poly(c, [[x - 62 * s, y], [x, y - 78 * s], [x, y]], 'rgba(150,110,70,0.35)');
    poly(c, [[x - 17 * s, y], [x, y - 44 * s], [x + 17 * s, y]], '#5d4030');
    line(c, x, y - 78 * s, x, y - 100 * s, '#5d4030', 3);
  }
  poly(c, [[238, 338], [266, 344], [238, 352]], has('pennant') ? '#2e8b8b' : '#c94f4f');
  glow(c, 368, 428, 34, 'rgba(255,205,110,0.5)');
  circ(c, 368, 428, 6, '#ffe3a3');
  // water jars — one jar is missing on the right plate
  for (const [x, col] of [[150, '#b4653a'], [182, '#c97a44']]) {
    ell(c, x, 486, 15, 19, col);
    rr(c, x - 7, 460, 14, 12, 3); c.fillStyle = col; c.fill();
    ring(c, x, 484, 10, 'rgba(90,50,30,0.5)', 2.5);
  }
  if (!has('jar')) {
    ell(c, 214, 490, 13, 16, '#a85a34');
    rr(c, 208, 468, 12, 10, 3); c.fillStyle = '#a85a34'; c.fill();
  }
  // camels — the saddle blanket changes pattern colour
  function camel(x, y, s, blanket) {
    ell(c, x, y, 44 * s, 22 * s, '#c99a5e');
    ell(c, x - 16 * s, y - 20 * s, 17 * s, 15 * s, '#c99a5e');
    ell(c, x + 14 * s, y - 20 * s, 17 * s, 15 * s, '#d4a86a');
    curve(c, x + 38 * s, y - 8 * s, x + 56 * s, y - 34 * s, x + 62 * s, y - 52 * s, '#c99a5e', 13 * s);
    ell(c, x + 68 * s, y - 54 * s, 14 * s, 8 * s, '#d4a86a', 0.3);
    circ(c, x + 72 * s, y - 57 * s, 2.2 * s, '#333');
    for (const dx of [-30, -14, 18, 34]) line(c, x + dx * s, y + 14 * s, x + (dx + 3) * s, y + 52 * s, '#b98a50', 7 * s);
    rr(c, x - 22 * s, y - 30 * s, 42 * s, 30 * s, 5); c.fillStyle = blanket; c.fill();
    line(c, x - 22 * s, y - 8 * s, x + 20 * s, y - 8 * s, 'rgba(244,232,207,0.75)', 3 * s);
    for (let i = 0; i < 4; i++) star(c, x - 13 * s + i * 11 * s, y - 19 * s, 4.2 * s, '#f4e8cf', 4);
    curve(c, x - 44 * s, y - 6 * s, x - 54 * s, y + 16 * s, x - 50 * s, y + 34 * s, '#b98a50', 5 * s);
  }
  camel(452, 428, 1.0, has('blanket') ? '#2e6b8b' : '#a83a5e');
  camel(96, 372, 0.55, '#7a4a8c');
  // grass tufts and fireflies
  const gr = rng(47);
  for (let i = 0; i < 30; i++) {
    const x = gr() * 600, y = 452 + gr() * 96;
    if (Math.abs(x - 300) < 190 && y > 478) continue;
    for (let b = -1; b <= 1; b++) curve(c, x, y, x + b * 5, y - 12, x + b * 9, y - 19 - gr() * 8, '#5d8c4a', 2.4);
  }
  for (let i = 0; i < 14; i++) {
    const r = rng(90 + i);
    const x = 40 + r() * 520, y = 360 + r() * 130;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + i * 1.7));
    glow(c, x, y, 12, `rgba(255,230,150,${0.35 * tw})`);
    circ(c, x, y, 2.2, `rgba(255,240,180,${tw})`);
  }
  grain(c, w, h, 29);
  vignette(c, w, h);
}

/* ----------------------------------------------------------------- mushroom */
function mushroomHouse(c, x, y, s, capCol, spots, litWindows) {
  rr(c, x - 34 * s, y - 92 * s, 68 * s, 92 * s, 26 * s);
  c.fillStyle = '#f0e2c8'; c.fill();
  c.fillStyle = 'rgba(180,150,110,0.35)';
  c.fillRect(x + 14 * s, y - 92 * s, 20 * s, 92 * s);
  // cap
  c.fillStyle = capCol;
  c.beginPath();
  c.moveTo(x - 62 * s, y - 84 * s);
  c.quadraticCurveTo(x, y - 168 * s, x + 62 * s, y - 84 * s);
  c.quadraticCurveTo(x, y - 66 * s, x - 62 * s, y - 84 * s);
  c.fill();
  for (const [dx, dy, r] of spots) ell(c, x + dx * s, y + dy * s, r * s, r * 0.62 * s, 'rgba(255,248,230,0.92)');
  // door and windows
  rr(c, x - 13 * s, y - 46 * s, 26 * s, 46 * s, 12 * s);
  c.fillStyle = '#7a4a2f'; c.fill();
  circ(c, x + 7 * s, y - 22 * s, 2.6 * s, '#e9c46a');
  for (const [dx, dy] of litWindows) {
    glow(c, x + dx * s, y + dy * s, 20 * s, 'rgba(255,205,110,0.45)');
    circ(c, x + dx * s, y + dy * s, 9 * s, '#ffe3a3');
    ring(c, x + dx * s, y + dy * s, 9 * s, '#8a5a3a', 3 * s);
    line(c, x + dx * s - 9 * s, y + dy * s, x + dx * s + 9 * s, y + dy * s, '#8a5a3a', 2 * s);
    line(c, x + dx * s, y + dy * s - 9 * s, x + dx * s, y + dy * s + 9 * s, '#8a5a3a', 2 * s);
  }
}

function paintMushroom(c, w, h, has, t) {
  skyGrad(c, w, h, [[0, '#1d2b4a'], [0.45, '#2e4a63'], [0.75, '#3f6b5e'], [1, '#2c5244']]);
  scatterStars(c, w, h, 53, 90, 'rgba(255,255,255,0.85)', 0.42);
  glow(c, 516, 74, 80, 'rgba(230,235,255,0.4)');
  circ(c, 516, 74, 30, '#f2ecd8');
  circ(c, 504, 66, 6, '#ddd2b8'); circ(c, 526, 84, 4.5, '#ddd2b8');
  // overhanging branches with hanging lanterns frame the sky
  for (const [bx, dir] of [[-6, 1], [606, -1]]) {
    curve(c, bx, 6, bx + dir * 110, 26, bx + dir * 196, 74, '#16281f', 13);
    curve(c, bx + dir * 60, 18, bx + dir * 120, 52, bx + dir * 150, 104, '#16281f', 8);
    const lr = rng(dir > 0 ? 5 : 6);
    for (let i = 0; i < 26; i++) {
      const lx = bx + dir * lr() * 200, ly = lr() * 66;
      ell(c, lx, ly, 15 + lr() * 13, 9 + lr() * 7, i % 3 ? '#1e4034' : '#265046', lr());
    }
    for (const d of [70, 138, 188]) {
      const lx = bx + dir * d, ly = 44 + d * 0.24;
      line(c, lx, ly - 26, lx, ly, 'rgba(20,16,30,0.8)', 2);
      glow(c, lx, ly + 10, 30, 'rgba(255,205,110,0.42)');
      ell(c, lx, ly + 10, 10, 13, '#e9a13b');
      line(c, lx - 10, ly + 10, lx + 10, ly + 10, 'rgba(0,0,0,0.22)', 2);
    }
  }
  // far pines
  for (let i = 0; i < 9; i++) {
    const x = 18 + i * 72, s = 0.8 + (i % 3) * 0.22;
    poly(c, [[x, 300], [x + 26 * s, 300 - 92 * s], [x + 52 * s, 300]], '#1e3a34');
    poly(c, [[x + 7 * s, 262], [x + 26 * s, 300 - 118 * s], [x + 45 * s, 262]], '#265046');
  }
  // meadow and stream
  poly(c, [[0, 380], [600, 348], [600, 560], [0, 560]], '#35684c');
  poly(c, [[0, 452], [600, 424], [600, 560], [0, 560]], '#2c5a40');
  c.fillStyle = '#4a8cae';
  c.beginPath();
  c.moveTo(0, 512);
  c.quadraticCurveTo(200, 478, 340, 506);
  c.quadraticCurveTo(480, 532, 600, 502);
  c.lineTo(600, 560); c.lineTo(0, 560); c.closePath(); c.fill();
  const sr = rng(61);
  for (let i = 0; i < 18; i++) {
    const x = sr() * 580, y = 500 + sr() * 48;
    line(c, x, y, x + 14 + sr() * 22, y, 'rgba(220,245,255,0.5)', 2.4);
  }
  // stepping stones — one stone is gone on the right plate
  ell(c, 238, 522, 26, 10, '#8a94a0');
  if (!has('stone')) ell(c, 302, 514, 22, 9, '#9aa6b2');
  ell(c, 362, 524, 25, 10, '#8a94a0');
  // houses: cap spots, a lit window and a chimney are differences
  mushroomHouse(c, 128, 452, 1.18, '#c94f4f',
    has('spots') ? [[-28, -106, 9], [6, -120, 11], [32, -102, 8]] : [[-28, -106, 9], [6, -120, 11], [32, -102, 8], [-4, -96, 7]],
    [[-20, -66], [20, -66]]);
  mushroomHouse(c, 318, 430, 0.92, '#7a5aa8', [[-24, -104, 8], [16, -116, 10], [36, -96, 7]],
    has('window') ? [[-19, -64]] : [[-19, -64], [19, -64]]);
  mushroomHouse(c, 478, 458, 1.05, '#2e8b8b', [[-30, -102, 8], [4, -120, 10], [30, -100, 7]],
    [[-20, -66], [20, -66]]);
  if (!has('chimney')) {
    rr(c, 516, 318, 18, 40, 4); c.fillStyle = '#9b6a52'; c.fill();
    c.fillStyle = '#7a4a38'; c.fillRect(512, 312, 26, 10);
    for (let i = 0; i < 3; i++) {
      const yy = 300 - i * 20 - ((t * 14) % 20);
      ell(c, 526 + Math.sin(t + i) * 5 + i * 5, yy, 8 + i * 3.5, 6 + i * 2.5, 'rgba(240,240,245,0.34)');
    }
  }
  // lantern string between houses — one lantern changes colour
  curve(c, 196, 348, 300, 398, 404, 352, 'rgba(30,24,40,0.8)', 2.5);
  const lanternCols = ['#e9a13b', '#c94f4f', '#5da65d', '#4f7ec9', '#e9a13b'];
  for (let i = 0; i < 5; i++) {
    const x = 222 + i * 40, y = 366 + Math.sin((i / 4) * Math.PI) * 16;
    const col = i === 2 && has('lantern') ? '#e9e4f2' : lanternCols[i];
    glow(c, x, y + 10, 26, 'rgba(255,205,110,0.4)');
    ell(c, x, y + 10, 10, 12, col);
    line(c, x - 10, y + 10, x + 10, y + 10, 'rgba(0,0,0,0.25)', 2);
    line(c, x, y - 2, x, y, '#333', 2);
  }
  // toadstool cluster, snail, frog — snail shell and frog are differences
  for (const [x, y, s, col] of [[52, 512, 0.5, '#c94f4f'], [86, 526, 0.36, '#e9a13b'], [556, 522, 0.44, '#7a5aa8']]) {
    rr(c, x - 7 * s * 2, y - 22 * s * 2, 14 * s * 2, 22 * s * 2, 6); c.fillStyle = '#f0e2c8'; c.fill();
    c.fillStyle = col;
    c.beginPath(); c.moveTo(x - 30 * s * 2, y - 18 * s * 2);
    c.quadraticCurveTo(x, y - 52 * s * 2, x + 30 * s * 2, y - 18 * s * 2);
    c.quadraticCurveTo(x, y - 8 * s * 2, x - 30 * s * 2, y - 18 * s * 2); c.fill();
    ell(c, x - 10 * s * 2, y - 30 * s * 2, 6 * s * 2, 4 * s * 2, 'rgba(255,248,230,0.9)');
  }
  ell(c, 168, 500, 20, 9, '#a8c686');
  circ(c, 152, 488, 15, has('snail') ? '#4f7ec9' : '#e9a13b');
  ring(c, 152, 488, 9, 'rgba(90,50,20,0.55)', 3);
  ring(c, 152, 488, 4.5, 'rgba(90,50,20,0.55)', 2.5);
  line(c, 184, 494, 192, 480, '#a8c686', 3.5);
  line(c, 190, 496, 200, 484, '#a8c686', 3.5);
  circ(c, 193, 479, 3.4, '#2c2c2c'); circ(c, 201, 483, 3.4, '#2c2c2c');
  if (!has('frog')) {
    ell(c, 428, 500, 17, 12, '#5da65d');
    circ(c, 418, 490, 6, '#5da65d'); circ(c, 436, 490, 6, '#5da65d');
    circ(c, 418, 489, 3, '#fff'); circ(c, 436, 489, 3, '#fff');
    circ(c, 418, 489, 1.6, '#222'); circ(c, 436, 489, 1.6, '#222');
    curve(c, 418, 502, 428, 508, 438, 502, '#2c5a2c', 2.4);
    ell(c, 428, 505, 9, 6, '#d8ecc0');
  }
  // flowers and fireflies
  const fr = rng(71);
  const fcols = ['#e98ab5', '#f2d06b', '#b5a6e9', '#f28a6b'];
  for (let i = 0; i < 34; i++) {
    const x = fr() * 600, y = 440 + fr() * 66;
    line(c, x, y, x, y - 10, '#3f7e52', 2.2);
    circ(c, x, y - 13, 4.4, fcols[i % 4]);
    circ(c, x, y - 13, 1.8, '#fff3c4');
  }
  for (let i = 0; i < 22; i++) {
    const r = rng(120 + i);
    const x = 24 + r() * 552, y = 300 + r() * 190;
    const tw = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.9 + i * 2.3));
    glow(c, x, y, 13, `rgba(255,235,160,${0.4 * tw})`);
    circ(c, x, y, 2.3, `rgba(255,244,190,${tw})`);
  }
  // door wreath on the teal house, and an owl on a pine branch
  if (!has('wreath')) {
    ring(c, 478, 392, 13, '#3f7e52', 7);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circ(c, 478 + Math.cos(a) * 13, 392 + Math.sin(a) * 13, 3.6, i % 2 ? '#e98ab5' : '#f2d06b');
    }
  }
  line(c, 18, 252, 96, 238, '#3a2c22', 7);
  if (!has('owl')) {
    ell(c, 64, 222, 15, 19, '#8a6a4a');
    ell(c, 64, 230, 10, 12, '#e8dcc0');
    circ(c, 58, 212, 6.5, '#f4e8cf'); circ(c, 70, 212, 6.5, '#f4e8cf');
    circ(c, 58, 212, 3, '#2c2c2c'); circ(c, 70, 212, 3, '#2c2c2c');
    poly(c, [[61, 218], [67, 218], [64, 223]], '#e9a13b');
    poly(c, [[52, 206], [54, 196], [59, 204]], '#8a6a4a');
    poly(c, [[69, 204], [74, 196], [76, 206]], '#8a6a4a');
  }
  grain(c, w, h, 67);
  vignette(c, w, h);
}

/* --------------------------------------------------------------------- kite */
function kite(c, x, y, s, colA, colB, sway) {
  const dx = Math.sin(sway) * 6;
  poly(c, [[x + dx, y - 34 * s], [x + 26 * s + dx, y], [x + dx, y + 42 * s], [x - 26 * s + dx, y]], colA);
  poly(c, [[x + dx, y - 34 * s], [x + 26 * s + dx, y], [x + dx, y]], colB);
  poly(c, [[x + dx, y + 42 * s], [x - 26 * s + dx, y], [x + dx, y]], colB);
  curve(c, x + dx, y + 42 * s, x - 14 * s, y + 76 * s, x + 6 * s, y + 108 * s, 'rgba(60,50,80,0.7)', 2);
  for (let i = 0; i < 3; i++) {
    const bx = x + dx - 8 * s + i * 7 * s, by = y + (58 + i * 20) * s;
    poly(c, [[bx, by], [bx - 9 * s, by - 5 * s], [bx - 9 * s, by + 6 * s]], colB);
    poly(c, [[bx, by], [bx + 9 * s, by - 5 * s], [bx + 9 * s, by + 6 * s]], colA);
  }
}

function paintKites(c, w, h, has, t) {
  skyGrad(c, w, h, [[0, '#8ec9e8'], [0.5, '#c4e4f2'], [0.8, '#fdeec9'], [1, '#f9dcb0']]);
  glow(c, 84, 76, 100, 'rgba(255,220,150,0.55)');
  circ(c, 84, 76, 30, '#ffe9a8');
  cloud(c, 250, 64, 0.95, 'rgba(255,255,255,0.95)');
  cloud(c, 470, 110, 0.8, 'rgba(255,255,255,0.9)');
  cloud(c, 130, 168, 0.62, 'rgba(255,255,255,0.85)');
  bird(c, 330, 150, 0.9, '#4a5a78', t * 7);
  bird(c, 368, 132, 0.75, '#4a5a78', t * 7 + 1.2);
  if (!has('bird')) bird(c, 292, 128, 0.8, '#5d6e8a', t * 7 + 2.4);
  // kites — colour, a missing kite and a tail bow are differences
  kite(c, 168, 128, 1.05, '#c94f4f', '#f2d06b', t * 1.3);
  kite(c, 392, 96, 0.85, has('kite-colour') ? '#2e8b8b' : '#7a5aa8', '#f4e8cf', t * 1.1 + 2);
  if (!has('kite-gone')) kite(c, 520, 196, 0.72, '#4f7ec9', '#e98ab5', t * 1.5 + 4);
  kite(c, 76, 262, 0.62, '#5da65d', '#f2d06b', t * 1.2 + 1);
  curve(c, 168, 240, 220, 330, 268, 428, 'rgba(60,50,80,0.45)', 1.6);
  curve(c, 392, 204, 420, 320, 452, 420, 'rgba(60,50,80,0.45)', 1.6);
  // far skyline
  const sr = rng(83);
  for (let i = 0; i < 10; i++) {
    const bw = 46 + sr() * 30, bh = 90 + sr() * 110, x = i * 62 - 8;
    c.fillStyle = i % 2 ? '#a8b8cc' : '#97a9c2';
    c.fillRect(x, 430 - bh, bw, bh);
    for (let wy = 430 - bh + 12; wy < 414; wy += 20)
      for (let wx = x + 7; wx < x + bw - 10; wx += 15) {
        c.fillStyle = sr() > 0.45 ? 'rgba(255,240,200,0.85)' : 'rgba(90,110,140,0.7)';
        c.fillRect(wx, wy, 8, 11);
      }
  }
  // rooftops
  poly(c, [[0, 560], [0, 452], [210, 420], [210, 560]], '#b4653a');
  poly(c, [[196, 560], [196, 446], [420, 420], [420, 560]], '#a85a48');
  poly(c, [[406, 560], [406, 440], [600, 414], [600, 560]], '#b87a4a');
  const tr = rng(97);
  for (let i = 0; i < 60; i++) {
    const x = tr() * 600, y = 440 + tr() * 112;
    line(c, x, y, x + 26, y, 'rgba(90,45,30,0.35)', 2.4);
  }
  // chimneys and a water tower — smoke puffs are a difference
  for (const [x, y] of [[70, 428], [500, 408]]) {
    c.fillStyle = '#8a5540'; c.fillRect(x, y - 44, 30, 48);
    c.fillStyle = '#6e4230'; c.fillRect(x - 4, y - 52, 38, 10);
  }
  if (!has('smoke')) for (let i = 0; i < 3; i++) {
    const yy = 372 - i * 22 - ((t * 12) % 22);
    ell(c, 85 + Math.sin(t * 0.8 + i) * 6 + i * 6, yy, 11 + i * 4, 8 + i * 3, 'rgba(245,245,248,0.8)');
  }
  rr(c, 268, 330, 74, 62, 8); c.fillStyle = '#8a6a4a'; c.fill();
  poly(c, [[260, 332], [305, 296], [350, 332]], '#6e4a38');
  for (let x = 280; x < 340; x += 14) line(c, x, 334, x, 388, 'rgba(70,45,28,0.55)', 3);
  line(c, 282, 392, 274, 438, '#5d4030', 6);
  line(c, 328, 392, 336, 438, '#5d4030', 6);
  // laundry lines — a shirt changes colour, a sock goes missing
  curve(c, 24, 470, 150, 500, 286, 462, 'rgba(70,55,60,0.75)', 2.4);
  const shirts = [[66, '#f4e8cf'], [122, has('shirt') ? '#5da65d' : '#e98ab5'], [178, '#8ec9e8']];
  for (const [x, col] of shirts) {
    const y = 482 - Math.abs(x - 150) * 0.09;
    poly(c, [[x - 17, y], [x + 17, y], [x + 24, y + 16], [x + 13, y + 20], [x + 13, y + 42], [x - 13, y + 42], [x - 13, y + 20], [x - 24, y + 16]], col);
  }
  if (!has('sock')) {
    poly(c, [[232, 472], [244, 472], [244, 494], [254, 500], [254, 510], [232, 510]], '#f2d06b');
  }
  curve(c, 330, 478, 450, 506, 584, 462, 'rgba(70,55,60,0.75)', 2.4);
  for (const [x, col] of [[392, '#c94f4f'], [452, '#f4e8cf'], [512, '#7a5aa8']]) {
    const y = 490 - Math.abs(x - 457) * 0.1;
    rr(c, x - 22, y, 44, 36, 3); c.fillStyle = col; c.fill();
    line(c, x - 22, y + 12, x + 22, y + 12, 'rgba(0,0,0,0.16)', 3);
    line(c, x - 22, y + 24, x + 22, y + 24, 'rgba(0,0,0,0.16)', 3);
  }
  // potted plants, a cat, a child flying the red kite
  for (const [x, y] of [[150, 548], [452, 540], [556, 532]]) {
    poly(c, [[x - 16, y], [x + 16, y], [x + 11, y - 24], [x - 11, y - 24]], '#b4653a');
    for (let i = -2; i <= 2; i++) curve(c, x, y - 24, x + i * 8, y - 44, x + i * 13, y - 56 - Math.abs(i) * -4, '#4a8c5e', 4);
    circ(c, x, y - 52, 5, '#e98ab5');
  }
  if (!has('cat')) {
    ell(c, 352, 452, 20, 10, '#4a4a58');
    circ(c, 370, 445, 9.5, '#4a4a58');
    poly(c, [[363, 438], [365, 430], [369, 437]], '#4a4a58');
    poly(c, [[371, 437], [376, 430], [377, 438]], '#4a4a58');
    curve(c, 334, 450, 320, 440, 324, 428, '#4a4a58', 5);
    circ(c, 373, 444, 1.6, '#f2d06b');
  }
  // child with spool
  circ(c, 272, 478, 12, '#e8b48c');
  ell(c, 272, 468, 14, 6, '#c94f4f');
  poly(c, [[258, 532], [286, 532], [282, 492], [262, 492]], '#2e6b8b');
  line(c, 280, 500, 296, 478, '#e8b48c', 7);
  circ(c, 298, 476, 8, '#e9a13b');
  line(c, 262, 532, 258, 552, '#4a3a5e', 8);
  line(c, 282, 532, 288, 552, '#4a3a5e', 8);
  // window boxes on the near wall — one flower colour changes
  for (const [x, col] of [[60, '#e98ab5'], [516, has('flowers') ? '#f2d06b' : '#c94f4f']]) {
    rr(c, x - 34, 516, 68, 16, 4); c.fillStyle = '#6e4a38'; c.fill();
    for (let i = 0; i < 5; i++) {
      circ(c, x - 26 + i * 13, 510, 6.5, col);
      circ(c, x - 26 + i * 13, 510, 2.4, '#fff3c4');
    }
  }
  // water-tower flag and a blinking antenna light
  if (!has('tower-flag')) {
    line(c, 305, 296, 305, 268, '#5d4030', 3.5);
    poly(c, [[305, 268], [330, 274], [305, 282]], '#c94f4f');
  }
  line(c, 560, 420, 560, 362, '#4a4a58', 4);
  line(c, 542, 380, 578, 380, '#4a4a58', 3);
  line(c, 548, 396, 572, 396, '#4a4a58', 3);
  if (!has('antenna')) {
    const blink = 0.45 + 0.55 * Math.abs(Math.sin(t * 2.4));
    glow(c, 560, 358, 26, `rgba(255,90,90,${0.5 * blink})`);
    circ(c, 560, 358, 5.5, `rgba(255,80,80,${blink})`);
  } else circ(c, 560, 358, 5.5, '#8a8a96');
  grain(c, w, h, 103);
  vignette(c, w, h);
}

/* -------------------------------------------------------------- observatory */
function paintObservatory(c, w, h, has, t) {
  skyGrad(c, w, h, [[0, '#241a3e'], [0.6, '#34264f'], [1, '#241a38']]);
  // great arched window onto the night
  rr(c, 36, 36, 340, 372, 150); c.fillStyle = '#141c3e'; c.fill();
  c.save();
  rr(c, 36, 36, 340, 372, 150); c.clip();
  skyGrad(c, w, 420, [[0, '#101736'], [0.7, '#26356b'], [1, '#3a4a86']]);
  scatterStars(c, 380, 400, 113, 110, 'rgba(255,255,255,0.9)', 0.95);
  // ringed planet — its ring is a difference
  glow(c, 118, 116, 74, 'rgba(190,170,255,0.35)');
  circ(c, 118, 116, 30, '#c9a86a');
  ell(c, 118, 108, 30, 9, '#e0c088');
  ell(c, 118, 126, 28, 8, '#a8843f');
  if (!has('ring')) {
    c.strokeStyle = '#e8d9ae'; c.lineWidth = 7;
    c.beginPath(); c.ellipse(118, 116, 56, 15, -0.32, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(200,175,120,0.8)'; c.lineWidth = 3;
    c.beginPath(); c.ellipse(118, 116, 66, 18, -0.32, 0, Math.PI * 2); c.stroke();
  }
  circ(c, 282, 84, 17, '#e8e4f2');
  circ(c, 276, 78, 4, '#cfc8de'); circ(c, 288, 90, 3, '#cfc8de');
  if (!has('comet')) {
    glow(c, 316, 196, 34, 'rgba(170,220,255,0.5)');
    circ(c, 316, 196, 7, '#eaf6ff');
    for (let i = 0; i < 4; i++)
      line(c, 316, 196, 252 - i * 4, 158 + i * 13, `rgba(170,220,255,${0.55 - i * 0.11})`, 3.4 - i * 0.6);
  }
  poly(c, [[0, 408], [90, 340], [190, 392], [290, 336], [380, 388], [380, 430], [0, 430]], '#1c2a52');
  c.restore();
  rr(c, 36, 36, 340, 372, 150); c.strokeStyle = '#8a6a4a'; c.lineWidth = 12; c.stroke();
  line(c, 206, 44, 206, 400, '#8a6a4a', 8);
  line(c, 44, 224, 368, 224, '#8a6a4a', 8);
  // wall: star chart with a constellation — one star is a difference
  rr(c, 416, 52, 152, 128, 6); c.fillStyle = '#efe3c2'; c.fill();
  rr(c, 424, 60, 136, 112, 4); c.fillStyle = '#26356b'; c.fill();
  const cons = [[448, 140], [478, 104], [506, 124], [530, 84], [548, 116]];
  for (let i = 0; i < cons.length - 1; i++) line(c, cons[i][0], cons[i][1], cons[i + 1][0], cons[i + 1][1], 'rgba(200,215,255,0.65)', 2);
  for (const [x, y] of cons) star(c, x, y, 6, '#ffe9a8', 4);
  if (!has('chart-star')) star(c, 462, 80, 6.5, '#ffe9a8', 4);
  text(c, 'LYRA', 492, 164, 15, '#5d4a6e');
  // brass gears on the wall — one gear changes metal
  gear(c, 448, 238, 30, 10, has('gear') ? '#7a9e9e' : '#c9a24f', t * 0.18, '#34264f');
  gear(c, 508, 262, 21, 8, '#a8843f', -t * 0.28, '#34264f');
  gear(c, 552, 222, 15, 8, '#c9a24f', t * 0.4, '#34264f');
  // dome slit seen through a round porthole — open on one plate
  circ(c, 540, 330, 34, '#141c3e');
  ring(c, 540, 330, 34, '#8a6a4a', 7);
  scatterStars(c, 600, 380, 127, 6, 'rgba(255,255,255,0.9)', 1);
  if (!has('dome')) {
    c.fillStyle = '#0e1430';
    c.beginPath(); c.moveTo(540, 330); c.arc(540, 330, 31, -1.9, -0.7); c.closePath(); c.fill();
    star(c, 528, 312, 6, '#ffe9a8', 4);
  } else {
    c.fillStyle = '#5d6e8a';
    c.beginPath(); c.moveTo(540, 330); c.arc(540, 330, 31, -1.9, -0.7); c.closePath(); c.fill();
  }
  // floor and rug — the rug's moon is a difference
  c.fillStyle = '#4a3350'; c.fillRect(0, 408, 600, 152);
  for (let x = 0; x < 600; x += 60) line(c, x, 408, x - 26, 560, 'rgba(30,18,40,0.5)', 3);
  ell(c, 300, 512, 190, 40, '#6e2f4a');
  ell(c, 300, 512, 168, 33, '#7e3a56');
  ell(c, 300, 512, 140, 26, '#6e2f4a');
  if (!has('rug')) {
    circ(c, 238, 512, 13, '#f2d06b');
    circ(c, 245, 508, 11, '#6e2f4a');
  } else star(c, 238, 512, 14, '#f2d06b', 5);
  for (let i = 0; i < 8; i++) star(c, 190 + i * 32, 512 + (i % 2 ? 14 : -14), 5, '#e9c46a', 4);
  // telescope — its lens glows on one plate
  line(c, 318, 452, 278, 540, '#6e4a38', 9);
  line(c, 318, 452, 356, 540, '#6e4a38', 9);
  line(c, 318, 452, 318, 542, '#5d4030', 9);
  circ(c, 318, 448, 15, '#8a6a4a');
  c.save();
  c.translate(318, 448); c.rotate(-0.72);
  rr(c, -16, -168, 32, 168, 12); c.fillStyle = '#a87e3f'; c.fill();
  rr(c, -16, -168, 11, 168, 6); c.fillStyle = '#c9a24f'; c.fill();
  rr(c, -21, -182, 42, 26, 8); c.fillStyle = '#7a5a2f'; c.fill();
  if (!has('lens')) { glow(c, 0, -180, 40, 'rgba(170,220,255,0.55)'); ell(c, 0, -180, 15, 7, '#cfeaff'); }
  else ell(c, 0, -180, 15, 7, '#4a5a78');
  rr(c, -8, -6, 16, 34, 5); c.fillStyle = '#7a5a2f'; c.fill();
  c.restore();
  // desk with books, candle and teapot
  c.fillStyle = '#6e4a38'; c.fillRect(56, 472, 190, 14);
  c.fillRect(66, 486, 12, 56); c.fillRect(224, 486, 12, 56);
  const bookCols = ['#a83a5e', has('book') ? '#2e8b8b' : '#4f7ec9', '#5da65d', '#e9a13b'];
  bookCols.forEach((col, i) => {
    rr(c, 72 + i * 24, 428 - (i % 2) * 6, 20, 46 + (i % 2) * 6, 3);
    c.fillStyle = col; c.fill();
    line(c, 76 + i * 24, 440, 88 + i * 24, 440, 'rgba(255,240,200,0.8)', 3);
  });
  // candle — its flame is out on the right plate
  rr(c, 196, 438, 14, 34, 4); c.fillStyle = '#f2e6cc'; c.fill();
  if (!has('candle')) {
    glow(c, 203, 426, 36, 'rgba(255,190,90,0.55)');
    ell(c, 203, 426, 6, 11, '#ffb35c');
    ell(c, 203, 430, 3.2, 6, '#ffe9a8');
  }
  // teapot — its steam curls are a difference
  ell(c, 152, 456, 22, 16, '#7a5aa8');
  poly(c, [[172, 450], [190, 440], [176, 462]], '#7a5aa8');
  curve(c, 132, 448, 118, 456, 130, 466, '#7a5aa8', 6);
  circ(c, 152, 440, 5, '#5d4380');
  if (!has('steam')) {
    curve(c, 186, 434, 178, 420, 188, 406, 'rgba(240,240,250,0.75)', 3.4);
    curve(c, 196, 436, 190, 424, 198, 412, 'rgba(240,240,250,0.55)', 2.8);
  }
  // armchair, sleeping fox, plant — the plant's flower is a difference
  rr(c, 428, 440, 104, 76, 20); c.fillStyle = '#5e3a6e'; c.fill();
  rr(c, 416, 472, 28, 52, 13); c.fillStyle = '#4e2f5c'; c.fill();
  rr(c, 516, 472, 28, 52, 13); c.fillStyle = '#4e2f5c'; c.fill();
  rr(c, 442, 492, 76, 30, 12); c.fillStyle = '#6e4680'; c.fill();
  ell(c, 480, 492, 30, 15, '#d97b3f');
  circ(c, 506, 486, 12, '#d97b3f');
  poly(c, [[498, 478], [500, 466], [506, 476]], '#d97b3f');
  poly(c, [[508, 476], [514, 466], [516, 478]], '#d97b3f');
  curve(c, 452, 494, 434, 486, 440, 472, '#d97b3f', 9);
  ell(c, 443, 470, 8, 6, '#f4e8cf');
  curve(c, 502, 488, 506, 491, 510, 488, '#7a3a1e', 2.2);
  poly(c, [[556, 542], [590, 542], [584, 508], [562, 508]], '#b4653a');
  for (let i = -2; i <= 2; i++) curve(c, 573, 510, 573 + i * 10, 478, 573 + i * 17, 458 - Math.abs(i) * 6, '#3f7e52', 5);
  if (!has('flower')) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      circ(c, 573 + Math.cos(a) * 9, 452 + Math.sin(a) * 9, 7, '#e98ab5');
    }
    circ(c, 573, 452, 5.5, '#f2d06b');
  }
  grain(c, w, h, 131);
  vignette(c, w, h);
}

/* ------------------------------------------------------------ scene catalogue */
const D = (id, x, y, r, label) => ({ id, x, y, r, label });

export const SCENES = [
  {
    id: 'station', name: 'The Brassbound Station', sub: 'Dawn departure · gentle',
    time: 150, paint: paintStation,
    diffs: [
      D('bird', 112, 150, 32, 'a bird has left the flock'),
      D('sign', 140, 215, 46, 'the platform number changed'),
      D('clock', 476, 196, 44, 'the tower clock tells another time'),
      D('passenger', 167, 390, 36, 'the lady in the red hat is gone'),
      D('lamp', 397, 356, 36, 'the middle lamp went out'),
      D('suitcase', 125, 518, 46, 'the big suitcase changed colour'),
      D('cat', 486, 448, 42, 'the station cat slipped away'),
    ],
  },
  {
    id: 'oasis', name: 'Oasis at Dusk', sub: 'Caravan rest · easy',
    time: 170, paint: paintOasis,
    diffs: [
      D('brightstar', 84, 66, 30, 'the first star faded'),
      D('sun', 472, 108, 44, 'the sun set and the moon rose'),
      D('coconuts', 152, 318, 34, 'the coconuts fell'),
      D('pennant', 252, 345, 32, 'the tent pennant changed colour'),
      D('jar', 214, 482, 34, 'a water jar is missing'),
      D('blanket', 452, 407, 42, 'the saddle blanket changed colour'),
      D('frond', 476, 318, 50, 'the palm grew extra fronds'),
      D('sail', 310, 484, 38, 'the little sail turned red'),
    ],
  },
  {
    id: 'mushroom', name: 'Mushroom Hollow', sub: 'Firefly village · medium',
    time: 190, paint: paintMushroom,
    diffs: [
      D('spots', 123, 339, 32, 'a spot vanished from the red cap'),
      D('window', 335, 371, 30, 'a round window went dark'),
      D('chimney', 525, 330, 38, 'the chimney and its smoke are gone'),
      D('lantern', 302, 382, 32, 'the middle lantern lost its colour'),
      D('stone', 302, 514, 34, 'a stepping stone sank'),
      D('snail', 152, 488, 34, 'the snail shell turned blue'),
      D('frog', 428, 498, 36, 'the frog hopped away'),
      D('wreath', 478, 392, 30, 'the door wreath is missing'),
      D('owl', 64, 238, 34, 'the owl flew off its branch'),
    ],
  },
  {
    id: 'kites', name: 'Kite Festival Rooftops', sub: 'Laundry and thermals · tricky',
    time: 210, paint: paintKites,
    diffs: [
      D('bird', 292, 128, 30, 'a bird left the sky'),
      D('kite-colour', 392, 96, 42, 'the violet kite turned teal'),
      D('kite-gone', 520, 196, 42, 'a kite broke free'),
      D('smoke', 92, 352, 40, 'the chimney smoke stopped'),
      D('shirt', 122, 496, 36, 'a shirt changed colour on the line'),
      D('sock', 243, 491, 30, 'a sock fell from the line'),
      D('cat', 352, 448, 36, 'the rooftop cat moved on'),
      D('flowers', 516, 510, 38, 'the window-box flowers changed colour'),
      D('tower-flag', 305, 284, 30, 'the water-tower flag is gone'),
      D('antenna', 560, 356, 34, 'the antenna light went out'),
    ],
  },
  {
    id: 'observatory', name: 'The Clockwork Observatory', sub: 'Lyra rising · expert',
    time: 240, paint: paintObservatory,
    diffs: [
      D('ring', 118, 116, 58, 'the planet lost its ring'),
      D('comet', 300, 182, 44, 'the comet streaked away'),
      D('chart-star', 462, 80, 30, 'a chart star is missing'),
      D('gear', 448, 238, 40, 'a brass gear turned verdigris'),
      D('dome', 540, 330, 40, 'the dome slit closed'),
      D('lens', 199, 313, 40, 'the telescope lens went dark'),
      D('book', 108, 452, 34, 'a book changed its binding'),
      D('candle', 203, 434, 32, 'the candle flame went out'),
      D('steam', 190, 420, 32, 'the teapot stopped steaming'),
      D('rug', 238, 512, 36, 'the rug moon became a star'),
      D('flower', 573, 452, 32, 'the plant flower closed'),
    ],
  },
];

export const TOTAL_DIFFS = SCENES.reduce((n, s) => n + s.diffs.length, 0);
