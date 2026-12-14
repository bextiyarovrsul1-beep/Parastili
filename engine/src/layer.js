const THREE = typeof window !== 'undefined' ? window.THREE : require('three');

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

export function lerp(a, b, t) { return a + (b - a) * t; }

export function smoother(t) { return t * t * t * (t * (t * 6 - 15) + 10); }

export function ramp(t, a, b) { return smoother(Math.min(1, Math.max(0, (t - a) / (b - a)))); }

export function mix(a, b, t) { return a * (1 - t) + b * t; }

export function vgrad(g, w, h, stops) {
  const ctx = g.getContext ? g.getContext('2d') : g;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  stops.forEach(([pos, color]) => grad.addColorStop(pos, color));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

export function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function card(parent, w, h, draw, opts = {}) {
  const { px = 1024, pos = [0, 0, 0], rot = [0, 0, 0], order = 0, add = false, opacity = 1, alphaTest = 0, noDepth = false } = opts;
  const tex = paintTex(px, px * h / w, draw);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity, alphaTest, depthWrite: !noDepth, depthTest: !noDepth, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
  const geo = new THREE.PlaneGeometry(w, h);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.renderOrder = order;
  m.userData.paint = { tex, draw, px, w, h };
  parent.add(m);
  return m;
}

export function quad(parent, w, h, color, opts = {}) {
  const { opacity = 1, add = false } = opts;
  const mat = new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false });
  const geo = new THREE.PlaneGeometry(w, h);
  const m = new THREE.Mesh(geo, mat);
  m.renderOrder = opts.order || 0;
  parent.add(m);
  return m;
}

export function paintTex(pxW, pxH, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = pxW;
  canvas.height = pxH;
  const g = canvas.getContext('2d');
  draw(g, pxW, pxH);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function cardRedraw(m, draw) {
  if (m.userData.paint) {
    const { tex, px, w, h } = m.userData.paint;
    const g = tex.image.getContext('2d');
    g.clearRect(0, 0, px, px * h / w);
    draw(g, px, px * h / w);
    tex.needsUpdate = true;
  }
}