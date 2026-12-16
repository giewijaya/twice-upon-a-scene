// paint.js — small canvas drawing helpers every scene painter shares.
// All scene art is procedural: gradients, shapes and seeded scatter, no images.

export function rng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function skyGrad(c, w, h, stops) {
  const g = c.createLinearGradient(0, 0, 0, h);
  for (const [at, col] of stops) g.addColorStop(at, col);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}

export function rr(c, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rad, y);
  c.arcTo(x + w, y, x + w, y + h, rad);
  c.arcTo(x + w, y + h, x, y + h, rad);
  c.arcTo(x, y + h, x, y, rad);
  c.arcTo(x, y, x + w, y, rad);
  c.closePath();
}

export function circ(c, x, y, r, col) {
  c.fillStyle = col;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}

export function ell(c, x, y, rx, ry, col, rot = 0) {
  c.fillStyle = col;
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fill();
}

export function poly(c, pts, col) {
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}

export function line(c, x1, y1, x2, y2, col, w = 2) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}

export function curve(c, x1, y1, cx, cy, x2, y2, col, w = 2) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2); c.stroke();
}

export function ring(c, x, y, r, col, w = 3) {
  c.strokeStyle = col; c.lineWidth = w;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
}

export function star(c, x, y, r, col, points = 5, rot = -Math.PI / 2) {
  c.fillStyle = col;
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / points;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fill();
}

export function cloud(c, x, y, s, col) {
  ell(c, x, y, 34 * s, 15 * s, col);
  ell(c, x - 24 * s, y + 5 * s, 24 * s, 11 * s, col);
  ell(c, x + 26 * s, y + 5 * s, 26 * s, 12 * s, col);
  ell(c, x + 2 * s, y - 9 * s, 22 * s, 13 * s, col);
}

export function bird(c, x, y, s, col, flap = 0) {
  const lift = Math.sin(flap) * 4 * s;
  curve(c, x - 11 * s, y - lift, x - 4 * s, y - 6 * s, x, y, col, 2.2 * s);
  curve(c, x, y, x + 4 * s, y - 6 * s, x + 11 * s, y - lift, col, 2.2 * s);
}

export function gear(c, x, y, r, teeth, col, rot = 0, hole = null) {
  c.fillStyle = col;
  c.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = rot + (i / teeth) * Math.PI * 2;
    const a2 = a + Math.PI / teeth;
    const pts = [
      [x + Math.cos(a) * r, y + Math.sin(a) * r],
      [x + Math.cos(a + 0.18) * r * 1.18, y + Math.sin(a + 0.18) * r * 1.18],
      [x + Math.cos(a2 - 0.18) * r * 1.18, y + Math.sin(a2 - 0.18) * r * 1.18],
      [x + Math.cos(a2) * r, y + Math.sin(a2) * r],
    ];
    if (i === 0) c.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts) c.lineTo(p[0], p[1]);
  }
  c.closePath(); c.fill();
  if (hole) circ(c, x, y, r * 0.38, hole);
  ring(c, x, y, r * 0.62, 'rgba(0,0,0,0.18)', 2);
}

export function glow(c, x, y, r, col) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}

export function text(c, str, x, y, size, col, align = 'center', weight = '700', font = 'Georgia, serif') {
  c.fillStyle = col;
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(str, x, y);
}

export function scatterStars(c, w, h, seed, count, col = 'rgba(255,255,255,0.85)', maxY = 0.6) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = r() * w, y = r() * h * maxY, s = 0.8 + r() * 1.8;
    circ(c, x, y, s, col);
    if (r() > 0.86) star(c, x, y, s * 3.2, col, 4);
  }
}

export function grain(c, w, h, seed, count = 260) {
  // A whisper of paper grain so flat colour reads as a printed picture-book plate.
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(20,10,40,0.05)';
    c.fillRect(r() * w, r() * h, 2.2, 2.2);
  }
}

export function vignette(c, w, h) {
  const g = c.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(16,8,32,0.26)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}
