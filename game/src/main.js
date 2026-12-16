// main.js — Twice Upon a Scene: game state, the picture-book frame, HUD, menus,
// input (mouse, mirrored keyboard cursor, zoom lens) and the hunt itself.
// Scene art lives in scenes.js, drawing helpers in paint.js, sound in audio.js.

import { SCENES, PANEL_W, PANEL_H, TOTAL_DIFFS } from './scenes.js';
import { rr, circ, ell, ring, star, line, text, glow, rng } from './paint.js';
import { ensureAudio, setMuted, isMuted, sfxClick, sfxFound, sfxWrong, sfxHint, sfxTick, sfxComplete, sfxTimeUp, startMusic } from './audio.js';
import { readShotPreset, isTestRun } from './shots.js';

const W = 1280, H = 800;
const PANELS = [{ x: 24, y: 106 }, { x: 656, y: 106 }];
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const panelCanvases = [document.createElement('canvas'), document.createElement('canvas')];
for (const p of panelCanvases) { p.width = PANEL_W; p.height = PANEL_H; }

const shot = readShotPreset();
const save = loadSave();

const S = {
  mode: 'menu',           // menu | play | pause | complete | timeup
  sceneIndex: 0,
  found: new Map(),       // diff id -> found-at timestamp (for the pop animation)
  score: 0, combo: 0, bestCombo: 0, mistakes: 0, hintsLeft: 3, hintsUsed: 0,
  timeLeft: 150, message: '', messageUntil: 0,
  cursor: { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  zoom: false,
  hintMark: null,         // {diff, until}
  wrongMark: null,        // {panel, x, y, until}
  particles: [],
  buttons: [],
  cards: [],
  shakeUntil: 0,
  lastTickSecond: -1,
  frozen: Boolean(shot),
  startedAt: 0,
};

function loadSave() {
  try { return JSON.parse(localStorage.getItem('twice-upon-a-scene') || '{}'); }
  catch { return {}; }
}
function persist() {
  try { localStorage.setItem('twice-upon-a-scene', JSON.stringify(save)); } catch { /* private mode */ }
}

const scene = () => SCENES[S.sceneIndex];
const remaining = () => scene().diffs.length - S.found.size;

function say(message, seconds = 4) {
  S.message = message;
  S.messageUntil = performance.now() / 1000 + seconds;
  statusEl.textContent = message;
}

function startScene(index) {
  S.sceneIndex = index;
  S.mode = 'play';
  S.found = new Map();
  S.combo = 0; S.mistakes = 0; S.hintsLeft = 3; S.hintsUsed = 0;
  S.timeLeft = scene().time;
  S.hintMark = null; S.wrongMark = null; S.particles = [];
  S.lastTickSecond = -1;
  S.startedAt = performance.now() / 1000;
  say(`${scene().name}: ${scene().diffs.length} differences hide between the two plates.`, 5);
}

function starsFor() {
  const slips = S.mistakes + S.hintsUsed;
  return slips <= 1 ? 3 : slips <= 3 ? 2 : 1;
}

function completeScene(now) {
  const bonus = Math.round(S.timeLeft) * 5;
  S.score += bonus;
  const stars = starsFor();
  const id = scene().id;
  save.stars = save.stars || {};
  save.best = save.best || {};
  save.stars[id] = Math.max(save.stars[id] || 0, stars);
  save.best[id] = Math.max(save.best[id] || 0, S.score);
  persist();
  S.mode = 'complete';
  S.completeAt = now;
  S.completeBonus = bonus;
  sfxComplete();
  say(`${scene().name} complete — every difference found.`);
}

function markAt(panel, x, y, now) {
  if (S.mode !== 'play') return;
  const hit = scene().diffs.find(d => !S.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 8);
  if (hit) {
    S.found.set(hit.id, now);
    S.combo += 1;
    S.bestCombo = Math.max(S.bestCombo, S.combo);
    const gained = 100 + 25 * (S.combo - 1);
    S.score += gained;
    if (S.hintMark && S.hintMark.diff.id === hit.id) S.hintMark = null;
    burst(hit.x, hit.y);
    sfxFound(S.combo);
    if (remaining() === 0) completeScene(now);
    else say(`Found — ${hit.label}. +${gained}${S.combo > 1 ? ` · combo ×${S.combo}` : ''} · ${remaining()} left.`);
  } else {
    const already = scene().diffs.some(d => S.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 8);
    if (already) { say('That one is already ringed — keep hunting.'); return; }
    S.mistakes += 1;
    S.combo = 0;
    S.score = Math.max(0, S.score - 40);
    S.timeLeft = Math.max(0, S.timeLeft - 5);
    S.wrongMark = { panel, x, y, until: now + 0.7 };
    S.shakeUntil = now + 0.28;
    sfxWrong();
    say('Not there — the plates agree. −5 seconds.');
  }
}

function useHint(now) {
  if (S.mode !== 'play') return;
  const left = scene().diffs.filter(d => !S.found.has(d.id));
  if (!left.length) return;
  if (S.hintsLeft <= 0) { say('No hints left in this scene — trust your eyes.'); sfxWrong(); return; }
  S.hintsLeft -= 1;
  S.hintsUsed += 1;
  S.score = Math.max(0, S.score - 150);
  const diff = left[Math.floor(Math.random() * left.length)];
  S.hintMark = { diff, until: now + 2.4 };
  sfxHint();
  say('A hint glimmers on both plates… (−150)');
}

function burst(x, y) {
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
    const sp = 46 + Math.random() * 110;
    S.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 34, life: 0.85, max: 0.85, r: 2.4 + Math.random() * 3.4 });
  }
}

