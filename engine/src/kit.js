const THREE = typeof window !== 'undefined' ? window.THREE : require('three');
import { paintTex, card, vgrad, rrect } from './layer.js';
import { rng, lerp } from './layer.js';

export const PAL = {
  amber: 0xffb648,
  amberHot: 0xffe2a0,
  amberDeep: 0xe07a1c,
  tulip: 0xd8453a,
  tulipDark: 0x8e2420,
  night: 0x141a2e,
  nightDeep: 0x0b0e1a,
  ink: 0x1b1411,
  paper: 0xeadcbe,
  paperDark: 0xc9b58e,
  kraft: 0xc49a62,
  wood: 0x5a3a24,
  woodDark: 0x33200f,
  candle: 0xffcf7a,
  cream: 0xf3ead8,
  steel: 0x3a4458,
  screen: 0xffd08a,
};

export const FONTS = {
  type: 'Segoe Print',
  label: 'Segoe Script',
  tag: 'Ink Free',
  small: 'Bahnschrift',
  serif: 'Georgia',
  book: 'Bookman Old Style',
};

export async function loadFonts() {
  const names = Object.values(FONTS);
  for (const name of names) {
    try {
      await document.fonts.load(`12px "${name}"`);
    } catch {}
  }
}

function paperTex(g, w, h, base = PAL.paper) {
  const r = rng(0xcafe);
  vgrad(g, w, h, [[0, '#eadcbe'], [0.5, '#e0d0b0'], [1, '#d4c4a0']]);
  for (let i = 0; i < 2000; i++) {
    g.fillStyle = `rgba(0,0,0,${r() * 0.02})`;
    g.fillRect(r() * w, r() * h, 1, 1);
  }
}

function woodTex(g, w, h) {
  vgrad(g, w, h, [[0, '#5a3a24'], [0.5, '#4a2e1c'], [1, '#3a2214']]);
  const ctx = g;
  for (let y = 0; y < h; y += 4) {
    const drift = Math.sin(y * 0.05) * 8;
    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y + drift);
    ctx.stroke();
  }
}

