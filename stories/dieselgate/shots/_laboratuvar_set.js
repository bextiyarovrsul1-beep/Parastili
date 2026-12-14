const THREE = typeof window !== 'undefined' ? window.THREE : require('three');
import { card, quad, paintTex } from '../../../engine/src/layer.js';
import { painters, PAL } from '../../../engine/src/kit.js';
import { kuklaCard, CAST } from '../../../engine/src/kukla.js';

export function laboratuvar_set(G) {
  const { scene } = G;

  quad(scene, 20, 20, PAL.night, { order: -10 });

  const floor = card(scene, 15, 15, (g, w, h) => painters.woodTex(g, w, h), {
    pos: [0, 0, 0], rot: [-Math.PI/2, 0, 0], order: 0, px: 1024,
  });

  const bench = card(scene, 4, 1.5, (g, w, h) => {
    g.fillStyle = '#1a1a2a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#2a2a4a';
    g.lineWidth = 3;
    g.strokeRect(0, 0, w, h);
  }, { pos: [0, 0.9, -2], rot: [-Math.PI/2, 0, 0], order: 5, px: 512 });

  const engine = card(scene, 1.2, 1, (g, w, h) => {
    g.fillStyle = '#2a2a2a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#3a3a3a';
    g.lineWidth = 2;
    g.strokeRect(0, 0, w, h);
    g.fillStyle = '#3a3a3a';
    for (let i = 0; i < 4; i++) {
      g.fillRect(w*0.15 + i*w*0.2, h*0.2, w*0.12, h*0.6);
    }
    g.fillStyle = '#ffb648';
    g.font = 'bold 24px "Bahnschrift"';
    g.textAlign = 'center';
    g.fillText('EA189', w/2, h/2 + 8);
  }, { pos: [0, 1.5, -2], order: 6, px: 512 });

  const monitor = card(scene, 1.5, 1, (g, w, h) => {
    g.fillStyle = '#0a1a0a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#0aff88';
    g.lineWidth = 2;
    g.strokeRect(5, 5, w-10, h-10);
    g.fillStyle = '#0aff88';
    g.font = '24px "Bahnschrift"';
    g.textAlign = 'left';
    g.fillText('DÖNGÜ: 2/4', 20, 35);
    g.fillText('NOx: 0.038 g/km ✓', 20, 65);
    g.fillText('CO2: 142 g/km ✓', 20, 95);
  }, { pos: [-1.5, 2, -2], order: 7, px: 512 });

  const probe = card(scene, 0.2, 1.2, (g, w, h) => {
    g.fillStyle = '#3a3a4a';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#0aff88';
    g.fillRect(0, h*0.75, w, h*0.25);
  }, { pos: [1.2, 1.5, -2], order: 8, px: 128 });

  const muhendis = kuklaCard(scene, {
    ...CAST.satici,
    coat: '#2a3a4a',
    glasses: true,
    apron: '#c49a62',
  }, { h: 1.75, pos: [-1.5, 0, -1], order: 10, px: 512 });

  const teknisyen = kuklaCard(scene, {
    ...CAST.garson,
    coat: '#2a2a2a',
    apron: '#c49a62',
  }, { h: 1.75, pos: [1.5, 0, -1], order: 10, px: 512 });

  G.labEngine = engine;
  G.labMonitor = monitor;
  G.labProbe = probe;
  G.labMuhendis = muhendis;
  G.labTeknisyen = teknisyen;
}