/* ------------------------------------------------------------------- drawing */
function drawBackdrop(c, t) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241a3e'); g.addColorStop(0.55, '#1d1533'); g.addColorStop(1, '#171226');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const r = rng(9);
  for (let i = 0; i < 90; i++) {
    const x = r() * W, y = r() * H;
    c.fillStyle = `rgba(255,244,214,${0.1 + 0.22 * Math.abs(Math.sin(t * 0.8 + i))})`;
    c.beginPath(); c.arc(x, y, 1.3, 0, Math.PI * 2); c.fill();
  }
  c.strokeStyle = 'rgba(201,162,79,0.5)'; c.lineWidth = 2;
  c.strokeRect(10, 10, W - 20, H - 20);
  c.strokeStyle = 'rgba(201,162,79,0.22)';
  c.strokeRect(16, 16, W - 32, H - 32);
  for (const [x, y] of [[10, 10], [W - 10, 10], [10, H - 10], [W - 10, H - 10]])
    star(c, x, y, 9, '#c9a24f', 4);
}

function drawButton(c, x, y, w, h, label, action, accent = false) {
  rr(c, x, y, w, h, 12);
  c.fillStyle = accent ? '#c94f4f' : 'rgba(255,244,214,0.1)';
  c.fill();
  c.strokeStyle = accent ? '#e88a8a' : 'rgba(201,162,79,0.65)';
  c.lineWidth = 1.6; c.stroke();
  text(c, label, x + w / 2, y + h / 2 + 1, 17, accent ? '#fff6e8' : '#f2e4c4', 'center', '700', 'Verdana, sans-serif');
  S.buttons.push({ x, y, w, h, action });
}

