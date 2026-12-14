const THREE = typeof window !== 'undefined' ? window.THREE : require('three');
import { card, paintTex } from './layer.js';
import { rng, lerp } from './layer.js';

const SPECS = {
  satici: {
    skin: '#f6e8d8', hair: '#3a2a1a', hat: null, collar: '#2a2a3a', coat: '#2a2a3a', trim: '#1a1a2a',
    pants: '#1a1a2a', moustache: '#3a2a1a', beard: null, glasses: false, apron: '#c49a62', cheeks: '#e8c8b0',
  },
  alici: {
    skin: '#f9e9d9', hair: '#4a3a2a', hat: '#3a2a1a', collar: '#eadcbe', coat: '#4a3a2a', trim: '#3a2a1a',
    pants: '#2a2a2a', moustache: null, beard: '#4a3a2a', glasses: true, apron: null, cheeks: '#e8d0c0',
  },
  garson: {
    skin: '#fae8d8', hair: '#2a2a2a', hat: null, collar: '#f0f0f0', coat: '#1a1a1a', trim: '#f0f0f0',
    pants: '#1a1a1a', moustache: '#2a2a2a', beard: null, glasses: false, apron: '#f0f0f0', cheeks: '#e8d0c0',
  },
  muzayedeci: {
    skin: '#f6f4ef', hair: '#1a1a1a', hat: null, collar: '#f0f0f0', coat: '#1a1a2a', trim: '#c49a62',
    pants: '#1a1a2a', moustache: '#1a1a1a', beard: null, glasses: false, apron: null, cheeks: '#e0d8d0',
  },
  yatirimci: {
    skin: '#f9e9d9', hair: '#3a2a1a', hat: '#2a2a2a', collar: '#eadcbe', coat: '#3a2a2a', trim: '#2a1a1a',
    pants: '#2a1a1a', moustache: null, beard: null, glasses: false, apron: null, cheeks: '#e8c8b0',
  },
};

export const CAST = SPECS;

export function extra(seed, year) {
  const r = rng(seed + year * 17);
  const skins = ['#f9e9d9', '#fae8d8', '#f6f4ef', '#f0e0d0', '#e8d8c8'];
  const hairs = ['#1a1a1a', '#2a2a1a', '#3a2a1a', '#4a3a2a'];
  const coats = ['#1a1a2a', '#2a2a3a', '#3a3a3a', '#2a1a1a'];
  return {
    skin: skins[Math.floor(r() * skins.length)],
    hair: hairs[Math.floor(r() * hairs.length)],
    hat: null,
    collar: r() > 0.5 ? '#eadcbe' : '#f0f0f0',
    coat: coats[Math.floor(r() * coats.length)],
    trim: '#1a1a1a',
    pants: '#1a1a2a',
    moustache: r() > 0.7 ? hairs[Math.floor(r() * hairs.length)] : null,
    beard: null,
    glasses: r() > 0.8,
    apron: null,
    cheeks: '#e8d0c0',
  };
}