function chalkTex(g, w, h) {
  g.fillStyle = '#2a2a2a';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(255,255,255,${Math.random() * 0.03})`;
    g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }
}

function glowTex(g, w, h, color, core = 0.3) {
  const cx = w / 2, cy = h / 2;
  const grad = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) / 2);
  grad.addColorStop(0, color);
  grad.addColorStop(core, color);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
}

function bulbPaint(g, w, h, { glow = PAL.amber, sprout = 0 } = {}) {
  const cx = w / 2, cy = h / 2;
  const r = Math.min(w, h) * 0.35;
  const grad = g.createRadialGradient(cx, cy, 0, cx, cy, r);
  grad.addColorStop(0, '#fffef0');
  grad.addColorStop(0.2, '#fff8d0');
  grad.addColorStop(0.6, '#ffd860');
  grad.addColorStop(1, '#ffb020');
  g.fillStyle = grad;
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fill();
  if (sprout) {
    g.strokeStyle = '#6a9040';
    g.lineWidth = h * 0.02;
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(cx + (i - 1) * r * 0.3, cy + r);
      g.quadraticCurveTo(cx + (i - 1) * r * 0.3, cy + r * 1.5, cx + (i - 1) * r * 0.3, cy + r * 2);
      g.stroke();
    }
  }
}

function chipPaint(g, w, h, { glow = PAL.amber, pins = 8 } = {}) {
  const r = Math.min(w, h) * 0.1;
  g.fillStyle = '#1a1a2e';
  rrect(g, w * 0.1, h * 0.1, w * 0.8, h * 0.8, r);
  g.fill();
  g.strokeStyle = '#3a3a5a';
  g.lineWidth = 2;
  g.stroke();
  const cx = w / 2, cy = h / 2;
  const pinW = w * 0.04;
  for (let i = 0; i < pins; i++) {
    const x = w * 0.12 + i * (w * 0.76 / (pins - 1));
    g.fillStyle = '#c0b8a0';
    g.fillRect(x, h * 0.12, pinW, h * 0.15);
    g.fillRect(x, h * 0.73, pinW, h * 0.15);
  }
  const grad = g.createRadialGradient(cx, cy, 0, cx, cy, w * 0.4);
  grad.addColorStop(0, '#fffef0');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.globalCompositeOperation = 'lighter';
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
}

function candlePaint(g, w, h, t) {
  const cx = w / 2;
  const baseY = h * 0.85;
  g.fillStyle = '#e0c080';
  g.fillRect(cx - w * 0.08, h * 0.15, w * 0.16, h * 0.7);
  const flicker = Math.sin(t * 8) * 0.15 + Math.sin(t * 13) * 0.08;
  const flameH = h * 0.35 * (1 + flicker);
  const grad = g.createLinearGradient(cx, baseY, cx, baseY - flameH);
  grad.addColorStop(0, '#ffcf7a');
  grad.addColorStop(0.4, '#ff9030');
  grad.addColorStop(1, 'rgba(255,100,20,0)');
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(cx, baseY);
  g.quadraticCurveTo(cx - w * 0.12, baseY - flameH * 0.5, cx, baseY - flameH);
  g.quadraticCurveTo(cx + w * 0.12, baseY - flameH * 0.5, cx, baseY);
  g.fill();
}

export const painters = { paperTex, woodTex, chalkTex, glowTex, bulbPaint, chipPaint, candlePaint };

export function typeCard(g, text, tl, { start = 0, dur = 1.2, size = 112 } = {}) {
  const progress = Math.min(1, Math.max(0, (tl - start) / dur));
  const chars = Math.floor(text.length * progress);
  const visible = text.slice(0, chars);
  g.font = `${size}px "${FONTS.type}"`;
  g.fillStyle = '#f3ead8';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(visible, g.canvas.width / 2, g.canvas.height / 2);
  if (progress < 1) {
    const cursorX = g.canvas.width / 2 + g.measureText(visible).width / 2;
    if (Math.floor(tl * 2) % 2 === 0) {
      g.fillRect(cursorX + 4, g.canvas.height / 2 - size / 2, 3, size);
    }
  }
}

export function typeTimes(text, { start = 0, dur = 1.2 } = {}) {
  return { start, dur };
}

export function chapterCard(g, num, title, tl) {
  const pulse = 0.5 + 0.5 * Math.sin(tl * 3);
  g.fillStyle = `rgba(255,182,72,${0.15 + 0.1 * pulse})`;
  g.fillRect(0, 0, g.canvas.width, g.canvas.height);
  g.font = `bold 120px "${FONTS.small}"`;
  g.fillStyle = '#ffb648';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(`${num}. BÖLÜM`, g.canvas.width / 2, g.canvas.height / 2 - 60);
  g.font = `bold 180px "${FONTS.small}"`;
  g.fillStyle = '#f3ead8';
  g.fillText(title, g.canvas.width / 2, g.canvas.height / 2 + 80);
}

export function nameLabel(g, ad, alt, x, y, tl, { side = 1 } = {}) {
  const w = 320, h = 70;
  g.fillStyle = '#eadcbe';
  rrect(g, x, y, w * side, h, 12);
  g.fill();
  g.strokeStyle = '#d8453a';
  g.lineWidth = 2;
  g.stroke();
  g.font = `bold 36px "${FONTS.label}"`;
  g.fillStyle = '#1b1411';
  g.textAlign = side === 1 ? 'left' : 'right';
  g.textBaseline = 'middle';
  g.fillText(ad, x + 20 * side, y + h / 2 - 8);
  g.font = `28px "${FONTS.label}"`;
  g.fillStyle = '#5a3a24';
  g.fillText(alt, x + 20 * side, y + h / 2 + 22);
}

export function hangTag(g, metin, x, y, { w = 260, h = 100, rot = 0, ax = 0, ay = 0, sub = '', font = FONTS.tag, size = 36 } = {}) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.fillStyle = '#c49a62';
  rrect(g, -w / 2 + ax, -h / 2 + ay, w, h, 8);
  g.fill();
  g.strokeStyle = '#8a6a42';
  g.lineWidth = 1.5;
  g.stroke();
  g.beginPath();
  g.moveTo(-w / 2 + 10 + ax, -h / 2 + ay);
  g.lineTo(-w / 2 + ax, -h / 2 - 10 + ay);
  g.stroke();
  g.font = `${size}px "${font}"`;
  g.fillStyle = '#1b1411';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(metin, ax, ay - 8);
  if (sub) {
    g.font = `${size * 0.7}px "${font}"`;
    g.fillText(sub, ax, ay + 28);
  }
  g.restore();
}

export function setCam(cam, { pos, look, fov = 50, roll = 0 }) {
  cam.position.set(...pos);
  cam.lookAt(...look);
  cam.fov = fov;
  cam.rotation.z = roll;
  cam.updateProjectionMatrix();
}

export function camLerp(a, b, k) {
  return {
    pos: a.pos.map((v, i) => lerp(v, b.pos[i], k)),
    look: a.look.map((v, i) => lerp(v, b.look[i], k)),
    fov: lerp(a.fov, b.fov, k),
    roll: lerp(a.roll, b.roll, k),
  };
}

export function hold(state, tl, { push = 0, drift = 0.002 } = {}) {
  const t = tl * drift;
  return {
    pos: state.pos.map(v => v + Math.sin(t + v * 10) * push),
    look: state.look.map(v => v + Math.cos(t + v * 10) * push * 0.5),
    fov: state.fov + Math.sin(t * 0.7) * push * 0.5,
    roll: state.roll + Math.sin(t * 0.5) * push * 0.002,
  };
}