function drawHeader(c, t) {
  text(c, 'TWICE UPON A SCENE', 28, 34, 21, '#e9c46a', 'left');
  text(c, `Score ${S.score}${S.combo > 1 ? `   ·   combo ×${S.combo}` : ''}   ·   hints ${'✦'.repeat(S.hintsLeft)}${'·'.repeat(3 - S.hintsLeft)}`,
    28, 62, 16, '#cfc4e8', 'left', '600', 'Verdana, sans-serif');
  text(c, scene().name, W / 2, 36, 31, '#fff6e8');
  const mm0 = Math.floor(S.timeLeft / 60), ss0 = Math.floor(S.timeLeft % 60);
  text(c, `${scene().sub}   ·   ${mm0}:${String(ss0).padStart(2, '0')} on the clock`,
    W / 2, 64, 15, S.timeLeft <= 20 && S.mode === 'play' ? '#ff9a7a' : '#b8a8d8', 'center', '600', 'Verdana, sans-serif');
  // remaining counter: pips + big number, readable at a glance
  const total = scene().diffs.length, left = remaining();
  rr(c, W - 292, 20, 264, 58, 16);
  c.fillStyle = 'rgba(255,244,214,0.09)'; c.fill();
  c.strokeStyle = 'rgba(201,162,79,0.7)'; c.lineWidth = 1.6; c.stroke();
  const pipGap = Math.min(20, 126 / Math.max(1, total - 1));
  for (let i = 0; i < total; i++) {
    const x = W - 272 + i * pipGap, y = 49;
    if (i < total - left) { circ(c, x, y, 7, '#e9c46a'); star(c, x, y, 4.3, '#7a5510', 5); }
    else ring(c, x, y, 7, 'rgba(255,244,214,0.55)', 2);
  }
  text(c, `${left} LEFT`, W - 44, 50, 25, left === 1 ? '#ffb35c' : '#fff6e8', 'right', '800', 'Verdana, sans-serif');
  // timer bar
  const frac = Math.max(0, S.timeLeft / scene().time);
  rr(c, 24, 88, W - 48, 9, 5); c.fillStyle = 'rgba(255,244,214,0.14)'; c.fill();
  const urgent = S.timeLeft <= 20 && S.mode === 'play';
  rr(c, 24, 88, (W - 48) * frac, 9, 5);
  c.fillStyle = urgent ? (Math.sin(t * 9) > 0 ? '#e05555' : '#ff8a6b') : '#7fc4a8';
  c.fill();
}

