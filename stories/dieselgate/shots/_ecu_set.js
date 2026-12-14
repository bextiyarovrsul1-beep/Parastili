const THREE = typeof window !== 'undefined' ? window.THREE : require('three');
import { card, quad, paintTex } from '../../../engine/src/layer.js';
import { painters, PAL } from '../../../engine/src/kit.js';
import { kuklaCard, CAST } from '../../../engine/src/kukla.js';

export function ecu_set(G) {
  const { scene } = G;

  quad(scene, 20, 20, PAL.nightDeep, { order: -10 });

  const ecuCard = card(scene, 0.6, 0.4, (g, w, h) => {
    painters.chipPaint(g, w, h, { glow: PAL.amber, pins: 16 });
    const cx = w / 2, cy = h / 2;
    const grad = g.createRadialGradient(cx, cy, 0, cx, cy, w * 0.5);
    grad.addColorStop(0, '#fffef0');
    grad.addColorStop(0.3, '#ffd860');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.globalCompositeOperation = 'lighter';
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
  }, {
    pos: [0, 0.1, 0], rot: [-Math.PI / 2, 0, 0], order: 10, px: 512, add: true,
  });

  const darkBg = card(scene, 2, 2, (g, w, h) => {
    const grad = g.createRadialGradient(w/2, h/2, 0, w/2, h/2, w/2);
    grad.addColorStop(0, '#1a1a2e');
    grad.addColorStop(1, '#0a0a1a');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
  }, { pos: [0, -0.2, -0.5], rot: [-Math.PI/2, 0, 0], order: 0 });

  G.ecuCard = ecuCard;
  G.ecuGlow = darkBg;
}