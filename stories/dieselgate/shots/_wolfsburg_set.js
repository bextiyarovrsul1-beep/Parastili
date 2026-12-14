const THREE = typeof window !== 'undefined' ? window.THREE : require('three');
import { card, quad, paintTex } from '../../../engine/src/layer.js';
import { painters, PAL } from '../../../engine/src/kit.js';
import { kuklaCard, CAST } from '../../../engine/src/kukla.js';

export function wolfsburg_set(G) {
  const { scene } = G;

  quad(scene, 20, 20, PAL.night, { order: -10 });

  const ground = card(scene, 30, 30, (g, w, h) => {
    const grad = g.createRadialGradient(w/2, h/2, 0, w/2, h/2, w/2);
    grad.addColorStop(0, '#1a1a1a');
    grad.addColorStop(1, '#0a0a0a');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = Math.random() * 2 + 1;
      g.fillStyle = `rgba(255,182,72,${Math.random() * 0.1})`;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI*2);
      g.fill();
    }
  }, { pos: [0, 0, 0], rot: [-Math.PI/2, 0, 0], order: 0, px: 1024 });

  const building = card(scene, 8, 12, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#1a1a2a');
    grad.addColorStop(1, '#0a0a1a');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < 12; y += 1.2) {
      for (let x = 0; x < 8; x += 1.5) {
        if (Math.random() > 0.3) {
          g.fillStyle = `rgba(255,182,72,${0.15 + Math.random() * 0.2})`;
          g.fillRect(x + 0.2, h - y - 1, 1, 0.8);
        }
      }
    }
    g.fillStyle = '#ffb648';
    g.font = 'bold 80px "Bahnschrift"';
    g.textAlign = 'center';
    g.fillText('VOLKSWAGEN', w/2, h * 0.15);
  }, { pos: [0, 6, -10], order: 1, px: 1024 });

  const gate = card(scene, 4, 3, (g, w, h) => {
    g.fillStyle = '#2a2a2a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#3a3a3a';
    g.lineWidth = 4;
    g.strokeRect(0, 0, w, h);
    g.fillStyle = '#ffb648';
    g.font = 'bold 48px "Bahnschrift"';
    g.textAlign = 'center';
    g.fillText('TOR 1', w/2, h/2 + 16);
  }, { pos: [0, 1.5, -2], order: 2, px: 512 });

  const guard = kuklaCard(scene, {
    ...CAST.satici,
    coat: '#1a1a2a',
    hat: '#1a1a1a',
  }, { h: 1.75, pos: [-1.5, 0, -1.5], order: 10, px: 512 });

  const exec = kuklaCard(scene, {
    ...CAST.yatirimci,
    coat: '#1a1a2a',
    collar: '#eadcbe',
  }, { h: 1.75, pos: [1.5, 0, -1.5], order: 10, px: 512 });

  G.wolfsburgBuilding = building;
  G.wolfsburgGuard = guard;
  G.wolfsburgExec = exec;
}