function drawPanels(c, t, now) {
  const shake = now < S.shakeUntil ? Math.sin(now * 90) * 4 : 0;
  scene().diffs; // (scene painters read the mutation set below)
  const rightSet = new Set(scene().diffs.map(d => d.id));
  const painters = [new Set(), rightSet];
  for (let p = 0; p < 2; p++) {
    const pc = panelCanvases[p].getContext('2d');
    pc.clearRect(0, 0, PANEL_W, PANEL_H);
    scene().paint(pc, PANEL_W, PANEL_H, id => painters[p].has(id), t);
  }
  for (let p = 0; p < 2; p++) {
    const { x, y } = PANELS[p];
    c.save();
    c.translate(shake, 0);
    c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 22; c.shadowOffsetY = 8;
    rr(c, x - 7, y - 7, PANEL_W + 14, PANEL_H + 14, 18);
    c.fillStyle = '#3a2a52'; c.fill();
    c.shadowBlur = 0; c.shadowOffsetY = 0;
    c.strokeStyle = '#c9a24f'; c.lineWidth = 2.4; c.stroke();
    c.save();
    rr(c, x, y, PANEL_W, PANEL_H, 12); c.clip();
    c.drawImage(panelCanvases[p], x, y);
    // found markers, mirrored on both plates
    for (const d of scene().diffs) {
      if (!S.found.has(d.id)) continue;
      const age = Math.min(1, (now - S.found.get(d.id)) / 0.32);
      const pop = 1 + Math.sin(age * Math.PI) * 0.22;
      const r = Math.max(24, d.r * 0.82) * pop;
      ring(c, x + d.x, y + d.y, r + 3, 'rgba(30,18,40,0.65)', 7);
      ring(c, x + d.x, y + d.y, r, '#ffd76b', 4.5);
      ring(c, x + d.x, y + d.y, r - 6, 'rgba(255,246,232,0.9)', 2);
      circ(c, x + d.x + r * 0.72, y + d.y - r * 0.72, 11, '#c94f4f');
      ring(c, x + d.x + r * 0.72, y + d.y - r * 0.72, 11, '#fff6e8', 2);
      star(c, x + d.x + r * 0.72, y + d.y - r * 0.72, 6.4, '#ffe9a8', 5);
    }
    // hint glimmer
    if (S.hintMark && now < S.hintMark.until) {
      const d = S.hintMark.diff;
      const pulse = 1 + Math.sin(now * 7) * 0.14;
      c.setLineDash([9, 7]);
      ring(c, x + d.x, y + d.y, Math.max(34, d.r + 16) * pulse, '#8ee6ff', 4);
      c.setLineDash([]);
      glow(c, x + d.x, y + d.y, 60, 'rgba(140,220,255,0.28)');
    }
    // wrong-click cross
    if (S.wrongMark && S.wrongMark.panel === p && now < S.wrongMark.until) {
      const { x: wx, y: wy } = S.wrongMark;
      const a = (S.wrongMark.until - now) / 0.7;
      line(c, x + wx - 14, y + wy - 14, x + wx + 14, y + wy + 14, `rgba(255,90,90,${a})`, 6);
      line(c, x + wx + 14, y + wy - 14, x + wx - 14, y + wy + 14, `rgba(255,90,90,${a})`, 6);
    }
    // particles (drawn on both plates at the same spot)
    for (const pt of S.particles) {
      const a = Math.max(0, pt.life / pt.max);
      star(c, x + pt.x, y + pt.y, pt.r * 1.7, `rgba(255,215,107,${a})`, 4);
    }
    // mirrored cursor: solid on the active plate, ghost on its twin
    if (S.cursor.visible && S.mode === 'play') {
      const active = S.cursor.panel === p;
      ring(c, x + S.cursor.x, y + S.cursor.y, active ? 17 : 17,
        active ? 'rgba(255,246,232,0.95)' : 'rgba(255,246,232,0.4)', active ? 2.6 : 2);
      circ(c, x + S.cursor.x, y + S.cursor.y, 2.6, active ? '#ffd76b' : 'rgba(255,215,107,0.5)');
      if (active) {
        line(c, x + S.cursor.x - 24, y + S.cursor.y, x + S.cursor.x - 19, y + S.cursor.y, '#ffd76b', 2.6);
        line(c, x + S.cursor.x + 19, y + S.cursor.y, x + S.cursor.x + 24, y + S.cursor.y, '#ffd76b', 2.6);
        line(c, x + S.cursor.x, y + S.cursor.y - 24, x + S.cursor.x, y + S.cursor.y - 19, '#ffd76b', 2.6);
        line(c, x + S.cursor.x, y + S.cursor.y + 19, x + S.cursor.x, y + S.cursor.y + 24, '#ffd76b', 2.6);
      }
    }
    c.restore();
    text(c, p === 0 ? 'PLATE I' : 'PLATE II', x + PANEL_W / 2, y + PANEL_H + 1, 13, 'rgba(233,196,106,0.0)');
    c.restore();
  }
  // zoom lens over the active plate
  if (S.zoom && S.cursor.visible && S.mode === 'play') {
    const p = S.cursor.panel, { x, y } = PANELS[p];
    const lx = x + S.cursor.x, ly = y + S.cursor.y, R = 96, zoomF = 2.1;
    c.save();
    c.beginPath(); c.arc(lx, ly, R, 0, Math.PI * 2); c.clip();
    c.drawImage(panelCanvases[p],
      S.cursor.x - R / zoomF, S.cursor.y - R / zoomF, (R * 2) / zoomF, (R * 2) / zoomF,
      lx - R, ly - R, R * 2, R * 2);
    c.restore();
    ring(c, lx, ly, R, '#c9a24f', 5);
    ring(c, lx, ly, R - 5, 'rgba(255,246,232,0.85)', 2);
    line(c, lx + R * 0.7, ly + R * 0.7, lx + R * 1.18, ly + R * 1.18, '#8a6a2f', 13);
  }
}