function drawKukla(g, spec, pose, x, y, R) {
  const { skin, hair, hat, collar, coat, trim, pants, moustache, beard, glasses, apron, cheeks } = spec;
  const s = pose.sit ? 0.85 : 1;
  const bob = pose.bob || 0;
  const lean = pose.lean || 0;
  const tilt = pose.tilt || 0;
  const walk = pose.walk || 0;

  const cx = x;
  const cy = y - R * 4.05 * s + bob;

  g.save();
  g.translate(cx, cy);
  g.rotate(tilt);
  g.scale(1, s);

  const legY = R * 1.3;
  const hipY = -R * 1.3;
  const shoulderY = -R * 2.45;
  const bodyTopY = -R * 2.95;
  const headY = -R * 4.05;

  const walkOffset = Math.sin(walk) * R * 0.15;
  const armSwing = Math.sin(walk) * 0.5;

  g.strokeStyle = '#1b1411';
  g.lineWidth = R * 0.08;
  g.lineCap = 'round';

  if (!pose.noLegs) {
    g.beginPath();
    g.moveTo(-R * 0.35 + lean * R * 0.2, hipY);
    g.lineTo(-R * 0.35 + lean * R * 0.2 + walkOffset, legY);
    g.stroke();
    g.beginPath();
    g.moveTo(R * 0.35 + lean * R * 0.2, hipY);
    g.lineTo(R * 0.35 + lean * R * 0.2 - walkOffset, legY);
    g.stroke();
  }

  g.fillStyle = pants;
  g.beginPath();
  g.moveTo(-R * 0.7 + lean * R * 0.1, hipY);
  g.lineTo(R * 0.7 + lean * R * 0.1, hipY);
  g.lineTo(R * 0.5 + lean * R * 0.1, legY);
  g.lineTo(-R * 0.5 + lean * R * 0.1, legY);
  g.closePath();
  g.fill();

  g.fillStyle = coat;
  g.beginPath();
  g.moveTo(-R * 0.6 + lean * R * 0.1, hipY);
  g.lineTo(R * 0.6 + lean * R * 0.1, hipY);
  g.lineTo(R * 0.35 + lean * R * 0.1, bodyTopY);
  g.lineTo(-R * 0.35 + lean * R * 0.1, bodyTopY);
  g.closePath();
  g.fill();

  if (apron) {
    g.fillStyle = apron;
    g.beginPath();
    g.moveTo(-R * 0.4 + lean * R * 0.1, hipY);
    g.lineTo(R * 0.4 + lean * R * 0.1, hipY);
    g.lineTo(R * 0.25 + lean * R * 0.1, bodyTopY);
    g.lineTo(-R * 0.25 + lean * R * 0.1, bodyTopY);
    g.closePath();
    g.fill();
  }

  const shoulderLx = -R * 0.35 + lean * R * 0.1;
  const shoulderRx = R * 0.35 + lean * R * 0.1;

  const handL = pose.handL || [-0.95, -1.2];
  const handR = pose.handR || [0.95, -1.2];

  const elbowLx = shoulderLx + handL[0] * R * 0.6;
  const elbowLy = shoulderY + handL[1] * R * 0.6;
  const elbowRx = shoulderRx + handR[0] * R * 0.6;
  const elbowRy = shoulderY + handR[1] * R * 0.6;

  g.beginPath();
  g.moveTo(shoulderLx, shoulderY);
  g.lineTo(elbowLx, elbowLy);
  g.lineTo(handL[0] * R, handL[1] * R);
  g.stroke();
  g.beginPath();
  g.moveTo(shoulderRx, shoulderY);
  g.lineTo(elbowRx, elbowRy);
  g.lineTo(handR[0] * R, handR[1] * R);
  g.stroke();

  if (pose.holdL) {
    const { g: gg, x: hx, y: hy } = pose.holdL;
    drawHeld(gg, spec, hx * R, hy * R, R);
  }
  if (pose.holdR) {
    const { g: gg, x: hx, y: hy } = pose.holdR;
    drawHeld(gg, spec, hx * R, hy * R, R);
  }

  g.fillStyle = skin;
  g.beginPath();
  g.moveTo(-R * 0.35 + lean * R * 0.1, bodyTopY);
  g.lineTo(R * 0.35 + lean * R * 0.1, bodyTopY);
  g.quadraticCurveTo(R * 0.5 + lean * R * 0.1, bodyTopY, R * 0.5 + lean * R * 0.1, bodyTopY + R * 0.3);
  g.lineTo(R * 0.5 + lean * R * 0.1, headY + R * 0.8);
  g.quadraticCurveTo(R * 0.5 + lean * R * 0.1, headY, R * 0.35 + lean * R * 0.1, headY);
  g.lineTo(-R * 0.35 + lean * R * 0.1, headY);
  g.quadraticCurveTo(-R * 0.5 + lean * R * 0.1, headY, -R * 0.5 + lean * R * 0.1, headY + R * 0.3);
  g.lineTo(-R * 0.5 + lean * R * 0.1, bodyTopY + R * 0.3);
  g.quadraticCurveTo(-R * 0.35 + lean * R * 0.1, bodyTopY, -R * 0.35 + lean * R * 0.1, bodyTopY);
  g.closePath();
  g.fill();

  if (collar) {
    g.fillStyle = collar;
    g.beginPath();
    g.moveTo(-R * 0.45 + lean * R * 0.1, bodyTopY);
    g.lineTo(R * 0.45 + lean * R * 0.1, bodyTopY);
    g.lineTo(R * 0.25 + lean * R * 0.1, bodyTopY - R * 0.4);
    g.lineTo(-R * 0.25 + lean * R * 0.1, bodyTopY - R * 0.4);
    g.closePath();
    g.fill();
  }

  const headR = R;
  const faceY = headY + R * 0.15;

  if (hat) {
    g.fillStyle = hat;
    g.beginPath();
    g.moveTo(-headR * 0.9, faceY - headR * 0.2);
    g.lineTo(headR * 0.9, faceY - headR * 0.2);
    g.quadraticCurveTo(headR * 0.9, faceY - headR * 0.7, 0, faceY - headR * 0.7);
    g.quadraticCurveTo(-headR * 0.9, faceY - headR * 0.7, -headR * 0.9, faceY - headR * 0.2);
    g.fill();
    g.fillRect(-headR * 1.1, faceY - headR * 0.2, headR * 2.2, headR * 0.15);
  }

  g.fillStyle = hair;
  g.beginPath();
  g.moveTo(-headR * 0.95, faceY - headR * 0.15);
  g.quadraticCurveTo(0, faceY - headR * 1.1, headR * 0.95, faceY - headR * 0.15);
  g.quadraticCurveTo(headR * 0.8, faceY - headR * 0.2, headR * 0.95, faceY - headR * 0.15);
  g.lineTo(headR * 0.95, faceY + headR * 0.15);
  g.lineTo(-headR * 0.95, faceY + headR * 0.15);
  g.closePath();
  g.fill();

  const light = pose.light || { side: 0, col: '#ffcf7a', k: 0.5, wash: 0.55 };
  const lightCol = new THREE.Color(light.col);
  const skinCol = new THREE.Color(skin);
  const washed = skinCol.clone().lerp(lightCol, light.wash * (light.side === 0 ? 0.5 : 1));

  g.fillStyle = `#${washed.getHexString()}`;
  g.beginPath();
  g.arc(0, faceY, headR, 0, Math.PI * 2);
  g.fill();

  if (cheeks) {
    g.fillStyle = cheeks;
    g.beginPath();
    g.arc(-headR * 0.5, faceY + headR * 0.2, headR * 0.18, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(headR * 0.5, faceY + headR * 0.2, headR * 0.18, 0, Math.PI * 2);
    g.fill();
  }

  const eyeY = faceY - headR * 0.15;
  const eyeX = headR * 0.3;
  const look = pose.look || [0, 0];
  const blink = pose.blink || 0;
  const wide = pose.wide ? 1.3 : 1;
  const happy = pose.eyes === 'happy';

  g.fillStyle = '#1b1411';
  if (blink > 0.5) {
    g.beginPath();
    g.moveTo(-eyeX, eyeY);
    g.lineTo(eyeX, eyeY);
    g.stroke();
    g.beginPath();
    g.moveTo(eyeX, eyeY);
    g.lineTo(eyeX * 2, eyeY);
    g.stroke();
  } else {
    [-eyeX, eyeX].forEach((ex, i) => {
      const px = ex + look[0] * headR * 0.15;
      const py = eyeY + look[1] * headR * 0.1;
      g.beginPath();
      g.arc(px, py, headR * 0.12 * wide, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(px + headR * 0.04, py - headR * 0.04, headR * 0.03, 0, Math.PI * 2);
      g.fill();
    });
  }

  const browY = eyeY - headR * 0.22;
  const brow = pose.brow || 0;
  g.strokeStyle = '#1b1411';
  g.lineWidth = R * 0.06;
  g.lineCap = 'round';
  [-eyeX, eyeX].forEach((ex, i) => {
    g.beginPath();
    g.moveTo(ex - headR * 0.18, browY + brow * headR * 0.1);
    g.quadraticCurveTo(ex, browY - headR * 0.1 + brow * headR * 0.15, ex + headR * 0.18, browY + brow * headR * 0.1);
    g.stroke();
  });

  if (glasses) {
    g.strokeStyle = '#3a3a3a';
    g.lineWidth = R * 0.04;
    g.beginPath();
    g.arc(-eyeX, eyeY, headR * 0.18, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.arc(eyeX, eyeY, headR * 0.18, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.moveTo(-eyeX + headR * 0.18, eyeY);
    g.lineTo(eyeX - headR * 0.18, eyeY);
    g.stroke();
  }

  const mouthY = faceY + headR * 0.3;
  const mouth = pose.mouth || 0;
  const smile = pose.smile || 0;
  g.strokeStyle = '#1b1411';
  g.lineWidth = R * 0.05;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-headR * 0.15 * (1 + mouth), mouthY + smile * headR * 0.1);
  g.quadraticCurveTo(0, mouthY + headR * 0.1 * (mouth + 0.5) + smile * headR * 0.15, headR * 0.15 * (1 + mouth), mouthY + smile * headR * 0.1);
  g.stroke();

  if (moustache) {
    g.fillStyle = moustache;
    g.beginPath();
    g.moveTo(-headR * 0.25, mouthY - headR * 0.05);
    g.quadraticCurveTo(0, mouthY - headR * 0.15, headR * 0.25, mouthY - headR * 0.05);
    g.lineTo(headR * 0.2, mouthY);
    g.quadraticCurveTo(0, mouthY - headR * 0.1, -headR * 0.2, mouthY);
    g.closePath();
    g.fill();
  }
  if (beard) {
    g.fillStyle = beard;
    g.beginPath();
    g.moveTo(-headR * 0.35, mouthY + headR * 0.1);
    g.quadraticCurveTo(0, mouthY + headR * 0.4, headR * 0.35, mouthY + headR * 0.1);
    g.lineTo(headR * 0.3, mouthY + headR * 0.5);
    g.quadraticCurveTo(0, mouthY + headR * 0.2, -headR * 0.3, mouthY + headR * 0.5);
    g.closePath();
    g.fill();
  }

  g.restore();
}

function drawHeld(g, spec, x, y, R) {
  g.strokeStyle = '#1b1411';
  g.lineWidth = R * 0.06;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - R * 0.15, y - R * 0.1);
  g.lineTo(x + R * 0.15, y - R * 0.1);
  g.lineTo(x + R * 0.15, y + R * 0.3);
  g.lineTo(x - R * 0.15, y + R * 0.3);
  g.closePath();
  g.stroke();
  g.fillStyle = '#eadcbe';
  g.fill();
}

export function kuklaCard(parent, spec, opts = {}) {
  const { h = 1.75, pos = [0, 0, 0], order = 10, px = 512, wide = 0.95, rot = 0 } = opts;
  const R = h / 7.2;
  const w = h * wide;
  const m = card(parent, w, h, (g, pw, ph) => {
    drawKukla(g, spec, { ...opts.pose, sit: opts.sit }, pw / 2, ph * 0.55, R * pw / h);
  }, { px, pos, rot: [0, rot, 0], order, alphaTest: 0.1 });
  m.userData.R = R;
  m.userData.spec = spec;
  m.setPose = (pose) => {
    const { tex, px: px2, w: w2, h: h2 } = m.userData.paint;
    const g = tex.image.getContext('2d');
    g.clearRect(0, 0, px2, px2 * h2 / w2);
    drawKukla(g, spec, pose, px2 / 2, px2 * 0.55, R * px2 / h2);
    tex.needsUpdate = true;
  };
  return m;
}

export { drawKukla };

export function talk(t, a, b, seed) {
  const r = rng(seed);
  return a + (b - a) * (0.5 + 0.5 * Math.sin(t * 8 + r() * 2));
}

export function blink(t, seed) {
  const r = rng(seed);
  const cycle = (t * 0.5 + r() * 10) % 4;
  return cycle < 0.15 ? 1 : 0;
}

export function armTo(shoulder, target) {
  const dx = target[0] - shoulder[0];
  const dy = target[1] - shoulder[1];
  const dist = Math.hypot(dx, dy);
  const maxReach = 2.5;
  const k = Math.min(1, dist / maxReach);
  return [shoulder[0] + dx * k, shoulder[1] + dy * k];
}

export function fingers(g, H, angle) {
  const r = H * 0.08;
  g.strokeStyle = '#1b1411';
  g.lineWidth = H * 0.015;
  g.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const a = angle + (i - 1) * 0.3;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    g.stroke();
  }
}