const THREE = typeof window !== 'undefined' ? window.THREE : require('three');
import { card, quad, paintTex } from '../../../engine/src/layer.js';
import { painters, PAL } from '../../../engine/src/kit.js';
import { kuklaCard, CAST } from '../../../engine/src/kukla.js';

export function ecu2_set(G) {
  const { scene } = G;

  quad(scene, 20, 20, PAL.nightDeep, { order: -10 });

  const ecuCard = card(scene, 0.6, 0.4, (g, w, h) => {
    painters.chipPaint(g, w, h, { glow: PAL.amber, pins: 16 });
    const cx = w/2, cy = h/2;
    const grad = g.createRadialGradient(cx, cy, 0, cx, cy, w*0.5);
    grad.addColorStop(0, '#fffef0');
    grad.addColorStop(0.3, '#ffd860');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.globalCompositeOperation = 'lighter';
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
  }, {
    pos: [0, 0.1, 0], rot: [-Math.PI/2, 0, 0], order: 10, px: 512, add: true,
  });

  const label = card(scene, 0.5, 0.2, (g, w, h) => {
    g.fillStyle = '#1a1a1a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#3a3a3a';
    g.lineWidth = 2;
    g.strokeRect(0, 0, w, h);
    g.fillStyle = '#ffb648';
    g.font = 'bold 24px "Bahnschrift"';
    g.textAlign = 'center';
    g.fillText('EA189', w/2, h/2 + 8);
  }, { pos: [0, 0.05, 0.35], rot: [-Math.PI/2, 0, 0], order: 11, px: 256 });

  const codeBg = card(scene, 2, 1.5, (g, w, h) => {
    g.fillStyle = '#0a0a1a';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#0aff88';
    g.font = '18px "Bahnschrift"';
    g.textAlign = 'left';
    const lines = [
      'if (steering_angle == 0 && wheel_speed > 0) {',
      '    emissions_mode = TRUE;  // TEST',
      '    egr_valve = 100%;',
      '    urea_injection = MAX;',
      '} else {',
      '    emissions_mode = FALSE; // YOL',
      '    egr_valve = 15%;',
      '    urea_injection = 0;',
      '}',
    ];
    lines.forEach((l, i) => g.fillText(l, 20, 40 + i * 28));
  }, { pos: [-1, 0.8, -0.5], order: 5, px: 512 });

  const muhendis = kuklaCard(scene, {
    ...CAST.satici,
    coat: '#2a3a4a',
    glasses: true,
  }, { h: 1.75, pos: [1.5, 0, -0.5], order: 10, px: 512 });

  G.ecu2Card = ecuCard;
  G.ecu2Label = label;
  G.ecu2Code = codeBg;
  G.ecu2Muhendis = muhendis;
}