function drawFooter(c, now) {
  const msg = now < S.messageUntil ? S.message : 'Click a difference in either plate — its twin is ringed too.';
  text(c, msg, 28, 700, 18, '#f2e4c4', 'left', '600', 'Georgia, serif');
  text(c, 'Arrows move the mirrored cursor · Enter marks · Shift = magnifier · H hint · P pause',
    28, 730, 14.5, '#9d8fc0', 'left', '500', 'Verdana, sans-serif');
  // scene progress dots
  SCENES.forEach((s, i) => {
    const x = 40 + i * 34, y = 766;
    const done = (save.stars || {})[s.id] > 0;
    circ(c, x, y, 11, i === S.sceneIndex ? '#c94f4f' : done ? '#7fc4a8' : 'rgba(255,244,214,0.16)');
    text(c, String(i + 1), x, y + 1, 13, '#fff6e8', 'center', '800', 'Verdana, sans-serif');
  });
  text(c, `Scene ${S.sceneIndex + 1} of ${SCENES.length} · ${TOTAL_DIFFS} differences in all`,
    226, 767, 14.5, '#9d8fc0', 'left', '500', 'Verdana, sans-serif');
  const bx = W - 28;
  drawButton(c, bx - 118, 682, 118, 44, isMuted() ? 'Sound off' : 'Sound on', 'sound');
  drawButton(c, bx - 246, 682, 118, 44, 'Menu', 'menu');
  drawButton(c, bx - 374, 682, 118, 44, 'Restart', 'restart');
  drawButton(c, bx - 502, 682, 118, 44, S.mode === 'pause' ? 'Resume' : 'Pause', 'pause');
  drawButton(c, bx - 640, 682, 128, 44, `Hint ✦ ${S.hintsLeft}`, 'hint', true);
  text(c, 'Wrong clicks cost 5 seconds. Hints cost 150 points. Combos pay more.',
    bx, 748, 14.5, '#9d8fc0', 'right', '500', 'Verdana, sans-serif');
}

function drawMenu(c, t) {
  text(c, 'Twice Upon a Scene', W / 2, 104, 64, '#fff6e8');
  text(c, 'A spot-the-difference storybook — two plates, one small lie in each detail.',
    W / 2, 150, 19, '#cfc4e8', 'center', '500', 'Georgia, serif');
  const totalStars = SCENES.reduce((n, s) => n + ((save.stars || {})[s.id] || 0), 0);
  text(c, `${SCENES.length} scenes · ${TOTAL_DIFFS} differences · ${totalStars} of ${SCENES.length * 3} stars earned`,
    W / 2, 182, 16, '#e9c46a', 'center', '700', 'Verdana, sans-serif');
  S.cards = [];
  SCENES.forEach((s, i) => {
    const cw = 228, ch = 356, x = 36 + i * (cw + 17), y = 214;
    const hover = S.hoverCard === i;
    rr(c, x, y, cw, ch, 18);
    c.fillStyle = hover ? 'rgba(255,244,214,0.14)' : 'rgba(255,244,214,0.07)';
    c.fill();
    c.strokeStyle = hover ? '#ffd76b' : 'rgba(201,162,79,0.6)';
    c.lineWidth = hover ? 3 : 1.8; c.stroke();
    // miniature of the scene itself, painted once and cached
    if (!s._mini) {
      s._mini = document.createElement('canvas');
      s._mini.width = PANEL_W; s._mini.height = PANEL_H;
      s.paint(s._mini.getContext('2d'), PANEL_W, PANEL_H, () => false, 2.4);
    }
    const mini = s._mini;
    c.save();
    rr(c, x + 12, y + 12, cw - 24, 196, 12); c.clip();
    c.drawImage(mini, 0, 30, PANEL_W, PANEL_H - 90, x + 12, y + 12, cw - 24, 196);
    c.restore();
    text(c, s.name.replace('The ', ''), x + cw / 2, y + 234, 19, '#fff6e8');
    text(c, s.sub, x + cw / 2, y + 260, 13.5, '#b8a8d8', 'center', '500', 'Verdana, sans-serif');
    text(c, `${s.diffs.length} differences · ${Math.floor(s.time / 60)}:${String(s.time % 60).padStart(2, '0')}`,
      x + cw / 2, y + 286, 15, '#cfc4e8', 'center', '600', 'Verdana, sans-serif');
    const earned = (save.stars || {})[s.id] || 0;
    for (let k = 0; k < 3; k++)
      star(c, x + cw / 2 - 30 + k * 30, y + 320, 13, k < earned ? '#ffd76b' : 'rgba(255,244,214,0.22)', 5);
    text(c, `press ${i + 1}`, x + cw / 2, y + 344, 12.5, '#9d8fc0', 'center', '500', 'Verdana, sans-serif');
    S.cards.push({ x, y, w: cw, h: ch, index: i });
  });
  text(c, 'Click either plate to ring a difference — both twins are marked. Wrong clicks cost 5 seconds; hints glimmer for 150 points.',
    W / 2, 618, 17, '#f2e4c4', 'center', '500', 'Georgia, serif');
  text(c, 'Keyboard: arrows move the mirrored cursor, Enter marks, hold Shift for the magnifier, H hint, P pause, M sound.',
    W / 2, 650, 15.5, '#9d8fc0', 'center', '500', 'Verdana, sans-serif');
  drawButton(c, W / 2 - 150, 684, 300, 52, 'Begin the hunt  →', 'begin', true);
}

function drawOverlay(c, now) {
  c.fillStyle = 'rgba(16,10,30,0.72)';
  c.fillRect(0, 0, W, H);
  const bw = 560, bh = 400, x = (W - bw) / 2, y = (H - bh) / 2;
  rr(c, x, y, bw, bh, 24);
  c.fillStyle = '#2c2148'; c.fill();
  c.strokeStyle = '#c9a24f'; c.lineWidth = 2.4; c.stroke();
  if (S.mode === 'pause') {
    text(c, 'Paused', W / 2, y + 92, 46, '#fff6e8');
    text(c, 'The plates wait, patient as paper.', W / 2, y + 142, 18, '#cfc4e8', 'center', '500', 'Georgia, serif');
    drawButton(c, W / 2 - 130, y + 196, 260, 52, 'Resume the hunt', 'pause', true);
    drawButton(c, W / 2 - 130, y + 264, 260, 52, 'Back to the storybook', 'menu');
  } else if (S.mode === 'timeup') {
    text(c, 'Time slipped away', W / 2, y + 84, 42, '#fff6e8');
    text(c, `${S.found.size} of ${scene().diffs.length} found in ${scene().name}.`,
      W / 2, y + 134, 19, '#cfc4e8', 'center', '500', 'Georgia, serif');
    text(c, 'The differences keep their secrets — this time.',
      W / 2, y + 166, 17, '#b8a8d8', 'center', '500', 'Georgia, serif');
    drawButton(c, W / 2 - 130, y + 216, 260, 52, 'Try this scene again', 'restart', true);
    drawButton(c, W / 2 - 130, y + 284, 260, 52, 'Back to the storybook', 'menu');
  } else if (S.mode === 'complete') {
    const allDone = SCENES.every(s => ((save.stars || {})[s.id] || 0) > 0);
    text(c, allDone && S.sceneIndex === SCENES.length - 1 ? 'The storybook is whole!' : 'Scene complete!',
      W / 2, y + 70, 42, '#fff6e8');
    const stars = starsFor();
    for (let k = 0; k < 3; k++) {
      const pop = Math.min(1, Math.max(0, (now - (S.completeAt || now) - k * 0.22) / 0.3));
      star(c, W / 2 - 64 + k * 64, y + 138, 30 * (0.4 + 0.6 * pop), k < stars ? '#ffd76b' : 'rgba(255,244,214,0.2)', 5);
    }
    const mins = Math.floor(S.timeLeft / 60), secs = Math.floor(S.timeLeft % 60);
    text(c, `${scene().diffs.length} differences · ${mins}:${String(secs).padStart(2, '0')} to spare (+${S.completeBonus || 0}) · ${S.mistakes} wrong clicks · best combo ×${Math.max(1, S.bestCombo)}`,
      W / 2, y + 196, 17.5, '#cfc4e8', 'center', '500', 'Verdana, sans-serif');
    text(c, `Score ${S.score}`, W / 2, y + 232, 26, '#e9c46a', 'center', '800', 'Verdana, sans-serif');
    if (S.sceneIndex < SCENES.length - 1)
      drawButton(c, W / 2 - 262, y + 272, 252, 52, `Next: ${SCENES[S.sceneIndex + 1].name.replace('The ', '')} →`, 'next', true);
    else
      drawButton(c, W / 2 - 262, y + 272, 252, 52, 'Hunt again from scene 1', 'begin', true);
    drawButton(c, W / 2 + 10, y + 272, 252, 52, 'Back to the storybook', 'menu');
    drawButton(c, W / 2 - 126, y + 336, 252, 44, 'Replay this scene', 'restart');
  }
}

/* ---------------------------------------------------------------------- loop */
let lastNow = performance.now() / 1000;
function frame() {
  const now = performance.now() / 1000;
  const dt = Math.min(0.05, now - lastNow);
  lastNow = now;
  const t = S.frozen ? 2.4 : now;
  if (S.mode === 'play' && !S.frozen) {
    S.timeLeft -= dt;
    const whole = Math.ceil(S.timeLeft);
    if (whole <= 10 && whole >= 1 && whole !== S.lastTickSecond) { S.lastTickSecond = whole; sfxTick(); }
    if (S.timeLeft <= 0) {
      S.timeLeft = 0;
      S.mode = 'timeup';
      sfxTimeUp();
      say('Time is up.');
    }
  }
  for (const pt of S.particles) {
    pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 190 * dt;
  }
  S.particles = S.particles.filter(pt => pt.life > 0);

  // fit the 1280×800 stage into the window, letterboxed
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#120c22';
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
  ctx.translate((window.innerWidth - W * scale) / 2, (window.innerHeight - H * scale) / 2);
  ctx.scale(scale, scale);
  S.view = { scale, ox: (window.innerWidth - W * scale) / 2, oy: (window.innerHeight - H * scale) / 2 };

  S.buttons = [];
  drawBackdrop(ctx, t);
  if (S.mode === 'menu') {
    drawMenu(ctx, t);
  } else {
    drawHeader(ctx, t);
    drawPanels(ctx, t, S.frozen ? 1000 : now);
    drawFooter(ctx, S.frozen ? 1000 : now);
    if (S.mode !== 'play') drawOverlay(ctx, S.frozen ? 1000 : now);
  }
  requestAnimationFrame(frame);
}

/* --------------------------------------------------------------------- input */
function toStage(ev) {
  const v = S.view || { scale: 1, ox: 0, oy: 0 };
  return { x: (ev.clientX - v.ox) / v.scale, y: (ev.clientY - v.oy) / v.scale };
}

function panelAt(x, y) {
  for (let p = 0; p < 2; p++) {
    const { x: px, y: py } = PANELS[p];
    if (x >= px && x <= px + PANEL_W && y >= py && y <= py + PANEL_H)
      return { panel: p, x: x - px, y: y - py };
  }
  return null;
}

function doAction(action) {
  ensureAudio(); startMusic();
  const now = performance.now() / 1000;
  if (action === 'hint') useHint(now);
  else if (action === 'pause') {
    if (S.mode === 'play') { S.mode = 'pause'; sfxClick(); }
    else if (S.mode === 'pause') { S.mode = 'play'; sfxClick(); }
  } else if (action === 'restart') { sfxClick(); startScene(S.sceneIndex); }
  else if (action === 'menu') { sfxClick(); S.mode = 'menu'; }
  else if (action === 'begin') { sfxClick(); S.score = 0; startScene(0); }
  else if (action === 'next') { sfxClick(); startScene(Math.min(SCENES.length - 1, S.sceneIndex + 1)); }
  else if (action === 'sound') { setMuted(!isMuted()); if (!isMuted()) sfxClick(); }
}

canvas.addEventListener('pointermove', ev => {
  const { x, y } = toStage(ev);
  const hit = panelAt(x, y);
  if (hit) { S.cursor = { ...hit, visible: true }; }
  else S.cursor.visible = false;
  S.hoverCard = -1;
  if (S.mode === 'menu') {
    const card = S.cards.find(cd => x >= cd.x && x <= cd.x + cd.w && y >= cd.y && y <= cd.y + cd.h);
    if (card) S.hoverCard = card.index;
  }
});

canvas.addEventListener('pointerdown', ev => {
  ensureAudio(); startMusic();
  const { x, y } = toStage(ev);
  const btn = [...S.buttons].reverse().find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (btn) { doAction(btn.action); return; }
  if (S.mode === 'menu') {
    const card = S.cards.find(cd => x >= cd.x && x <= cd.x + cd.w && y >= cd.y && y <= cd.y + cd.h);
    if (card) { sfxClick(); startScene(card.index); }
    return;
  }
  const hit = panelAt(x, y);
  if (hit && S.mode === 'play') {
    S.cursor = { ...hit, visible: true };
    markAt(hit.panel, hit.x, hit.y, performance.now() / 1000);
  }
});

window.addEventListener('keydown', ev => {
  const key = ev.key.toLowerCase();
  ensureAudio();
  if (key === 'shift') { S.zoom = true; return; }
  if (S.mode === 'menu') {
    const n = parseInt(key, 10);
    if (n >= 1 && n <= SCENES.length) { startMusic(); startScene(n - 1); }
    if (key === 'enter' || key === ' ') { startMusic(); S.score = 0; startScene(0); }
    return;
  }
  const step = ev.shiftKey ? 4 : 15;
  const move = (dx, dy) => {
    S.cursor.visible = true;
    S.cursor.x = Math.max(6, Math.min(PANEL_W - 6, S.cursor.x + dx));
    S.cursor.y = Math.max(6, Math.min(PANEL_H - 6, S.cursor.y + dy));
  };
  if (key === 'arrowleft' || key === 'a') move(-step, 0);
  else if (key === 'arrowright' || key === 'd') move(step, 0);
  else if (key === 'arrowup' || key === 'w') move(0, -step);
  else if (key === 'arrowdown' || key === 's') move(0, step);
  else if (key === 'tab') { S.cursor.panel = 1 - S.cursor.panel; S.cursor.visible = true; ev.preventDefault(); }
  else if (key === 'enter' || key === ' ') {
    if (S.mode === 'play') markAt(S.cursor.panel, S.cursor.x, S.cursor.y, performance.now() / 1000);
    else if (S.mode === 'complete') doAction('next');
    ev.preventDefault();
  }
  else if (key === 'h') useHint(performance.now() / 1000);
  else if (key === 'p' || key === 'escape') doAction(S.mode === 'play' || S.mode === 'pause' ? 'pause' : 'menu');
  else if (key === 'r') doAction('restart');
  else if (key === 'm') doAction('sound');
});
window.addEventListener('keyup', ev => { if (ev.key.toLowerCase() === 'shift') S.zoom = false; });

/* ------------------------------------------------------- staging + self-test */
if (shot) {
  if (shot.menu) {
    S.mode = 'menu';
    save.stars = { station: 3, oasis: 2, mushroom: 3 };
  } else {
    startScene(shot.scene);
    S.score = shot.score;
    S.combo = shot.combo;
    S.bestCombo = shot.combo;
    S.timeLeft = shot.timeLeft;
    S.hintsLeft = shot.hints;
    const now = 1000;
    scene().diffs.slice(0, shot.found).forEach((d, i) => S.found.set(d.id, now - 2 - i));
    S.message = shot.message;
    S.messageUntil = now + 9999;
    S.cursor = { panel: 0, x: 300, y: 300, visible: false };
  }
}

if (isTestRun()) {
  // Scripted hunt: a find, a wrong click, a hint, then finish the scene.
  S.frozen = false;
  startScene(0);
  const now = performance.now() / 1000;
  const d0 = scene().diffs[0];
  markAt(0, d0.x, d0.y, now);
  const afterFind = S.found.size;
  markAt(1, 596, 556, now); // empty platform corner: a wrong click
  const afterWrong = S.mistakes;
  useHint(now);
  const hintOk = Boolean(S.hintMark);
  for (const d of scene().diffs.slice(1)) markAt(0, d.x, d.y, now);
  const result = `TEST find=${afterFind} wrong=${afterWrong} hint=${hintOk} mode=${S.mode} score=${S.score} stars=${starsFor()}`;
  statusEl.textContent = result;
  document.title = result;
  window.__twiceTest = result;
}

window.__twice = () => ({
  mode: S.mode, scene: scene().id, found: S.found.size,
  remaining: remaining(), score: S.score, mistakes: S.mistakes, hintsLeft: S.hintsLeft,
});

requestAnimationFrame(frame);
